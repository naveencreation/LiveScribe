/**
 * LiveScribe - Shared Type Definitions
 * 
 * Central type definitions used across all extension contexts:
 * popup, sidepanel, service worker, and workers.
 */

// ============================================================================
// Audio Source Types
// ============================================================================

export type AudioSource = 'mic' | 'tab' | 'screen'

// ============================================================================
// Model Types
// ============================================================================

export type WhisperModel = 'tiny' | 'base'

export interface ModelConfig {
    id: WhisperModel
    name: string
    label: string
    size: string
    description: string
}

export const MODEL_CONFIGS: Record<WhisperModel, ModelConfig> = {
    tiny: {
        id: 'tiny',
        name: 'Xenova/whisper-tiny',
        label: 'Whisper Tiny',
        size: '~40MB',
        description: 'Fast · Local · Private',
    },
    base: {
        id: 'base',
        name: 'Xenova/whisper-base',
        label: 'Whisper Base',
        size: '~75MB',
        description: 'Better accuracy · Local · Private',
    },
}

// ============================================================================
// Session Types
// ============================================================================

export type SessionStatus =
    | 'idle'
    | 'initializing'
    | 'listening'
    | 'processing'
    | 'paused'
    | 'completed'
    | 'error'

export interface SessionConfig {
    audioSource: AudioSource
    model: WhisperModel
    language: string
}

export interface TranscriptChunk {
    id: string
    timestamp: number // seconds from session start
    text: string
    status: 'final'
}

export interface SessionStats {
    duration: number // seconds
    wordCount: number
    chunkCount: number
}

// ============================================================================
// Feature Flags
// ============================================================================

export interface FeatureFlags {
    floatingCaptions: boolean
    cloudFallback: boolean
    tabAudioCapture: boolean
    screenCapture: boolean
}

export const DEFAULT_FEATURE_FLAGS: FeatureFlags = {
    floatingCaptions: false, // Phase-2
    cloudFallback: false,    // Phase-2
    tabAudioCapture: false,  // Phase-2
    screenCapture: false,    // Phase-2
}
