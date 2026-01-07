/**
 * LiveScribe - Audio Worker
 * 
 * Runs in a Web Worker to process audio data:
 * - Receives raw audio frames from offscreen document
 * - Performs energy-based VAD (Voice Activity Detection)
 * - Chunks audio based on speech boundaries (NOT time-based)
 * - Sends ready chunks to Whisper worker for transcription
 * 
 * VAD Parameters (from PRD §5.3):
 * - Frame size: 64ms
 * - Silence threshold: 800ms
 * - Max chunk: 10-12s
 * - Overlap: 300ms
 */

import { VAD_CONFIG, CHUNK_CONFIG } from '../shared/constants'

// ============================================================================
// State
// ============================================================================

let sampleRate = VAD_CONFIG.SAMPLE_RATE
let isInitialized = false

// Audio buffer for current chunk
let audioBuffer: Float32Array[] = []
let totalSamples = 0

// VAD state
let smoothedEnergy = 0
let silentFrameCount = 0
let isSpeaking = false
let chunkStartTime = 0
let sessionStartTime = 0

// ============================================================================
// Helpers
// ============================================================================

/**
 * Calculate RMS energy of an audio frame
 */
function calculateEnergy(frame: Float32Array): number {
    let sum = 0
    for (let i = 0; i < frame.length; i++) {
        sum += frame[i] * frame[i]
    }
    return Math.sqrt(sum / frame.length)
}

/**
 * Merge audio buffer into a single Float32Array
 */
function mergeAudioBuffer(buffer: Float32Array[]): Float32Array {
    const totalLength = buffer.reduce((sum, arr) => sum + arr.length, 0)
    const merged = new Float32Array(totalLength)
    let offset = 0
    for (const arr of buffer) {
        merged.set(arr, offset)
        offset += arr.length
    }
    return merged
}

/**
 * Get current timestamp in seconds from session start
 */
function getCurrentTimestamp(): number {
    return (Date.now() - sessionStartTime) / 1000
}

// ============================================================================
// VAD Logic
// ============================================================================

/**
 * Process an audio frame through VAD
 * Returns true if a chunk is ready to be sent
 */
function processFrame(frame: Float32Array): boolean {
    const energy = calculateEnergy(frame)

    // Apply exponential smoothing to reduce noise
    smoothedEnergy = VAD_CONFIG.ENERGY_SMOOTHING * smoothedEnergy +
        (1 - VAD_CONFIG.ENERGY_SMOOTHING) * energy

    const speechDetected = smoothedEnergy > VAD_CONFIG.ENERGY_THRESHOLD

    if (speechDetected) {
        silentFrameCount = 0

        if (!isSpeaking) {
            // Speech started
            isSpeaking = true
            chunkStartTime = getCurrentTimestamp()

            // Notify status change
            self.postMessage({
                type: 'AUDIO_WORKER_STATUS',
                payload: { status: 'processing', isSpeaking: true },
            })
        }

        // Add frame to buffer
        audioBuffer.push(new Float32Array(frame))
        totalSamples += frame.length

    } else {
        // Silence detected
        silentFrameCount++

        if (isSpeaking) {
            // Still add frames during short silences (natural pauses in speech)
            audioBuffer.push(new Float32Array(frame))
            totalSamples += frame.length

            // Check if silence threshold exceeded
            if (silentFrameCount >= VAD_CONFIG.SILENCE_FRAMES) {
                // End of speech segment - send chunk
                isSpeaking = false

                self.postMessage({
                    type: 'AUDIO_WORKER_STATUS',
                    payload: { status: 'listening', isSpeaking: false },
                })

                return shouldSendChunk()
            }
        }
    }

    // Force chunk boundary if max length exceeded
    if (totalSamples >= CHUNK_CONFIG.MAX_CHUNK_SAMPLES) {
        return true
    }

    return false
}

/**
 * Check if we have enough audio to send a chunk
 */
function shouldSendChunk(): boolean {
    return totalSamples >= CHUNK_CONFIG.MIN_CHUNK_SAMPLES
}

/**
 * Send the current audio chunk for transcription
 */
function sendChunk(): void {
    if (audioBuffer.length === 0) return

    const chunkData = mergeAudioBuffer(audioBuffer)
    const endTime = getCurrentTimestamp()

    // Keep overlap samples for next chunk
    const overlapSamples = Math.min(CHUNK_CONFIG.OVERLAP_SAMPLES, chunkData.length)
    const overlapData = chunkData.slice(-overlapSamples)

    // Send chunk to offscreen document
    self.postMessage({
        type: 'AUDIO_CHUNK_READY',
        payload: {
            chunk: chunkData,
            startTime: chunkStartTime,
            endTime: endTime,
        },
    })

    // Reset buffer with overlap
    audioBuffer = [new Float32Array(overlapData)]
    totalSamples = overlapSamples
    chunkStartTime = endTime - (overlapSamples / sampleRate)
}

// ============================================================================
// Message Handler
// ============================================================================

self.onmessage = (event: MessageEvent) => {
    const message = event.data

    switch (message.type) {
        case 'AUDIO_WORKER_INIT':
            sampleRate = message.payload.sampleRate || VAD_CONFIG.SAMPLE_RATE
            sessionStartTime = Date.now()
            isInitialized = true

            // Reset state
            audioBuffer = []
            totalSamples = 0
            smoothedEnergy = 0
            silentFrameCount = 0
            isSpeaking = false
            chunkStartTime = 0

            console.log('[AudioWorker] Initialized with sample rate:', sampleRate)
            break

        case 'AUDIO_WORKER_DATA':
            if (!isInitialized) return

            const audioData = message.payload.audioData as Float32Array

            // Process the frame through VAD
            const chunkReady = processFrame(audioData)

            if (chunkReady && audioBuffer.length > 0) {
                sendChunk()
            }
            break

        case 'AUDIO_WORKER_STOP':
            // Send any remaining audio as final chunk
            if (audioBuffer.length > 0 && shouldSendChunk()) {
                sendChunk()
            }

            // Reset state
            isInitialized = false
            audioBuffer = []
            totalSamples = 0

            console.log('[AudioWorker] Stopped')
            break
    }
}

console.log('[AudioWorker] Loaded')
