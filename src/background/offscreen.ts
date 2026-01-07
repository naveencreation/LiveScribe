/**
 * LiveScribe - Offscreen Document Script
 * 
 * This script runs in the offscreen document and:
 * - Captures audio from the microphone
 * - Hosts the Audio Worker (VAD + chunking)
 * - Hosts the Whisper Worker (ML inference)
 * - Bridges messages between workers and service worker
 * 
 * This is the only place where getUserMedia can run in MV3.
 */

import type { WhisperModel } from '../shared/types'
import { VAD_CONFIG } from '../shared/constants'

// ============================================================================
// Worker Instances
// ============================================================================

let audioWorker: Worker | null = null
let whisperWorker: Worker | null = null
let mediaStream: MediaStream | null = null
let audioContext: AudioContext | null = null
let sourceNode: MediaStreamAudioSourceNode | null = null
let processorNode: ScriptProcessorNode | null = null

// Session state
// Note: isProcessing flag removed (Fix E1) - Whisper handles its own queue

// ============================================================================
// Audio Capture
// ============================================================================

async function startAudioCapture(): Promise<void> {
    try {
        // Request microphone access
        mediaStream = await navigator.mediaDevices.getUserMedia({
            audio: {
                channelCount: 1,
                sampleRate: VAD_CONFIG.SAMPLE_RATE,
                echoCancellation: true,
                noiseSuppression: true,
                autoGainControl: true,
            },
        })

        // Create audio context at 16kHz for Whisper
        audioContext = new AudioContext({
            sampleRate: VAD_CONFIG.SAMPLE_RATE,
        })

        sourceNode = audioContext.createMediaStreamSource(mediaStream)

        // Use ScriptProcessorNode for audio data access
        // Note: This is deprecated but AudioWorklet requires more complex setup
        // For MVP, ScriptProcessorNode is sufficient
        processorNode = audioContext.createScriptProcessor(
            VAD_CONFIG.FRAME_SIZE_SAMPLES, // buffer size
            1, // input channels
            1  // output channels
        )

        processorNode.onaudioprocess = (event) => {
            if (!audioWorker) return

            const inputData = event.inputBuffer.getChannelData(0)
            const audioData = new Float32Array(inputData)

            audioWorker.postMessage({
                type: 'AUDIO_WORKER_DATA',
                payload: { audioData },
            }, [audioData.buffer])
        }

        sourceNode.connect(processorNode)
        processorNode.connect(audioContext.destination)

        console.log('[Offscreen] Audio capture started')

        // Notify service worker
        sendToServiceWorker('OFFSCREEN_STATUS', { status: 'listening' })

    } catch (error) {
        console.error('[Offscreen] Failed to start audio capture:', error)
        sendToServiceWorker('OFFSCREEN_ERROR', { error: String(error) })
    }
}

function stopAudioCapture(): void {
    if (processorNode) {
        processorNode.disconnect()
        processorNode = null
    }

    if (sourceNode) {
        sourceNode.disconnect()
        sourceNode = null
    }

    if (audioContext) {
        audioContext.close()
        audioContext = null
    }

    if (mediaStream) {
        mediaStream.getTracks().forEach(track => track.stop())
        mediaStream = null
    }

    console.log('[Offscreen] Audio capture stopped')
}

// ============================================================================
// Worker Management
// ============================================================================

