import { g as generateId } from './utils-C-Zaocjt.js';

let currentSession = null;
let offscreenDocumentCreated = false;
let keepAliveInterval = null;
function startKeepAlive() {
  if (keepAliveInterval) return;
  keepAliveInterval = setInterval(() => {
    if (currentSession && currentSession.status !== "completed" && currentSession.status !== "idle") {
      chrome.storage.session.get("keepAlive").then(() => {
        chrome.storage.session.set({ keepAlive: Date.now() });
      });
    } else {
      stopKeepAlive();
    }
  }, 25e3);
}
function stopKeepAlive() {
  if (keepAliveInterval) {
    clearInterval(keepAliveInterval);
    keepAliveInterval = null;
  }
}
chrome.storage.session.get("currentSession").then((result) => {
  if (result.currentSession) {
    currentSession = result.currentSession;
    console.log("[ServiceWorker] Restored session:", currentSession?.sessionId);
  }
});
const OFFSCREEN_DOCUMENT_PATH = "src/background/offscreen.html";
async function createOffscreenDocument() {
  if (offscreenDocumentCreated) return;
  const existingContexts = await chrome.runtime.getContexts({
    contextTypes: [chrome.runtime.ContextType.OFFSCREEN_DOCUMENT],
    documentUrls: [chrome.runtime.getURL(OFFSCREEN_DOCUMENT_PATH)]
  });
  if (existingContexts.length > 0) {
    offscreenDocumentCreated = true;
    return;
  }
  await chrome.offscreen.createDocument({
    url: OFFSCREEN_DOCUMENT_PATH,
    reasons: [chrome.offscreen.Reason.USER_MEDIA, chrome.offscreen.Reason.WORKERS],
    justification: "Audio capture and Whisper ML inference for live transcription"
  });
  offscreenDocumentCreated = true;
  console.log("[ServiceWorker] Offscreen document created");
}
async function closeOffscreenDocument() {
  if (!offscreenDocumentCreated) return;
  await chrome.offscreen.closeDocument();
  offscreenDocumentCreated = false;
  console.log("[ServiceWorker] Offscreen document closed");
}
function broadcastToUI(message) {
  chrome.runtime.sendMessage(message).catch(() => {
  });
}
async function startSession(audioSource, model, language) {
  if (currentSession && currentSession.status !== "completed" && currentSession.status !== "error") {
    throw new Error("Session already in progress");
  }
  const sessionId = generateId();
  currentSession = {
    sessionId,
    audioSource,
    model,
    language,
    status: "initializing",
    chunks: [],
    startTime: Date.now()
  };
  await chrome.storage.session.set({ currentSession });
  await createOffscreenDocument();
  const startedMessage = {
    type: "SESSION_STARTED",
    payload: { sessionId, audioSource, model, language }
  };
  broadcastToUI(startedMessage);
  startKeepAlive();
  await new Promise((resolve) => {
    const handler = (msg) => {
      if (msg.type === "OFFSCREEN_READY" && msg.source === "offscreen") {
        chrome.runtime.onMessage.removeListener(handler);
        resolve();
      }
    };
    chrome.runtime.onMessage.addListener(handler);
    setTimeout(() => {
      chrome.runtime.onMessage.removeListener(handler);
      resolve();
    }, 5e3);
  });
  chrome.runtime.sendMessage({
    type: "OFFSCREEN_START",
    target: "offscreen",
    payload: { model, language }
  });
  console.log("[ServiceWorker] Session started:", sessionId);
}
async function stopSession() {
  if (!currentSession) return;
  const stats = {
    duration: Math.floor((Date.now() - currentSession.startTime) / 1e3),
    wordCount: currentSession.chunks.reduce(
      (count, chunk) => count + chunk.text.trim().split(/\s+/).filter(Boolean).length,
      0
    ),
    chunkCount: currentSession.chunks.length
  };
  currentSession.status = "completed";
  await chrome.storage.session.set({ currentSession });
  chrome.runtime.sendMessage({
    type: "OFFSCREEN_STOP",
    target: "offscreen"
  }).catch(() => {
  });
  await closeOffscreenDocument();
  const endedMessage = {
    type: "SESSION_ENDED",
    payload: { stats }
  };
  broadcastToUI(endedMessage);
  stopKeepAlive();
  console.log("[ServiceWorker] Session stopped:", stats);
}
function updateStatus(status) {
  if (!currentSession) return;
  currentSession.status = status;
  chrome.storage.session.set({ currentSession });
  const statusMessage = {
    type: "SESSION_STATUS_UPDATE",
    payload: { status }
  };
  broadcastToUI(statusMessage);
}
function appendChunk(chunk) {
  if (!currentSession) return;
  currentSession.chunks.push(chunk);
  chrome.storage.session.set({ currentSession });
  const updateMessage = {
    type: "TRANSCRIPT_UPDATE",
    payload: { chunk }
  };
  broadcastToUI(updateMessage);
}
function handleError(error, recoverable = false) {
  if (currentSession) {
    currentSession.status = "error";
    chrome.storage.session.set({ currentSession });
  }
  const errorMessage = {
    type: "SESSION_ERROR",
    payload: { error, recoverable }
  };
  broadcastToUI(errorMessage);
  console.error("[ServiceWorker] Session error:", error);
}
function getSessionState() {
  return {
    type: "SESSION_STATE",
    payload: {
      sessionId: currentSession?.sessionId ?? null,
      status: currentSession?.status ?? "idle",
      audioSource: currentSession?.audioSource ?? null,
      model: currentSession?.model ?? null,
      language: currentSession?.language ?? null,
      chunks: currentSession?.chunks ?? [],
      startTime: currentSession?.startTime ?? null
    }
  };
}
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.source === "offscreen") {
    handleOffscreenMessage(message);
    return true;
  }
  if (!sender.tab) {
    handleUIMessage(message, sendResponse);
    return true;
  }
  return true;
});
async function handleUIMessage(message, sendResponse) {
  try {
    switch (message.type) {
      case "START_SESSION":
        await startSession(
          message.payload.audioSource,
          message.payload.model,
          message.payload.language
        );
        sendResponse({ success: true });
        break;
      case "STOP_SESSION":
        await stopSession();
        sendResponse({ success: true });
        break;
      case "PAUSE_SESSION":
        updateStatus("idle");
        sendResponse({ success: true });
        break;
      case "RESUME_SESSION":
        updateStatus("listening");
        sendResponse({ success: true });
        break;
      case "GET_SESSION_STATE":
        sendResponse(getSessionState());
        break;
      default:
        console.warn("[ServiceWorker] Unknown message type:", message.type);
        sendResponse({ success: false, error: "Unknown message type" });
    }
  } catch (error) {
    console.error("[ServiceWorker] Error handling message:", error);
    sendResponse({ success: false, error: String(error) });
  }
}
function handleOffscreenMessage(message) {
  switch (message.type) {
    case "OFFSCREEN_STATUS":
      updateStatus(message.payload.status);
      break;
    case "OFFSCREEN_TRANSCRIPT":
      const { text, timestamp } = message.payload;
      const chunk = {
        id: generateId(),
        text,
        timestamp,
        status: "final"
      };
      appendChunk(chunk);
      break;
    case "OFFSCREEN_ERROR":
      handleError(message.payload.error);
      break;
    case "OFFSCREEN_MODEL_LOADING":
      broadcastToUI({
        type: "SESSION_STATUS_UPDATE",
        payload: { status: "initializing" }
      });
      break;
    case "OFFSCREEN_MODEL_READY":
      updateStatus("listening");
      break;
  }
}
chrome.runtime.onInstalled.addListener(() => {
  console.log("[ServiceWorker] Extension installed");
  chrome.sidePanel.setOptions({
    enabled: true
  });
});
chrome.runtime.onStartup.addListener(async () => {
  console.log("[ServiceWorker] Extension startup");
  const result = await chrome.storage.session.get("currentSession");
  if (result.currentSession) {
    currentSession = result.currentSession;
    if (currentSession && currentSession.status !== "completed" && currentSession.status !== "idle") {
      currentSession.status = "error";
      await chrome.storage.session.set({ currentSession });
    }
  }
});
chrome.action.onClicked.addListener(async (tab) => {
  if (currentSession && currentSession.status !== "completed" && currentSession.status !== "idle") {
    if (tab.windowId !== void 0) {
      await chrome.sidePanel.open({ windowId: tab.windowId });
    }
  }
});
