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
    ExtensionMessage
} from '../shared/messages';
import {
    createMessage,
    createAck,
    EXTENSION_VERSION,
    isAck,
    sendMessageWithAck,
    MESSAGE_ACK_TIMEOUT,
    MESSAGE_MAX_RETRIES
} from '../shared/messages';
import type { AudioSource, WhisperModel, TranscriptChunk, SessionStats, SessionStatus } from '../shared/types';

import { generateId } from '../shared/utils';

// Session state and offscreen doc state


type SessionData = {
    sessionId: string;
    audioSource: AudioSource;
    model: WhisperModel;
    language: string;
    status: SessionStatus;
    chunks: TranscriptChunk[];
    startTime: number;
} | null;

let currentSession: SessionData = null;
let offscreenDocumentCreated: boolean = false;

// Persist and restore session state from chrome.storage.session
async function restoreSessionState(): Promise<void> {
    try {
        const result = await chrome.storage.session.get(['currentSession', 'offscreenDocumentCreated']);
        currentSession = result.currentSession ?? null;
        offscreenDocumentCreated = result.offscreenDocumentCreated ?? false;
    } catch (err) {
        console.error('[ServiceWorker] Failed to restore session state:', err, chrome.runtime.lastError);
        currentSession = null;
        offscreenDocumentCreated = false;
    }

    // H2: Verify offscreen document actually exists (may have been lost)
    if (offscreenDocumentCreated) {
        try {
            const existingContexts = await chrome.runtime.getContexts({
                contextTypes: [chrome.runtime.ContextType.OFFSCREEN_DOCUMENT],
                documentUrls: [chrome.runtime.getURL('src/background/offscreen.html')],
            });
            if (existingContexts.length === 0) {
                console.warn('[ServiceWorker] Offscreen document flag was true but doc is gone');
                offscreenDocumentCreated = false;
                // If session was active, it's now broken
                if (currentSession && currentSession.status !== 'completed' && currentSession.status !== 'idle') {
                    currentSession.status = 'error';
                    await persistSessionState();
                }
            }
        } catch (verifyErr) {
            console.error('[ServiceWorker] Failed to verify offscreen document:', verifyErr);
        }
    }
}

async function persistSessionState(): Promise<void> {
    try {
        await chrome.storage.session.set({
            currentSession,
            offscreenDocumentCreated,
        });
    } catch (err) {
        console.error('[ServiceWorker] Failed to persist session state:', err, chrome.runtime.lastError);
    }
}



// ============================================================================
// Keep-Alive Mechanism (H1: Using chrome.alarms for reliability)
// ============================================================================

const KEEP_ALIVE_ALARM_NAME = 'livescribe-keepalive';

async function startKeepAlive(): Promise<void> {
    // Create alarm that fires every 25 seconds
    await chrome.alarms.create(KEEP_ALIVE_ALARM_NAME, {
        periodInMinutes: 25 / 60, // ~25 seconds
    });
    console.log('[ServiceWorker] Keep-alive alarm started');
}

async function stopKeepAlive(): Promise<void> {
    await chrome.alarms.clear(KEEP_ALIVE_ALARM_NAME);
    console.log('[ServiceWorker] Keep-alive alarm stopped');
}

// Handle alarm events
chrome.alarms.onAlarm.addListener(async (alarm) => {
    if (alarm.name === KEEP_ALIVE_ALARM_NAME) {
        if (currentSession && currentSession.status !== 'completed' && currentSession.status !== 'idle') {
            // Touch storage to keep SW alive during active session
            await chrome.storage.session.set({ keepAlive: Date.now() });
        } else {
            // No active session, stop the alarm
            await stopKeepAlive();
        }
    }
});

// ============================================================================
// State Restoration on SW Wake (Fix C2)
// ============================================================================

restoreSessionState()

// ============================================================================
// Offscreen Document Management
// ============================================================================

const OFFSCREEN_DOCUMENT_PATH = 'src/background/offscreen.html'

