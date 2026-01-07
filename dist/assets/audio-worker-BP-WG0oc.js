const VAD_CONFIG = {
  /** Sample rate in Hz */
  SAMPLE_RATE: 16e3,
  /** Number of silent frames before triggering chunk boundary */
  SILENCE_FRAMES: 13,
  // ~800ms / 64ms = 12.5, round up
  /** Energy threshold for speech detection (normalized 0-1) */
  ENERGY_THRESHOLD: 0.01,
  /** Smoothing factor for energy calculation (0-1, higher = more smoothing) */
  ENERGY_SMOOTHING: 0.95
};
const CHUNK_CONFIG = {
  /** Maximum chunk duration in samples */
  MAX_CHUNK_SAMPLES: 10 * 16e3,
  /** Overlap in samples */
  OVERLAP_SAMPLES: 4800,
  /** Minimum samples to process */
  MIN_CHUNK_SAMPLES: 8e3
  // 0.5s at 16kHz
};

let sampleRate = VAD_CONFIG.SAMPLE_RATE;
let isInitialized = false;
let audioBuffer = [];
let totalSamples = 0;
let smoothedEnergy = 0;
let silentFrameCount = 0;
let isSpeaking = false;
let chunkStartTime = 0;
let sessionStartTime = 0;
function calculateEnergy(frame) {
  let sum = 0;
  for (let i = 0; i < frame.length; i++) {
    sum += frame[i] * frame[i];
  }
  return Math.sqrt(sum / frame.length);
}
function mergeAudioBuffer(buffer) {
  const totalLength = buffer.reduce((sum, arr) => sum + arr.length, 0);
  const merged = new Float32Array(totalLength);
  let offset = 0;
  for (const arr of buffer) {
    merged.set(arr, offset);
    offset += arr.length;
  }
  return merged;
}
function getCurrentTimestamp() {
  return (Date.now() - sessionStartTime) / 1e3;
}
function processFrame(frame) {
  const energy = calculateEnergy(frame);
  smoothedEnergy = VAD_CONFIG.ENERGY_SMOOTHING * smoothedEnergy + (1 - VAD_CONFIG.ENERGY_SMOOTHING) * energy;
  const speechDetected = smoothedEnergy > VAD_CONFIG.ENERGY_THRESHOLD;
  if (speechDetected) {
    silentFrameCount = 0;
    if (!isSpeaking) {
      isSpeaking = true;
      chunkStartTime = getCurrentTimestamp();
      self.postMessage({
        type: "AUDIO_WORKER_STATUS",
        payload: { status: "processing", isSpeaking: true }
      });
    }
    audioBuffer.push(new Float32Array(frame));
    totalSamples += frame.length;
  } else {
    silentFrameCount++;
    if (isSpeaking) {
      audioBuffer.push(new Float32Array(frame));
      totalSamples += frame.length;
      if (silentFrameCount >= VAD_CONFIG.SILENCE_FRAMES) {
        isSpeaking = false;
        self.postMessage({
          type: "AUDIO_WORKER_STATUS",
          payload: { status: "listening", isSpeaking: false }
        });
        return shouldSendChunk();
      }
    }
  }
  if (totalSamples >= CHUNK_CONFIG.MAX_CHUNK_SAMPLES) {
    return true;
  }
  return false;
}
function shouldSendChunk() {
  return totalSamples >= CHUNK_CONFIG.MIN_CHUNK_SAMPLES;
}
function sendChunk() {
  if (audioBuffer.length === 0) return;
  const chunkData = mergeAudioBuffer(audioBuffer);
  const endTime = getCurrentTimestamp();
  const overlapSamples = Math.min(CHUNK_CONFIG.OVERLAP_SAMPLES, chunkData.length);
  const overlapData = chunkData.slice(-overlapSamples);
  self.postMessage({
    type: "AUDIO_CHUNK_READY",
    payload: {
      chunk: chunkData,
      startTime: chunkStartTime,
      endTime
    }
  });
  audioBuffer = [new Float32Array(overlapData)];
  totalSamples = overlapSamples;
  chunkStartTime = endTime - overlapSamples / sampleRate;
}
self.onmessage = (event) => {
  const message = event.data;
  switch (message.type) {
    case "AUDIO_WORKER_INIT":
      sampleRate = message.payload.sampleRate || VAD_CONFIG.SAMPLE_RATE;
      sessionStartTime = Date.now();
      isInitialized = true;
      audioBuffer = [];
      totalSamples = 0;
      smoothedEnergy = 0;
      silentFrameCount = 0;
      isSpeaking = false;
      chunkStartTime = 0;
      console.log("[AudioWorker] Initialized with sample rate:", sampleRate);
      break;
    case "AUDIO_WORKER_DATA":
      if (!isInitialized) return;
      const audioData = message.payload.audioData;
      const chunkReady = processFrame(audioData);
      if (chunkReady && audioBuffer.length > 0) {
        sendChunk();
      }
      break;
    case "AUDIO_WORKER_STOP":
      if (audioBuffer.length > 0 && shouldSendChunk()) {
        sendChunk();
      }
      isInitialized = false;
      audioBuffer = [];
      totalSamples = 0;
      console.log("[AudioWorker] Stopped");
      break;
  }
};
console.log("[AudioWorker] Loaded");
