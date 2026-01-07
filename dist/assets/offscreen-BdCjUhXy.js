import './modulepreload-polyfill-DTsWB9Rp.js';
import { V as VAD_CONFIG } from './constants-B89UHhsQ.js';

let audioWorker = null;
let whisperWorker = null;
let mediaStream = null;
let audioContext = null;
let sourceNode = null;
let processorNode = null;
async function startAudioCapture() {
  try {
    mediaStream = await navigator.mediaDevices.getUserMedia({
      audio: {
        channelCount: 1,
        sampleRate: VAD_CONFIG.SAMPLE_RATE,
        echoCancellation: true,
        noiseSuppression: true,
        autoGainControl: true
      }
    });
    audioContext = new AudioContext({
      sampleRate: VAD_CONFIG.SAMPLE_RATE
    });
    sourceNode = audioContext.createMediaStreamSource(mediaStream);
    processorNode = audioContext.createScriptProcessor(
      VAD_CONFIG.FRAME_SIZE_SAMPLES,
      // buffer size
      1,
      // input channels
      1
      // output channels
    );
    processorNode.onaudioprocess = (event) => {
      if (!audioWorker) return;
      const inputData = event.inputBuffer.getChannelData(0);
      const audioData = new Float32Array(inputData);
      audioWorker.postMessage({
        type: "AUDIO_WORKER_DATA",
        payload: { audioData }
      }, [audioData.buffer]);
    };
    sourceNode.connect(processorNode);
    processorNode.connect(audioContext.destination);
    console.log("[Offscreen] Audio capture started");
    sendToServiceWorker("OFFSCREEN_STATUS", { status: "listening" });
  } catch (error) {
    console.error("[Offscreen] Failed to start audio capture:", error);
    sendToServiceWorker("OFFSCREEN_ERROR", { error: String(error) });
  }
}
function stopAudioCapture() {
  if (processorNode) {
    processorNode.disconnect();
    processorNode = null;
  }
  if (sourceNode) {
    sourceNode.disconnect();
    sourceNode = null;
  }
  if (audioContext) {
    audioContext.close();
    audioContext = null;
  }
  if (mediaStream) {
    mediaStream.getTracks().forEach((track) => track.stop());
    mediaStream = null;
  }
  console.log("[Offscreen] Audio capture stopped");
}
function createAudioWorker() {
  audioWorker = new Worker(
    new URL(/* @vite-ignore */ "/assets/audio-worker-BP-WG0oc.js", import.meta.url),
    { type: "module" }
  );
  audioWorker.onmessage = (event) => {
    const message = event.data;
    switch (message.type) {
      case "AUDIO_CHUNK_READY":
        if (whisperWorker) {
          sendToServiceWorker("OFFSCREEN_STATUS", { status: "processing" });
          whisperWorker.postMessage({
            type: "WHISPER_WORKER_TRANSCRIBE",
            payload: {
              audioData: message.payload.chunk,
              timestamp: message.payload.startTime
            }
          }, [message.payload.chunk.buffer]);
        }
        break;
    }
  };
  audioWorker.onerror = (error) => {
    console.error("[Offscreen] Audio worker error:", error);
    sendToServiceWorker("OFFSCREEN_ERROR", { error: "Audio worker error" });
  };
  audioWorker.postMessage({
    type: "AUDIO_WORKER_INIT",
    payload: { sampleRate: VAD_CONFIG.SAMPLE_RATE }
  });
  console.log("[Offscreen] Audio worker created");
}
function createWhisperWorker(model, language) {
  whisperWorker = new Worker(
    new URL(/* @vite-ignore */ "/assets/whisper-worker-DGnY5_Kt.js", import.meta.url),
    { type: "module" }
  );
  whisperWorker.onmessage = (event) => {
    const message = event.data;
    switch (message.type) {
      case "WHISPER_MODEL_LOADING":
        sendToServiceWorker("OFFSCREEN_MODEL_LOADING", {
          progress: message.payload.progress,
          status: message.payload.status
        });
        break;
      case "WHISPER_MODEL_READY":
        sendToServiceWorker("OFFSCREEN_MODEL_READY", {});
        startAudioCapture();
        break;
      case "WHISPER_TRANSCRIPTION_RESULT":
        sendToServiceWorker("OFFSCREEN_STATUS", { status: "listening" });
        if (message.payload.text.trim()) {
          sendToServiceWorker("OFFSCREEN_TRANSCRIPT", {
            text: message.payload.text,
            timestamp: message.payload.timestamp
          });
        }
        break;
      case "WHISPER_WORKER_ERROR":
        console.error("[Offscreen] Whisper worker error:", message.payload.error);
        sendToServiceWorker("OFFSCREEN_ERROR", { error: message.payload.error });
        break;
    }
  };
  whisperWorker.onerror = (error) => {
    console.error("[Offscreen] Whisper worker error:", error);
    sendToServiceWorker("OFFSCREEN_ERROR", { error: "Whisper worker error" });
  };
  whisperWorker.postMessage({
    type: "WHISPER_WORKER_INIT",
    payload: { model, language }
  });
  console.log("[Offscreen] Whisper worker created");
}
function terminateWorkers() {
  if (audioWorker) {
    audioWorker.postMessage({ type: "AUDIO_WORKER_STOP" });
    audioWorker.terminate();
    audioWorker = null;
  }
  if (whisperWorker) {
    whisperWorker.postMessage({ type: "WHISPER_WORKER_STOP" });
    whisperWorker.terminate();
    whisperWorker = null;
  }
  console.log("[Offscreen] Workers terminated");
}
function sendToServiceWorker(type, payload) {
  chrome.runtime.sendMessage({
    source: "offscreen",
    type,
    payload
  }).catch(() => {
  });
}
chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message.target !== "offscreen") return;
  switch (message.type) {
    case "OFFSCREEN_START":
      createWhisperWorker(message.payload.model, message.payload.language);
      createAudioWorker();
      sendResponse({ success: true });
      break;
    case "OFFSCREEN_STOP":
      stopAudioCapture();
      terminateWorkers();
      sendResponse({ success: true });
      break;
    default:
      console.warn("[Offscreen] Unknown message type:", message.type);
  }
  return true;
});
console.log("[Offscreen] Document loaded");
chrome.runtime.sendMessage({ source: "offscreen", type: "OFFSCREEN_READY" }).catch(() => {
});