async function createOffscreenDocument(): Promise<void> {
    if (offscreenDocumentCreated) return;
    let retries = 0;
    const maxRetries = 5;
    let backoff = 1000;
    while (retries < maxRetries) {
        try {
            // Check if offscreen document already exists
            const existingContexts = await chrome.runtime.getContexts({
                contextTypes: [chrome.runtime.ContextType.OFFSCREEN_DOCUMENT],
                documentUrls: [chrome.runtime.getURL(OFFSCREEN_DOCUMENT_PATH)],
            });
            if (chrome.runtime.lastError) {
                throw new Error((chrome.runtime.lastError && (chrome.runtime.lastError as Error).message) || 'Unknown chrome.runtime.lastError');
            }
            if (existingContexts.length > 0) {
                offscreenDocumentCreated = true;
                await persistSessionState();
                return;
            }
            // Create the offscreen document
            await chrome.offscreen.createDocument({
                url: OFFSCREEN_DOCUMENT_PATH,
                reasons: [chrome.offscreen.Reason.USER_MEDIA, chrome.offscreen.Reason.WORKERS],
                justification: 'Audio capture and Whisper ML inference for live transcription',
            });
            if (chrome.runtime.lastError) {
                throw new Error((chrome.runtime.lastError && (chrome.runtime.lastError as Error).message) || 'Unknown chrome.runtime.lastError');
            }
            offscreenDocumentCreated = true;
            await persistSessionState();
            console.log('[ServiceWorker] Offscreen document created');
            return;
        } catch (err) {
            retries++;
            // Notify user via UI after each failure
            await broadcastToUIWithAck(createMessage('ERROR', { error: 'Failed to create offscreen document', detail: (err && (err as Error).message) || String(err), attempt: retries }));
            console.error(`[ServiceWorker] Failed to create offscreen document (attempt ${retries}):`, err, chrome.runtime.lastError);
            if (retries >= maxRetries) {
                await broadcastToUIWithAck(createMessage('ERROR', { error: 'Offscreen document creation failed after max retries', detail: (err && (err as Error).message) || String(err) }));
                throw err;
            }
            await new Promise(res => setTimeout(res, backoff));
            backoff *= 2;
        }
    }
}

async function closeOffscreenDocument(): Promise<void> {
    if (!offscreenDocumentCreated) return
    try {
        await chrome.offscreen.closeDocument()
        if (chrome.runtime.lastError) {
            throw new Error((chrome.runtime.lastError && (chrome.runtime.lastError as Error).message) || 'Unknown chrome.runtime.lastError')
        }
        offscreenDocumentCreated = false
        console.log('[ServiceWorker] Offscreen document closed')
    } catch (err) {
        console.error('[ServiceWorker] Failed to close offscreen document:', err, chrome.runtime.lastError)
    }
}

// ============================================================================
// Message Broadcasting
// ============================================================================

