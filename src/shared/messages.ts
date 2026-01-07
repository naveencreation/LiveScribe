/**
 * LiveScribe - Message Contracts
 * 
 * Type-safe message definitions for communication between:
 * - Popup ↔ Service Worker
 * - Side Panel ↔ Service Worker
 * - Service Worker ↔ Offscreen Document
 * - Offscreen Document ↔ Workers (Audio, Whisper)
 *
 * All messages follow the pattern: { type: string, payload?: T }
 */

import type { AudioSource, WhisperModel, TranscriptChunk, SessionStats, SessionStatus } from './types'

// ============================================================================
// Popup ↔ Service Worker Messages
// ============================================================================

export interface StartSessionMessage {
    type: 'START_SESSION'
    payload: {
        audioSource: AudioSource
        model: WhisperModel
        language: string
    }
}

export interface StopSessionMessage {
    type: 'STOP_SESSION'
}

export interface PauseSessionMessage {
    type: 'PAUSE_SESSION'
}

export interface ResumeSessionMessage {
    type: 'RESUME_SESSION'
}

export interface GetSessionStateMessage {
    type: 'GET_SESSION_STATE'
}

export type PopupToServiceWorkerMessage =
    | StartSessionMessage
    | StopSessionMessage
    | PauseSessionMessage
    | ResumeSessionMessage
    | GetSessionStateMessage

// ============================================================================
// Service Worker ↔ UI Messages (broadcast to Popup & Side Panel)
// ============================================================================

export interface SessionStartedMessage {
    type: 'SESSION_STARTED'
    payload: {
        sessionId: string
        audioSource: AudioSource
        model: WhisperModel
        language: string
    }
}

export interface SessionStatusUpdateMessage {
    type: 'SESSION_STATUS_UPDATE'
    payload: {
        status: SessionStatus
    }
}

export interface TranscriptUpdateMessage {
    type: 'TRANSCRIPT_UPDATE'
    payload: {
        chunk: TranscriptChunk
    }
}

export interface SessionEndedMessage {
    type: 'SESSION_ENDED'
    payload: {
        stats: SessionStats
    }
}

export interface SessionErrorMessage {
    type: 'SESSION_ERROR'
    payload: {
        error: string
        recoverable: boolean
    }
}

export interface SessionStateMessage {
    type: 'SESSION_STATE'
    payload: {
        sessionId: string | null
        status: SessionStatus
        audioSource: AudioSource | null
        model: WhisperModel | null
        language: string | null
        chunks: TranscriptChunk[]
        startTime: number | null
    }
}

export type ServiceWorkerToUIMessage =
    | SessionStartedMessage
    | SessionStatusUpdateMessage
    | TranscriptUpdateMessage
    | SessionEndedMessage
    | SessionErrorMessage
    | SessionStateMessage

// ============================================================================
// Service Worker ↔ Offscreen Document Messages
// ============================================================================

export interface OffscreenStartMessage {
    type: 'OFFSCREEN_START'
    payload: {
        model: WhisperModel
        language: string
    }
}

export interface OffscreenStopMessage {
    type: 'OFFSCREEN_STOP'
}

export interface OffscreenAudioDataMessage {
    type: 'OFFSCREEN_AUDIO_DATA'
    payload: {
        audioData: Float32Array
        sampleRate: number
    }
}

export type ServiceWorkerToOffscreenMessage =
    | OffscreenStartMessage
    | OffscreenStopMessage
    | OffscreenAudioDataMessage

// ============================================================================
// Offscreen Document ↔ Audio Worker Messages
// ============================================================================

export interface AudioWorkerInitMessage {
    type: 'AUDIO_WORKER_INIT'
    payload: {
        sampleRate: number
    }
}

export interface AudioWorkerDataMessage {
    type: 'AUDIO_WORKER_DATA'
    payload: {
        audioData: Float32Array
    }
}

export interface AudioWorkerStopMessage {
    type: 'AUDIO_WORKER_STOP'
}

export type OffscreenToAudioWorkerMessage =
    | AudioWorkerInitMessage
    | AudioWorkerDataMessage
    | AudioWorkerStopMessage

// Audio Worker → Offscreen Document

export interface AudioChunkReadyMessage {
    type: 'AUDIO_CHUNK_READY'
    payload: {
        chunk: Float32Array
        startTime: number
        endTime: number
    }
}

export interface AudioWorkerStatusMessage {
    type: 'AUDIO_WORKER_STATUS'
    payload: {
        status: 'listening' | 'processing' | 'idle'
        isSpeaking: boolean
    }
}

export type AudioWorkerToOffscreenMessage =
    | AudioChunkReadyMessage
    | AudioWorkerStatusMessage

// ============================================================================
// Offscreen Document ↔ Whisper Worker Messages
// ============================================================================

export interface WhisperWorkerInitMessage {
    type: 'WHISPER_WORKER_INIT'
    payload: {
        model: WhisperModel
        language: string
    }
}

export interface WhisperWorkerTranscribeMessage {
    type: 'WHISPER_WORKER_TRANSCRIBE'
    payload: {
        audioData: Float32Array
        timestamp: number
    }
}

export interface WhisperWorkerStopMessage {
    type: 'WHISPER_WORKER_STOP'
}

export type OffscreenToWhisperWorkerMessage =
    | WhisperWorkerInitMessage
    | WhisperWorkerTranscribeMessage
    | WhisperWorkerStopMessage

// Whisper Worker → Offscreen Document

export interface WhisperModelLoadingMessage {
    type: 'WHISPER_MODEL_LOADING'
    payload: {
        progress: number
        status: string
    }
}

export interface WhisperModelReadyMessage {
    type: 'WHISPER_MODEL_READY'
}

export interface WhisperTranscriptionResultMessage {
    type: 'WHISPER_TRANSCRIPTION_RESULT'
    payload: {
        text: string
        timestamp: number
    }
}

export interface WhisperWorkerErrorMessage {
    type: 'WHISPER_WORKER_ERROR'
    payload: {
        error: string
    }
}

export type WhisperWorkerToOffscreenMessage =
    | WhisperModelLoadingMessage
    | WhisperModelReadyMessage
    | WhisperTranscriptionResultMessage
    | WhisperWorkerErrorMessage

// ============================================================================
// Helper Types
// ============================================================================

export type AnyMessage =
    | PopupToServiceWorkerMessage
    | ServiceWorkerToUIMessage
    | ServiceWorkerToOffscreenMessage
    | OffscreenToAudioWorkerMessage
    | AudioWorkerToOffscreenMessage
    | OffscreenToWhisperWorkerMessage
    | WhisperWorkerToOffscreenMessage

/**
 * Type guard to check if a message is of a specific type
 */
export function isMessageType<T extends AnyMessage>(
    message: AnyMessage,
    type: T['type']
): message is T {
    return message.type === type
}

/**
 * Create a typed message
 */
export function createMessage<T extends AnyMessage>(
    type: T['type'],
    payload?: T extends { payload: infer P } ? P : never
): T {
    return (payload !== undefined ? { type, payload } : { type }) as T
}
