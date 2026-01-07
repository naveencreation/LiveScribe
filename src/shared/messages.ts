/**
 * LiveScribe - Message Contracts
 *
 * Type-safe message definitions for communication between:
 * - Popup 4 Service Worker
 * - Side Panel 4 Service Worker
 * - Service Worker 4 Offscreen Document
 * - Offscreen Document 4 Workers (Audio, Whisper)
 *
 * All messages follow the pattern: { type, payload, timestamp, version, ack, retry }
 */

import type { AudioSource, WhisperModel, TranscriptChunk, SessionStats, SessionStatus } from './types'

// ============================================================================
// Standard Message Protocol
// ============================================================================

export interface ExtensionMessage<T = any> {
    type: string;
    payload?: T;
    timestamp: number;
    version: string;
    ack?: boolean;
    retry?: number;
}

export const EXTENSION_VERSION = '1.0.0'; // Keep in sync with manifest
export const MESSAGE_ACK_TIMEOUT = 2000; // ms
export const MESSAGE_MAX_RETRIES = 3;

// Utility: create a message
export function createMessage<T>(type: string, payload?: T, retry = 0): ExtensionMessage<T> {
    return {
        type,
        payload,
        timestamp: Date.now(),
        version: EXTENSION_VERSION,
        retry,
    };
}

// Utility: check if message is ack
export function isAck(msg: ExtensionMessage): boolean {
    return !!msg.ack;
}

// Utility: create ack message
export function createAck(msg: ExtensionMessage): ExtensionMessage {
    return { ...msg, ack: true };
}

// Utility: send message with ack/retry
export async function sendMessageWithAck<T = any>(
    message: ExtensionMessage<T>,
    sendFn: (msg: ExtensionMessage<T>) => Promise<void>,
    onAck: () => void,
    onTimeout: (retry: number) => void
): Promise<void> {
    let retries = 0;
    let acked = false;
    while (retries <= MESSAGE_MAX_RETRIES && !acked) {
        await sendFn({ ...message, retry: retries });
        await new Promise((resolve) => setTimeout(resolve, MESSAGE_ACK_TIMEOUT));
        if (acked) break;
        retries++;
        onTimeout(retries);
    }
    if (!acked) {
        throw new Error('Message not acknowledged after max retries');
    }
}

// ============================================================================
// Popup 4 Service Worker Messages (typed payloads)
// ============================================================================

export type PopupToServiceWorkerMessage =
    | ExtensionMessage<{
        audioSource: AudioSource;
        model: WhisperModel;
        language: string;
    }> & { type: 'START_SESSION' }
    | ExtensionMessage & { type: 'STOP_SESSION' }
    | ExtensionMessage & { type: 'PAUSE_SESSION' }
    | ExtensionMessage & { type: 'RESUME_SESSION' }
    | ExtensionMessage & { type: 'GET_SESSION_STATE' }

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