function createAudioWorker(): void {
    audioWorker = new Worker(
        new URL('../workers/audio-worker.ts', import.meta.url),
        { type: 'module' }
    )

    audioWorker.onmessage = (event) => {
        const message = event.data

        switch (message.type) {
            case 'AUDIO_CHUNK_READY':
                // Fix E1: Always send chunks to Whisper - no dropping
                // Whisper worker will queue and process sequentially
                if (whisperWorker) {
                    sendToServiceWorker('OFFSCREEN_STATUS', { status: 'processing' })

                    whisperWorker.postMessage({
                        type: 'WHISPER_WORKER_TRANSCRIBE',
                        payload: {
                            audioData: message.payload.chunk,
                            timestamp: message.payload.startTime,
                        },
                    }, [message.payload.chunk.buffer])
                }
                break

            case 'AUDIO_WORKER_STATUS':
                // Forward VAD status to service worker if needed
                break
        }
    }

    audioWorker.onerror = (error) => {
        console.error('[Offscreen] Audio worker error:', error)
        sendToServiceWorker('OFFSCREEN_ERROR', { error: 'Audio worker error' })
    }

    // Initialize audio worker
    audioWorker.postMessage({
        type: 'AUDIO_WORKER_INIT',
        payload: { sampleRate: VAD_CONFIG.SAMPLE_RATE },
    })

    console.log('[Offscreen] Audio worker created')
}

function createWhisperWorker(model: WhisperModel, language: string): void {
    whisperWorker = new Worker(
        new URL('../workers/whisper-worker.ts', import.meta.url),
        { type: 'module' }
    )

    whisperWorker.onmessage = (event) => {
        const message = event.data

        switch (message.type) {
            case 'WHISPER_MODEL_LOADING':
                sendToServiceWorker('OFFSCREEN_MODEL_LOADING', {
                    progress: message.payload.progress,
                    status: message.payload.status,
                })
                break

            case 'WHISPER_MODEL_READY':
                sendToServiceWorker('OFFSCREEN_MODEL_READY', {})
                // Now start audio capture
                startAudioCapture()
                break

            case 'WHISPER_TRANSCRIPTION_RESULT':
                sendToServiceWorker('OFFSCREEN_STATUS', { status: 'listening' })

                if (message.payload.text.trim()) {
                    sendToServiceWorker('OFFSCREEN_TRANSCRIPT', {
                        text: message.payload.text,
                        timestamp: message.payload.timestamp,
                    })
                }
                break

            case 'WHISPER_WORKER_ERROR':
                console.error('[Offscreen] Whisper worker error:', message.payload.error)
                sendToServiceWorker('OFFSCREEN_ERROR', { error: message.payload.error })
                break
        }
    }

    whisperWorker.onerror = (error) => {
        console.error('[Offscreen] Whisper worker error:', error)
        sendToServiceWorker('OFFSCREEN_ERROR', { error: 'Whisper worker error' })
    }

    // Initialize Whisper worker - this will load the model
    whisperWorker.postMessage({
        type: 'WHISPER_WORKER_INIT',
        payload: { model, language },
    })

    console.log('[Offscreen] Whisper worker created')
}

function terminateWorkers(): void {
    if (audioWorker) {
        audioWorker.postMessage({ type: 'AUDIO_WORKER_STOP' })
        audioWorker.terminate()
        audioWorker = null
    }

    if (whisperWorker) {
        whisperWorker.postMessage({ type: 'WHISPER_WORKER_STOP' })
        whisperWorker.terminate()
        whisperWorker = null
    }

    console.log('[Offscreen] Workers terminated')
}

// ============================================================================
// Service Worker Communication
// ============================================================================

function sendToServiceWorker(type: string, payload: unknown): void {
    chrome.runtime.sendMessage({
        source: 'offscreen',
        type,
        payload,
    }).catch(() => {
        // Service worker might be restarting, ignore
    })
}

// ============================================================================
// Message Handler
// ============================================================================

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
    // Only handle messages targeted at offscreen
    if (message.target !== 'offscreen') return

    switch (message.type) {
        case 'OFFSCREEN_START':
            createWhisperWorker(message.payload.model, message.payload.language)
            createAudioWorker()
            sendResponse({ success: true })
            break

        case 'OFFSCREEN_STOP':
            stopAudioCapture()
            terminateWorkers()
            sendResponse({ success: true })
            break

        default:
            console.warn('[Offscreen] Unknown message type:', message.type)
    }

    return true
})

console.log('[Offscreen] Document loaded')

// Notify service worker that offscreen is ready (Fix D1)
chrome.runtime.sendMessage({ source: 'offscreen', type: 'OFFSCREEN_READY' })
    .catch(() => { })