// Broadcast to UI with ack/retry and error surfacing
// Note: If no UI contexts are open (popup/sidepanel closed), this is expected and not an error
async function broadcastToUIWithAck<T = any>(message: ExtensionMessage<T>): Promise<void> {
    let retries = 0;
    let acked = false;

    while (retries <= MESSAGE_MAX_RETRIES && !acked) {
        try {
            await new Promise<void>((resolve, reject) => {
                chrome.runtime.sendMessage(message, (response) => {
                    const lastError = chrome.runtime.lastError;
                    if (lastError) {
                        // "Could not establish connection" means no receiver exists
                        // This is EXPECTED when popup/sidepanel are closed - not an error
                        const errorMsg = lastError.message || '';
                        if (errorMsg.includes('Could not establish connection') ||
                            errorMsg.includes('Receiving end does not exist') ||
                            errorMsg.includes('message port closed')) {
                            // No UI open - this is fine, resolve without ack
                            resolve();
                            return;
                        }
                        reject(lastError);
                        return;
                    }
                    if (response && response.ack) {
                        acked = true;
                    }
                    resolve();
                });
            });
            // If we resolved (either acked or no receiver), we're done
            break;
        } catch (err) {
            retries++;
            if (retries > MESSAGE_MAX_RETRIES) {
                // Only log as warning, don't try to send another message (could cause infinite loop)
                console.warn('[ServiceWorker] Message delivery failed after retries:', err);
                break;
            }
            // Exponential backoff
            await new Promise(res => setTimeout(res, MESSAGE_ACK_TIMEOUT * Math.pow(2, retries)));
        }
    }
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

    // Persist session and offscreen doc state to storage
    await persistSessionState()

    // Set up listener for OFFSCREEN_READY BEFORE creating the document
    // This prevents a race condition where the offscreen sends READY before we're listening
    let offscreenReadyResolver: (ready: boolean) => void;
    const offscreenReadyPromise = new Promise<boolean>((resolve) => {
        offscreenReadyResolver = resolve;
    });

    const readyHandler = (msg: { type: string; source?: string }) => {
        if (msg.type === 'OFFSCREEN_READY' && msg.source === 'offscreen') {
            chrome.runtime.onMessage.removeListener(readyHandler);
            offscreenReadyResolver(true);
        }
    };
    chrome.runtime.onMessage.addListener(readyHandler);

    // Set timeout for ready signal
    const readyTimeout = setTimeout(() => {
        chrome.runtime.onMessage.removeListener(readyHandler);
        offscreenReadyResolver(false);
    }, 5000);

    // Now create offscreen document for workers
    await createOffscreenDocument()

    // Notify UI that session has started
    const startedMessage: ExtensionMessage = createMessage('SESSION_STARTED', { sessionId, audioSource, model, language })
    await broadcastToUIWithAck(startedMessage)

    // Note: Side panel is now opened by the Popup before sending the start message
    // to ensure it happens within a user gesture.

    // Start keep-alive mechanism
    await startKeepAlive()

    // Wait for offscreen document to be ready
    const offscreenReady = await offscreenReadyPromise;
    clearTimeout(readyTimeout);

    if (!offscreenReady) {
        const errMsg = 'Offscreen document did not signal ready within timeout';
        console.error('[ServiceWorker]', errMsg);
        await handleError(errMsg, true);
        return;
    }

    // Now safe to send start command to offscreen document
    try {
        chrome.runtime.sendMessage({
            type: 'OFFSCREEN_START',
            target: 'offscreen',
            payload: { model, language },
        })
        if (chrome.runtime.lastError) {
            throw new Error((chrome.runtime.lastError && (chrome.runtime.lastError as Error).message) || 'Unknown chrome.runtime.lastError')
        }
    } catch (err) {
        console.error('[ServiceWorker] Failed to send OFFSCREEN_START:', err, chrome.runtime.lastError)
    }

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
    await persistSessionState()

    // Send stop command to offscreen document
    try {
        chrome.runtime.sendMessage({
            type: 'OFFSCREEN_STOP',
            target: 'offscreen',
        })
        if (chrome.runtime.lastError) {
            throw new Error((chrome.runtime.lastError && (chrome.runtime.lastError as Error).message) || 'Unknown chrome.runtime.lastError')
        }
    } catch (err) {
        console.error('[ServiceWorker] Failed to send OFFSCREEN_STOP:', err, chrome.runtime.lastError)
    }

    // Close offscreen document
    await closeOffscreenDocument()

    // Notify UI
    const endedMessage: ExtensionMessage = createMessage('SESSION_ENDED', { stats })
    await broadcastToUIWithAck(endedMessage)

    // Stop keep-alive mechanism (Fix C1)
    stopKeepAlive()

    console.log('[ServiceWorker] Session stopped:', stats)
}

async function updateStatus(status: SessionStatus): Promise<void> {
    if (!currentSession) return

    currentSession.status = status
    persistSessionState()

    const statusMessage: ExtensionMessage = createMessage('SESSION_STATUS_UPDATE', { status })
    await broadcastToUIWithAck(statusMessage)
}

async function appendChunk(chunk: TranscriptChunk): Promise<void> {
    if (!currentSession) return

    currentSession.chunks.push(chunk)
    persistSessionState()

    const updateMessage: ExtensionMessage = createMessage('TRANSCRIPT_UPDATE', { chunk })
    await broadcastToUIWithAck(updateMessage)
}

async function handleError(error: string, recoverable: boolean = false): Promise<void> {
    if (currentSession) {
        currentSession.status = 'error'
        persistSessionState()
    }

    const errorMessage: ExtensionMessage = createMessage('SESSION_ERROR', { error, recoverable })
    await broadcastToUIWithAck(errorMessage)

    console.error('[ServiceWorker] Session error:', error)
}

