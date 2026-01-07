/**
 * LiveScribe - Service Worker
 * 
 * Central orchestrator for the extension:
 * - Session lifecycle management (start, pause, stop)
 * - Message routing between UI and workers
 * - Offscreen document management for Web Workers
 * - State persistence via chrome.storage.session
 * 
 * This file runs as a Chrome MV3 service worker (no DOM access).
 */

import type {
    PopupToServiceWorkerMessage,
    ServiceWorkerToUIMessage,
    SessionStartedMessage,
    SessionStatusUpdateMessage,
    TranscriptUpdateMessage,
    SessionEndedMessage,
    SessionErrorMessage,
    SessionStateMessage,
} from '../shared/messages'
import type { AudioSource, WhisperModel, TranscriptChunk, SessionStats, SessionStatus } from '../shared/types'
import { generateId } from '../shared/utils'

// ============================================================================
// Session State
// ============================================================================

interface SessionData {
    sessionId: string
    audioSource: AudioSource
    model: WhisperModel
    language: string
    status: SessionStatus
    chunks: TranscriptChunk[]
    startTime: number
}

let currentSession: SessionData | null = null
let offscreenDocumentCreated = false

// ============================================================================
// Keep-Alive Mechanism (Fix C1)
// ============================================================================

let keepAliveInterval: ReturnType<typeof setInterval> | null = null

function startKeepAlive(): void {
    if (keepAliveInterval) return

    keepAliveInterval = setInterval(() => {
        if (currentSession && currentSession.status !== 'completed' && currentSession.status !== 'idle') {
            // Touch storage to keep SW active
            chrome.storage.session.get('keepAlive').then(() => {
                chrome.storage.session.set({ keepAlive: Date.now() })
            })
        } else {
            stopKeepAlive()
        }
    }, 25000) // Every 25 seconds (under 30s limit)
}

function stopKeepAlive(): void {
    if (keepAliveInterval) {
        clearInterval(keepAliveInterval)
        keepAliveInterval = null
    }
}

// ============================================================================
// State Restoration on SW Wake (Fix C2)
// ============================================================================

chrome.storage.session.get('currentSession').then((result) => {
    if (result.currentSession) {
        currentSession = result.currentSession
        console.log('[ServiceWorker] Restored session:', currentSession?.sessionId)
    }
})

// ============================================================================
// Offscreen Document Management
// ============================================================================

const OFFSCREEN_DOCUMENT_PATH = 'src/background/offscreen.html'

async function createOffscreenDocument(): Promise<void> {
    if (offscreenDocumentCreated) return

    // Check if offscreen document already exists
    const existingContexts = await chrome.runtime.getContexts({
        contextTypes: [chrome.runtime.ContextType.OFFSCREEN_DOCUMENT],
        documentUrls: [chrome.runtime.getURL(OFFSCREEN_DOCUMENT_PATH)],
    })

    if (existingContexts.length > 0) {
        offscreenDocumentCreated = true
        return
    }

    // Create the offscreen document
    await chrome.offscreen.createDocument({
        url: OFFSCREEN_DOCUMENT_PATH,
        reasons: [chrome.offscreen.Reason.USER_MEDIA, chrome.offscreen.Reason.WORKERS],
        justification: 'Audio capture and Whisper ML inference for live transcription',
    })

    offscreenDocumentCreated = true
    console.log('[ServiceWorker] Offscreen document created')
}

async function closeOffscreenDocument(): Promise<void> {
    if (!offscreenDocumentCreated) return

    await chrome.offscreen.closeDocument()
    offscreenDocumentCreated = false
    console.log('[ServiceWorker] Offscreen document closed')
}

// ============================================================================
// Message Broadcasting
// ============================================================================

function broadcastToUI(message: ServiceWorkerToUIMessage): void {
    chrome.runtime.sendMessage(message).catch(() => {
        // Popup or sidepanel might not be open, ignore errors
    })
}

// ============================================================================
// Session Management
// ============================================================================

