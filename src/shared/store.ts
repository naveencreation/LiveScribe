/**
 * LiveScribe - Zustand Store
 * 
 * Central state management for session and transcript data.
 * UI state only - audio and ML state stays inside workers.
 */

import { create } from 'zustand'
import type { AudioSource, WhisperModel, TranscriptChunk, SessionStatus, SessionStats } from './types'

// ============================================================================
// Store Types
// ============================================================================

export interface SessionState {
    // Session lifecycle
    sessionId: string | null
    status: SessionStatus

    // Configuration (set at session start)
    audioSource: AudioSource
    model: WhisperModel
    language: string

    // Transcript data (append-only)
    chunks: TranscriptChunk[]

    // Session timing
    startTime: number | null

    // Statistics
    wordCount: number

    // Error state
    error: string | null

    // UI state
    isAutoScrollEnabled: boolean

    // Model loading state
    modelLoadProgress: number
    modelLoadStatus: string
}

export interface SessionActions {
    // Session lifecycle
    startSession: (config: {
        sessionId: string
        audioSource: AudioSource
        model: WhisperModel
        language: string
    }) => void
    setStatus: (status: SessionStatus) => void
    endSession: (stats: SessionStats) => void
    resetSession: () => void

    // Transcript management (append-only per UX rules)
    appendChunk: (chunk: TranscriptChunk) => void
    clearTranscript: () => void

    // Error handling
    setError: (error: string | null) => void

    // UI state
    toggleAutoScroll: () => void
    setAutoScroll: (enabled: boolean) => void

    // Model loading state
    setModelLoadProgress: (progress: number, status: string) => void

    // Sync state from service worker
    syncState: (state: Partial<SessionState>) => void
}

// ============================================================================
// Initial State
// ============================================================================

const initialState: SessionState = {
    sessionId: null,
    status: 'idle',
    audioSource: 'mic',
    model: 'tiny',
    language: 'en',
    chunks: [],
    startTime: null,
    wordCount: 0,
    error: null,
    isAutoScrollEnabled: true,
    modelLoadProgress: 0,
    modelLoadStatus: '',
}

// ============================================================================
// Store Implementation
// ============================================================================

export const useSessionStore = create<SessionState & SessionActions>((set, get) => ({
    ...initialState,

    startSession: (config) => {
        set({
            sessionId: config.sessionId,
            status: 'initializing',
            audioSource: config.audioSource,
            model: config.model,
            language: config.language,
            chunks: [],
            startTime: Date.now(),
            wordCount: 0,
            error: null,
        })
    },

    setStatus: (status) => {
        set({ status })
    },

    endSession: (stats) => {
        set({
            status: 'completed',
            wordCount: stats.wordCount,
        })
    },

    resetSession: () => {
        set(initialState)
    },

    appendChunk: (chunk) => {
        const chunks = get().chunks
        const wordCount = get().wordCount + countWords(chunk.text)

        // Append-only: never modify existing chunks
        set({
            chunks: [...chunks, chunk],
            wordCount,
        })
    },

    clearTranscript: () => {
        set({
            chunks: [],
            wordCount: 0,
        })
    },

    setError: (error) => {
        set({
            error,
            status: error ? 'error' : get().status,
        })
    },

    toggleAutoScroll: () => {
        set({ isAutoScrollEnabled: !get().isAutoScrollEnabled })
    },

    setAutoScroll: (enabled) => {
        set({ isAutoScrollEnabled: enabled })
    },

    setModelLoadProgress: (progress, status) => {
        set({
            modelLoadProgress: progress,
            modelLoadStatus: status,
        })
    },

    syncState: (state) => {
        set(state)
    },
}))

// ============================================================================
// Helpers
// ============================================================================

function countWords(text: string): number {
    return text.trim().split(/\s+/).filter(Boolean).length
}

// ============================================================================
// Selectors
// ============================================================================

export const selectIsRecording = (state: SessionState) =>
    state.status === 'listening' || state.status === 'processing' || state.status === 'paused'

export const selectCanStart = (state: SessionState) =>
    state.status === 'idle' || state.status === 'completed' || state.status === 'error'

export const selectSessionDuration = (state: SessionState) => {
    if (!state.startTime) return 0
    return Math.floor((Date.now() - state.startTime) / 1000)
}

export const selectTranscriptText = (state: SessionState) =>
    state.chunks.map((c) => c.text).join(' ')
