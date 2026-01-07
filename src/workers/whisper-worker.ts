/**
 * LiveScribe - Whisper Worker
 * 
 * Runs in a Web Worker to perform ML inference:
 * - Loads Whisper model via transformers.js
 * - Lazy loads model on first use
 * - Caches model in IndexedDB (handled by transformers.js)
 * - Transcribes audio chunks
 * 
 * Model constraints (from PRD §5.2, §5.5):
 * - Default: whisper-tiny
 * - Optional: whisper-base
 * - No larger models
 */

import { pipeline, env } from '@xenova/transformers'
import type { WhisperModel } from '../shared/types'
import { MODEL_CONFIGS } from '../shared/types'

// Configure transformers.js
env.allowLocalModels = false
env.useBrowserCache = true

// Configure ONNX runtime to NOT use proxy workers (blobs are blocked by MV3 CSP)
// @ts-ignore - accessing internal onnx env
if (env.backends?.onnx?.wasm) {
    // @ts-ignore
    env.backends.onnx.wasm.proxy = false
    // @ts-ignore
    env.backends.onnx.wasm.numThreads = 1
}

// Also try direct onnxruntime-web configuration
try {
    // @ts-ignore - ort might be available globally from transformers.js
    const ort = (globalThis as any).ort
    if (ort?.env?.wasm) {
        ort.env.wasm.proxy = false
        ort.env.wasm.numThreads = 1
        console.log('[WhisperWorker] Configured ONNX to disable proxy workers')
    }
} catch (e) {
    console.warn('[WhisperWorker] Could not configure ONNX env:', e)
}

// ============================================================================
// State
// ============================================================================

let transcriber: Awaited<ReturnType<typeof pipeline>> | null = null
let currentModel: WhisperModel | null = null
let currentLanguage = 'en'
let isLoading = false
let isInitialized = false

// ============================================================================
// Model Loading
// ============================================================================

async function loadModel(model: WhisperModel, language: string): Promise<void> {
    if (isLoading) return
    if (transcriber && currentModel === model) {
        // Model already loaded, just update language
        currentLanguage = language
        return
    }

    isLoading = true
    currentLanguage = language

    const modelConfig = MODEL_CONFIGS[model]

    try {
        // Notify progress
        self.postMessage({
            type: 'WHISPER_MODEL_LOADING',
            payload: {
                progress: 0,
                status: `Loading ${modelConfig.label}...`,
            },
        })

        // Create transcription pipeline
        transcriber = await pipeline(
            'automatic-speech-recognition',
            modelConfig.name,
            {
                progress_callback: (progress: { progress: number; status: string }) => {
                    self.postMessage({
                        type: 'WHISPER_MODEL_LOADING',
                        payload: {
                            progress: Math.round(progress.progress * 100),
                            status: progress.status || `Loading ${modelConfig.label}...`,
                        },
                    })
                },
            }
        )

        currentModel = model
        isLoading = false
        isInitialized = true

        console.log('[WhisperWorker] Model loaded:', modelConfig.name)

        self.postMessage({
            type: 'WHISPER_MODEL_READY',
        })

    } catch (error) {
        isLoading = false
        console.error('[WhisperWorker] Failed to load model:', error)

        self.postMessage({
            type: 'WHISPER_WORKER_ERROR',
            payload: {
                error: `Failed to load model: ${String(error)}`,
            },
        })
    }
}

// ============================================================================
// Transcription
// ============================================================================

async function transcribe(audioData: Float32Array, timestamp: number): Promise<void> {
    if (!transcriber || !isInitialized) {
        self.postMessage({
            type: 'WHISPER_WORKER_ERROR',
            payload: { error: 'Model not initialized' },
        })
        return
    }

    try {
        // Transcribe the audio chunk
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const result = await (transcriber as any)(audioData, {
            language: currentLanguage,
            task: 'transcribe',
            chunk_length_s: 30,
            stride_length_s: 5,
            return_timestamps: false,
        })

        // Extract text from result
        const text = typeof result === 'string'
            ? result
            : (result as { text: string }).text || ''

        self.postMessage({
            type: 'WHISPER_TRANSCRIPTION_RESULT',
            payload: {
                text: text.trim(),
                timestamp,
            },
        })

    } catch (error) {
        console.error('[WhisperWorker] Transcription error:', error)

        self.postMessage({
            type: 'WHISPER_WORKER_ERROR',
            payload: {
                error: `Transcription failed: ${String(error)}`,
            },
        })
    }
}

// ============================================================================
// Message Handler
// ============================================================================

self.onmessage = async (event: MessageEvent) => {
    const message = event.data

    switch (message.type) {
        case 'WHISPER_WORKER_INIT':
            await loadModel(
                message.payload.model as WhisperModel,
                message.payload.language as string
            )
            break

        case 'WHISPER_WORKER_TRANSCRIBE':
            await transcribe(
                message.payload.audioData as Float32Array,
                message.payload.timestamp as number
            )
            break

        case 'WHISPER_WORKER_STOP':
            // Cleanup - transcriber will be garbage collected
            transcriber = null
            currentModel = null
            isInitialized = false
            console.log('[WhisperWorker] Stopped')
            break
    }
}

console.log('[WhisperWorker] Loaded')