async function startSession(
    audioSource: AudioSource,
    model: WhisperModel,
    language: string
): Promise<void> {
    if (currentSession && currentSession.status !== 'completed' && currentSession.status !== 'error') {
        throw new Error('Session already in progress')
    }

    const sessionId = generateId()

    currentSession = {
        sessionId,
        audioSource,
        model,
        language,
        status: 'initializing',
        chunks: [],
        startTime: Date.now(),
    }

    // Persist session to storage
    await chrome.storage.session.set({ currentSession })

    // Create offscreen document for workers
    await createOffscreenDocument()

    // Notify UI that session has started
    const startedMessage: SessionStartedMessage = {
        type: 'SESSION_STARTED',
        payload: { sessionId, audioSource, model, language },
    }
    broadcastToUI(startedMessage)

    // Note: Side panel is now opened by the Popup before sending the start message
    // to ensure it happens within a user gesture.

    // Start keep-alive mechanism (Fix C1)
    startKeepAlive()

    // Wait for offscreen document to be ready before sending message (Fix D1)
    await new Promise<void>((resolve) => {
        const handler = (msg: { type: string; source?: string }) => {
            if (msg.type === 'OFFSCREEN_READY' && msg.source === 'offscreen') {
                chrome.runtime.onMessage.removeListener(handler)
                resolve()
            }
        }
        chrome.runtime.onMessage.addListener(handler)
        // Timeout after 5 seconds
        setTimeout(() => {
            chrome.runtime.onMessage.removeListener(handler)
            resolve()
        }, 5000)
    })

    // Now safe to send start command to offscreen document
    chrome.runtime.sendMessage({
        type: 'OFFSCREEN_START',
        target: 'offscreen',
        payload: { model, language },
    })

    console.log('[ServiceWorker] Session started:', sessionId)
}

async function stopSession(): Promise<void> {
    if (!currentSession) return

    const stats: SessionStats = {
        duration: Math.floor((Date.now() - currentSession.startTime) / 1000),
        wordCount: currentSession.chunks.reduce(
            (count, chunk) => count + chunk.text.trim().split(/\s+/).filter(Boolean).length,
            0
        ),
        chunkCount: currentSession.chunks.length,
    }

    currentSession.status = 'completed'
    await chrome.storage.session.set({ currentSession })

    // Send stop command to offscreen document
    chrome.runtime.sendMessage({
        type: 'OFFSCREEN_STOP',
        target: 'offscreen',
    }).catch(() => { })

    // Close offscreen document
    await closeOffscreenDocument()

    // Notify UI
    const endedMessage: SessionEndedMessage = {
        type: 'SESSION_ENDED',
        payload: { stats },
    }
    broadcastToUI(endedMessage)

    // Stop keep-alive mechanism (Fix C1)
    stopKeepAlive()

    console.log('[ServiceWorker] Session stopped:', stats)
}

function updateStatus(status: SessionStatus): void {
    if (!currentSession) return

    currentSession.status = status
    chrome.storage.session.set({ currentSession })

    const statusMessage: SessionStatusUpdateMessage = {
        type: 'SESSION_STATUS_UPDATE',
        payload: { status },
    }
    broadcastToUI(statusMessage)
}

function appendChunk(chunk: TranscriptChunk): void {
    if (!currentSession) return

    currentSession.chunks.push(chunk)
    chrome.storage.session.set({ currentSession })

    const updateMessage: TranscriptUpdateMessage = {
        type: 'TRANSCRIPT_UPDATE',
        payload: { chunk },
    }
    broadcastToUI(updateMessage)
}

function handleError(error: string, recoverable: boolean = false): void {
    if (currentSession) {
        currentSession.status = 'error'
        chrome.storage.session.set({ currentSession })
    }

    const errorMessage: SessionErrorMessage = {
        type: 'SESSION_ERROR',
        payload: { error, recoverable },
    }
    broadcastToUI(errorMessage)

    console.error('[ServiceWorker] Session error:', error)
}