function getSessionState(): ExtensionMessage {
    return createMessage('SESSION_STATE', {
        sessionId: currentSession?.sessionId ?? null,
        status: currentSession?.status ?? 'idle',
        audioSource: currentSession?.audioSource ?? null,
        model: currentSession?.model ?? null,
        language: currentSession?.language ?? null,
        chunks: currentSession?.chunks ?? [],
        startTime: currentSession?.startTime ?? null,
    });
}

// ============================================================================
// Message Handlers
// ============================================================================

chrome.runtime.onMessage.addListener((message: ExtensionMessage, sender, sendResponse) => {
    // Version check
    if (message.version && message.version !== EXTENSION_VERSION) {
        // Context invalidation: version mismatch
        sendResponse(createMessage('CONTEXT_INVALIDATE', { expected: EXTENSION_VERSION, got: message.version }))
        return true
    }

    // Ack handling
    if (isAck(message)) {
        // TODO: handle ack bookkeeping if needed
        return true
    }

    // Offscreen source marker
    if ((message as any).source === 'offscreen') {
        handleOffscreenMessage(message)
        sendResponse(createAck(message))
        return true
    }

    // UI messages (popup, sidepanel)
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
                if (message.payload) {
                    await startSession(
                        message.payload.audioSource,
                        message.payload.model,
                        message.payload.language
                    );
                    sendResponse(createAck(message));
                } else {
                    sendResponse(createMessage('ERROR', { error: 'Missing payload for START_SESSION' }));
                }
                break

            case 'STOP_SESSION':
                await stopSession()
                sendResponse(createAck(message))
                break

            case 'PAUSE_SESSION':
                updateStatus('paused')
                sendResponse(createAck(message))
                break

            case 'RESUME_SESSION':
                updateStatus('listening')
                sendResponse(createAck(message))
                break

            case 'GET_SESSION_STATE':
                sendResponse(getSessionState())
                break

            default:
                console.warn('[ServiceWorker] Unknown message type:', (message as ExtensionMessage).type)
                sendResponse(createMessage('ERROR', { error: 'Unknown message type' }))
        }
    } catch (error) {
        console.error('[ServiceWorker] Error handling message:', error)
        sendResponse(createMessage('ERROR', { error: String(error) }))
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
            broadcastToUIWithAck(createMessage('SESSION_STATUS_UPDATE', { status: 'initializing' }))
            break

        case 'OFFSCREEN_MODEL_READY':
            updateStatus('listening')
            break
    }
}

// ============================================================================
// Lifecycle Events
// ============================================================================

chrome.runtime.onInstalled.addListener((details) => {
    console.log('[ServiceWorker] Extension installed or updated')
    // Set default side panel behavior
    try {
        chrome.sidePanel.setOptions({
            enabled: true,
        })
        if (chrome.runtime.lastError) {
            throw new Error(chrome.runtime.lastError.message)
        }
    } catch (err) {
        console.error('[ServiceWorker] Failed to set side panel options:', err, chrome.runtime.lastError)
    }
    // On update, broadcast CONTEXT_INVALIDATE to all contexts
    if (details.reason === 'update') {
        const invalidateMsg = createMessage('CONTEXT_INVALIDATE', { version: EXTENSION_VERSION });
        broadcastToUIWithAck(invalidateMsg);
    }
})

chrome.runtime.onStartup.addListener(async () => {
    console.log('[ServiceWorker] Extension startup')

    // Restore session state from storage
    await restoreSessionState()
    if (currentSession && currentSession.status !== 'completed' && currentSession.status !== 'idle') {
        currentSession.status = 'error'
        await persistSessionState()
    }
})

// Handle extension icon click to open popup
chrome.action.onClicked.addListener(async (tab) => {
    // Default behavior is to show popup, but we can also open side panel
    if (currentSession && currentSession.status !== 'completed' && currentSession.status !== 'idle') {
        // Session in progress, open side panel
        if (tab.windowId !== undefined) {
            try {
                await chrome.sidePanel.open({ windowId: tab.windowId })
                if (chrome.runtime.lastError) {
                    throw new Error(chrome.runtime.lastError.message)
                }
            } catch (err) {
                console.error('[ServiceWorker] Failed to open side panel:', err, chrome.runtime.lastError)
            }
        }
    }
})