function getSessionState(): SessionStateMessage {
    return {
        type: 'SESSION_STATE',
        payload: {
            sessionId: currentSession?.sessionId ?? null,
            status: currentSession?.status ?? 'idle',
            audioSource: currentSession?.audioSource ?? null,
            model: currentSession?.model ?? null,
            language: currentSession?.language ?? null,
            chunks: currentSession?.chunks ?? [],
            startTime: currentSession?.startTime ?? null,
        },
    }
}

// ============================================================================
// Message Handlers
// ============================================================================

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    // Fix D2: Check for offscreen source marker FIRST
    if (message.source === 'offscreen') {
        handleOffscreenMessage(message)
        return true
    }

    // All other messages without source marker are from UI (popup, sidepanel)
    // These have no sender.tab
    if (!sender.tab) {
        handleUIMessage(message as PopupToServiceWorkerMessage, sendResponse)
        return true // Keep channel open for async response
    }

    return true
})

async function handleUIMessage(
    message: PopupToServiceWorkerMessage,
    sendResponse: (response?: unknown) => void
): Promise<void> {
    try {
        switch (message.type) {
            case 'START_SESSION':
                await startSession(
                    message.payload.audioSource,
                    message.payload.model,
                    message.payload.language
                )
                sendResponse({ success: true })
                break

            case 'STOP_SESSION':
                await stopSession()
                sendResponse({ success: true })
                break

            case 'PAUSE_SESSION':
                updateStatus('idle')
                sendResponse({ success: true })
                break

            case 'RESUME_SESSION':
                updateStatus('listening')
                sendResponse({ success: true })
                break

            case 'GET_SESSION_STATE':
                sendResponse(getSessionState())
                break

            default:
                console.warn('[ServiceWorker] Unknown message type:', (message as { type: string }).type)
                sendResponse({ success: false, error: 'Unknown message type' })
        }
    } catch (error) {
        console.error('[ServiceWorker] Error handling message:', error)
        sendResponse({ success: false, error: String(error) })
    }
}

function handleOffscreenMessage(message: { type: string; payload?: unknown }): void {
    switch (message.type) {
        case 'OFFSCREEN_STATUS':
            updateStatus((message.payload as { status: SessionStatus }).status)
            break

        case 'OFFSCREEN_TRANSCRIPT':
            const { text, timestamp } = message.payload as { text: string; timestamp: number }
            const chunk: TranscriptChunk = {
                id: generateId(),
                text,
                timestamp,
                status: 'final',
            }
            appendChunk(chunk)
            break

        case 'OFFSCREEN_ERROR':
            handleError((message.payload as { error: string }).error)
            break

        case 'OFFSCREEN_MODEL_LOADING':
            // Forward to UI for progress display
            broadcastToUI({
                type: 'SESSION_STATUS_UPDATE',
                payload: { status: 'initializing' },
            })
            break

        case 'OFFSCREEN_MODEL_READY':
            updateStatus('listening')
            break
    }
}

// ============================================================================
// Lifecycle Events
// ============================================================================

chrome.runtime.onInstalled.addListener(() => {
    console.log('[ServiceWorker] Extension installed')

    // Set default side panel behavior
    chrome.sidePanel.setOptions({
        enabled: true,
    })
})

chrome.runtime.onStartup.addListener(async () => {
    console.log('[ServiceWorker] Extension startup')

    // Restore session state from storage
    const result = await chrome.storage.session.get('currentSession')
    if (result.currentSession) {
        currentSession = result.currentSession

        // If session was active, try to recover or mark as error
        if (currentSession && currentSession.status !== 'completed' && currentSession.status !== 'idle') {
            currentSession.status = 'error'
            await chrome.storage.session.set({ currentSession })
        }
    }
})

// Handle extension icon click to open popup
chrome.action.onClicked.addListener(async (tab) => {
    // Default behavior is to show popup, but we can also open side panel
    if (currentSession && currentSession.status !== 'completed' && currentSession.status !== 'idle') {
        // Session in progress, open side panel
        if (tab.windowId !== undefined) {
            await chrome.sidePanel.open({ windowId: tab.windowId })
        }
    }
})
