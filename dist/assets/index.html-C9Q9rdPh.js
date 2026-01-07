import './modulepreload-polyfill-DTsWB9Rp.js';
import { r as reactExports, g as getDefaultExportFromCjs, R as React$2, j as jsxRuntimeExports, M as MODEL_CONFIGS, c as client } from './globals-Dr-eedEv.js';
import { f as formatTime, a as formatTimestamp } from './utils-C-Zaocjt.js';
import { U as UI_CONFIG } from './constants-B89UHhsQ.js';

const __vite_import_meta_env__$1 = {};
const createStoreImpl = (createState) => {
  let state;
  const listeners = /* @__PURE__ */ new Set();
  const setState = (partial, replace) => {
    const nextState = typeof partial === "function" ? partial(state) : partial;
    if (!Object.is(nextState, state)) {
      const previousState = state;
      state = (replace != null ? replace : typeof nextState !== "object" || nextState === null) ? nextState : Object.assign({}, state, nextState);
      listeners.forEach((listener) => listener(state, previousState));
    }
  };
  const getState = () => state;
  const getInitialState = () => initialState;
  const subscribe = (listener) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
  };
  const destroy = () => {
    if ((__vite_import_meta_env__$1 ? "production" : void 0) !== "production") {
      console.warn(
        "[DEPRECATED] The `destroy` method will be unsupported in a future version. Instead use unsubscribe function returned by subscribe. Everything will be garbage-collected if store is garbage-collected."
      );
    }
    listeners.clear();
  };
  const api = { setState, getState, getInitialState, subscribe, destroy };
  const initialState = state = createState(setState, getState, api);
  return api;
};
const createStore = (createState) => createState ? createStoreImpl(createState) : createStoreImpl;

var withSelector = {exports: {}};

var withSelector_production = {};

var shim$2 = {exports: {}};

var useSyncExternalStoreShim_production = {};

/**
 * @license React
 * use-sync-external-store-shim.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
var React$1 = reactExports;
function is$1(x, y) {
  return (x === y && (0 !== x || 1 / x === 1 / y)) || (x !== x && y !== y);
}
var objectIs$1 = "function" === typeof Object.is ? Object.is : is$1,
  useState = React$1.useState,
  useEffect$1 = React$1.useEffect,
  useLayoutEffect = React$1.useLayoutEffect,
  useDebugValue$2 = React$1.useDebugValue;
function useSyncExternalStore$2(subscribe, getSnapshot) {
  var value = getSnapshot(),
    _useState = useState({ inst: { value: value, getSnapshot: getSnapshot } }),
    inst = _useState[0].inst,
    forceUpdate = _useState[1];
  useLayoutEffect(
    function () {
      inst.value = value;
      inst.getSnapshot = getSnapshot;
      checkIfSnapshotChanged(inst) && forceUpdate({ inst: inst });
    },
    [subscribe, value, getSnapshot]
  );
  useEffect$1(
    function () {
      checkIfSnapshotChanged(inst) && forceUpdate({ inst: inst });
      return subscribe(function () {
        checkIfSnapshotChanged(inst) && forceUpdate({ inst: inst });
      });
    },
    [subscribe]
  );
  useDebugValue$2(value);
  return value;
}
function checkIfSnapshotChanged(inst) {
  var latestGetSnapshot = inst.getSnapshot;
  inst = inst.value;
  try {
    var nextValue = latestGetSnapshot();
    return !objectIs$1(inst, nextValue);
  } catch (error) {
    return true;
  }
}
function useSyncExternalStore$1(subscribe, getSnapshot) {
  return getSnapshot();
}
var shim$1 =
  "undefined" === typeof window ||
  "undefined" === typeof window.document ||
  "undefined" === typeof window.document.createElement
    ? useSyncExternalStore$1
    : useSyncExternalStore$2;
useSyncExternalStoreShim_production.useSyncExternalStore =
  void 0 !== React$1.useSyncExternalStore ? React$1.useSyncExternalStore : shim$1;

{
  shim$2.exports = useSyncExternalStoreShim_production;
}

var shimExports = shim$2.exports;

/**
 * @license React
 * use-sync-external-store-shim/with-selector.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
var React = reactExports,
  shim = shimExports;
function is(x, y) {
  return (x === y && (0 !== x || 1 / x === 1 / y)) || (x !== x && y !== y);
}
var objectIs = "function" === typeof Object.is ? Object.is : is,
  useSyncExternalStore = shim.useSyncExternalStore,
  useRef = React.useRef,
  useEffect = React.useEffect,
  useMemo = React.useMemo,
  useDebugValue$1 = React.useDebugValue;
withSelector_production.useSyncExternalStoreWithSelector = function (
  subscribe,
  getSnapshot,
  getServerSnapshot,
  selector,
  isEqual
) {
  var instRef = useRef(null);
  if (null === instRef.current) {
    var inst = { hasValue: false, value: null };
    instRef.current = inst;
  } else inst = instRef.current;
  instRef = useMemo(
    function () {
      function memoizedSelector(nextSnapshot) {
        if (!hasMemo) {
          hasMemo = true;
          memoizedSnapshot = nextSnapshot;
          nextSnapshot = selector(nextSnapshot);
          if (void 0 !== isEqual && inst.hasValue) {
            var currentSelection = inst.value;
            if (isEqual(currentSelection, nextSnapshot))
              return (memoizedSelection = currentSelection);
          }
          return (memoizedSelection = nextSnapshot);
        }
        currentSelection = memoizedSelection;
        if (objectIs(memoizedSnapshot, nextSnapshot)) return currentSelection;
        var nextSelection = selector(nextSnapshot);
        if (void 0 !== isEqual && isEqual(currentSelection, nextSelection))
          return (memoizedSnapshot = nextSnapshot), currentSelection;
        memoizedSnapshot = nextSnapshot;
        return (memoizedSelection = nextSelection);
      }
      var hasMemo = false,
        memoizedSnapshot,
        memoizedSelection,
        maybeGetServerSnapshot =
          void 0 === getServerSnapshot ? null : getServerSnapshot;
      return [
        function () {
          return memoizedSelector(getSnapshot());
        },
        null === maybeGetServerSnapshot
          ? void 0
          : function () {
              return memoizedSelector(maybeGetServerSnapshot());
            }
      ];
    },
    [getSnapshot, getServerSnapshot, selector, isEqual]
  );
  var value = useSyncExternalStore(subscribe, instRef[0], instRef[1]);
  useEffect(
    function () {
      inst.hasValue = true;
      inst.value = value;
    },
    [value]
  );
  useDebugValue$1(value);
  return value;
};

{
  withSelector.exports = withSelector_production;
}

var withSelectorExports = withSelector.exports;
const useSyncExternalStoreExports = /*@__PURE__*/getDefaultExportFromCjs(withSelectorExports);

const __vite_import_meta_env__ = {};
const { useDebugValue } = React$2;
const { useSyncExternalStoreWithSelector } = useSyncExternalStoreExports;
let didWarnAboutEqualityFn = false;
const identity = (arg) => arg;
function useStore(api, selector = identity, equalityFn) {
  if ((__vite_import_meta_env__ ? "production" : void 0) !== "production" && equalityFn && !didWarnAboutEqualityFn) {
    console.warn(
      "[DEPRECATED] Use `createWithEqualityFn` instead of `create` or use `useStoreWithEqualityFn` instead of `useStore`. They can be imported from 'zustand/traditional'. https://github.com/pmndrs/zustand/discussions/1937"
    );
    didWarnAboutEqualityFn = true;
  }
  const slice = useSyncExternalStoreWithSelector(
    api.subscribe,
    api.getState,
    api.getServerState || api.getInitialState,
    selector,
    equalityFn
  );
  useDebugValue(slice);
  return slice;
}
const createImpl = (createState) => {
  if ((__vite_import_meta_env__ ? "production" : void 0) !== "production" && typeof createState !== "function") {
    console.warn(
      "[DEPRECATED] Passing a vanilla store will be unsupported in a future version. Instead use `import { useStore } from 'zustand'`."
    );
  }
  const api = typeof createState === "function" ? createStore(createState) : createState;
  const useBoundStore = (selector, equalityFn) => useStore(api, selector, equalityFn);
  Object.assign(useBoundStore, api);
  return useBoundStore;
};
const create = (createState) => createState ? createImpl(createState) : createImpl;

const initialState = {
  sessionId: null,
  status: "idle",
  audioSource: "mic",
  model: "tiny",
  language: "en",
  chunks: [],
  startTime: null,
  wordCount: 0,
  error: null,
  isAutoScrollEnabled: true,
  modelLoadProgress: 0,
  modelLoadStatus: ""
};
const useSessionStore = create((set, get) => ({
  ...initialState,
  startSession: (config) => {
    set({
      sessionId: config.sessionId,
      status: "initializing",
      audioSource: config.audioSource,
      model: config.model,
      language: config.language,
      chunks: [],
      startTime: Date.now(),
      wordCount: 0,
      error: null
    });
  },
  setStatus: (status) => {
    set({ status });
  },
  endSession: (stats) => {
    set({
      status: "completed",
      wordCount: stats.wordCount
    });
  },
  resetSession: () => {
    set(initialState);
  },
  appendChunk: (chunk) => {
    const chunks = get().chunks;
    const wordCount = get().wordCount + countWords(chunk.text);
    set({
      chunks: [...chunks, chunk],
      wordCount
    });
  },
  clearTranscript: () => {
    set({
      chunks: [],
      wordCount: 0
    });
  },
  setError: (error) => {
    set({
      error,
      status: error ? "error" : get().status
    });
  },
  toggleAutoScroll: () => {
    set({ isAutoScrollEnabled: !get().isAutoScrollEnabled });
  },
  setAutoScroll: (enabled) => {
    set({ isAutoScrollEnabled: enabled });
  },
  setModelLoadProgress: (progress, status) => {
    set({
      modelLoadProgress: progress,
      modelLoadStatus: status
    });
  },
  syncState: (state) => {
    set(state);
  }
}));
function countWords(text) {
  return text.trim().split(/\s+/).filter(Boolean).length;
}
const selectIsRecording = (state) => state.status === "listening" || state.status === "processing";
const selectSessionDuration = (state) => {
  if (!state.startTime) return 0;
  return Math.floor((Date.now() - state.startTime) / 1e3);
};
const selectTranscriptText = (state) => state.chunks.map((c) => c.text).join(" ");

function SessionHeader() {
  const { status, audioSource, model } = useSessionStore();
  const isRecording = useSessionStore(selectIsRecording);
  const duration = useSessionStore(selectSessionDuration);
  const modelConfig = MODEL_CONFIGS[model];
  const audioSourceLabel = {
    mic: "Microphone",
    tab: "Tab Audio",
    screen: "Screen"
  }[audioSource];
  return /* @__PURE__ */ jsxRuntimeExports.jsx("header", { className: "border-b border-border px-4 py-3", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2", children: [
      isRecording && /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "relative flex h-3 w-3", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "relative inline-flex rounded-full h-3 w-3 bg-red-500" })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-sm font-medium", children: [
          status === "idle" && "Ready",
          status === "initializing" && "Loading model...",
          status === "listening" && `Recording from: ${audioSourceLabel}`,
          status === "processing" && "Processing speech...",
          status === "completed" && "Transcription complete",
          status === "error" && "Error"
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-xs text-muted-foreground", children: [
          modelConfig.label,
          " · Local Processing"
        ] })
      ] })
    ] }),
    isRecording && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-sm font-mono text-muted-foreground", children: formatTime(duration) })
  ] }) });
}

function TranscriptChunk({ chunk }) {
  return /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "group", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-start gap-3", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs font-mono text-muted-foreground bg-muted px-2 py-0.5 rounded shrink-0 mt-0.5", children: formatTimestamp(chunk.timestamp) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm leading-relaxed flex-1", children: chunk.text })
  ] }) });
}

function ChunkProcessingIndicator({ status }) {
  const isProcessing = status === "processing";
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-start gap-3 animate-pulse", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs font-mono text-muted-foreground/50 bg-muted/50 px-2 py-0.5 rounded shrink-0 mt-0.5", children: "--:--" }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm text-muted-foreground italic", children: isProcessing ? UI_CONFIG.PROCESSING_TEXT : UI_CONFIG.LISTENING_TEXT })
  ] });
}

function TranscriptViewport() {
  const { chunks, status, isAutoScrollEnabled, setAutoScroll } = useSessionStore();
  const viewportRef = reactExports.useRef(null);
  const isUserScrolling = reactExports.useRef(false);
  const handleScroll = reactExports.useCallback(() => {
    if (!viewportRef.current) return;
    const { scrollTop, scrollHeight, clientHeight } = viewportRef.current;
    const distanceFromBottom = scrollHeight - scrollTop - clientHeight;
    if (distanceFromBottom > UI_CONFIG.AUTO_SCROLL_THRESHOLD) {
      if (isAutoScrollEnabled) {
        setAutoScroll(false);
      }
      isUserScrolling.current = true;
    } else {
      if (!isAutoScrollEnabled) {
        setAutoScroll(true);
      }
      isUserScrolling.current = false;
    }
  }, [isAutoScrollEnabled, setAutoScroll]);
  reactExports.useEffect(() => {
    if (!viewportRef.current || !isAutoScrollEnabled) return;
    viewportRef.current.scrollTop = viewportRef.current.scrollHeight;
  }, [chunks, isAutoScrollEnabled]);
  const showProcessing = status === "processing" || status === "listening";
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(
    "div",
    {
      ref: viewportRef,
      onScroll: handleScroll,
      className: "flex-1 overflow-y-auto px-4 py-4 space-y-4",
      children: [
        chunks.length === 0 && status === "listening" && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "text-center py-8 text-muted-foreground", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm", children: "Listening for speech..." }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs mt-2", children: "Start speaking and your transcript will appear here" })
        ] }),
        chunks.map((chunk) => /* @__PURE__ */ jsxRuntimeExports.jsx(TranscriptChunk, { chunk }, chunk.id)),
        showProcessing && /* @__PURE__ */ jsxRuntimeExports.jsx(ChunkProcessingIndicator, { status }),
        !isAutoScrollEnabled && chunks.length > 0 && /* @__PURE__ */ jsxRuntimeExports.jsx(
          "button",
          {
            onClick: () => {
              setAutoScroll(true);
              if (viewportRef.current) {
                viewportRef.current.scrollTop = viewportRef.current.scrollHeight;
              }
            },
            className: "fixed bottom-20 right-4 px-3 py-1.5 rounded-full bg-primary text-primary-foreground text-xs font-medium shadow-lg hover:opacity-90 transition-opacity",
            children: "↓ Resume auto-scroll"
          }
        )
      ]
    }
  );
}

function SessionControls() {
  const { status } = useSessionStore();
  const transcriptText = useSessionStore(selectTranscriptText);
  const handlePause = async () => {
    await chrome.runtime.sendMessage({ type: "PAUSE_SESSION" });
  };
  const handleResume = async () => {
    await chrome.runtime.sendMessage({ type: "RESUME_SESSION" });
  };
  const handleStop = async () => {
    await chrome.runtime.sendMessage({ type: "STOP_SESSION" });
  };
  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(transcriptText);
    } catch (err) {
      console.error("Failed to copy:", err);
    }
  };
  const isPaused = status === "idle";
  return /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "border-t border-border px-4 py-3", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between gap-2", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      "button",
      {
        onClick: isPaused ? handleResume : handlePause,
        className: "flex-1 py-2 px-4 rounded-lg bg-secondary text-secondary-foreground text-sm font-medium hover:bg-secondary/80 transition-colors",
        children: isPaused ? "▶ Resume" : "⏸ Pause"
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      "button",
      {
        onClick: handleStop,
        className: "flex-1 py-2 px-4 rounded-lg bg-destructive text-destructive-foreground text-sm font-medium hover:opacity-90 transition-opacity",
        children: "⏹ Stop"
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      "button",
      {
        onClick: handleCopy,
        disabled: !transcriptText,
        className: "py-2 px-4 rounded-lg bg-muted text-muted-foreground text-sm font-medium hover:bg-muted/80 transition-colors disabled:opacity-50 disabled:cursor-not-allowed",
        children: "Copy"
      }
    )
  ] }) });
}

function SessionStats() {
  const { chunks, wordCount, startTime } = useSessionStore();
  const duration = startTime ? Math.floor((Date.now() - startTime) / 1e3) : 0;
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "rounded-lg bg-muted p-4 space-y-2", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex justify-between items-center", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-sm text-muted-foreground", children: "Duration" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-sm font-medium", children: formatTime(duration) })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex justify-between items-center", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-sm text-muted-foreground", children: "Words" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-sm font-medium", children: wordCount.toLocaleString() })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex justify-between items-center", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-sm text-muted-foreground", children: "Segments" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-sm font-medium", children: chunks.length })
    ] })
  ] });
}

function ExportOptions() {
  const { chunks } = useSessionStore();
  const generateTXT = () => {
    return chunks.map(
      (chunk) => `[${formatTimestamp(chunk.timestamp)}] ${chunk.text}`
    ).join("\n\n");
  };
  const generateSRT = () => {
    return chunks.map((chunk, index) => {
      const startTime = formatSRTTimestamp(chunk.timestamp);
      const endTime = formatSRTTimestamp(
        chunks[index + 1]?.timestamp ?? chunk.timestamp + 5
      );
      return `${index + 1}
${startTime} --> ${endTime}
${chunk.text}
`;
    }).join("\n");
  };
  const generateVTT = () => {
    const header = "WEBVTT\n\n";
    const cues = chunks.map((chunk, index) => {
      const startTime = formatVTTTimestamp(chunk.timestamp);
      const endTime = formatVTTTimestamp(
        chunks[index + 1]?.timestamp ?? chunk.timestamp + 5
      );
      return `${startTime} --> ${endTime}
${chunk.text}
`;
    }).join("\n");
    return header + cues;
  };
  const handleExport = (format) => {
    let content;
    let mimeType;
    let extension;
    switch (format) {
      case "txt":
        content = generateTXT();
        mimeType = "text/plain";
        extension = "txt";
        break;
      case "srt":
        content = generateSRT();
        mimeType = "text/plain";
        extension = "srt";
        break;
      case "vtt":
        content = generateVTT();
        mimeType = "text/vtt";
        extension = "vtt";
        break;
    }
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const timestamp = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
    const a = document.createElement("a");
    a.href = url;
    a.download = `transcript-${timestamp}.${extension}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-3", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "text-sm font-medium", children: "Export As" }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex gap-2", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        "button",
        {
          onClick: () => handleExport("txt"),
          disabled: chunks.length === 0,
          className: "flex-1 py-2 px-4 rounded-lg border border-input bg-background text-sm font-medium hover:bg-muted transition-colors disabled:opacity-50",
          children: "TXT"
        }
      ),
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        "button",
        {
          onClick: () => handleExport("srt"),
          disabled: chunks.length === 0,
          className: "flex-1 py-2 px-4 rounded-lg border border-input bg-background text-sm font-medium hover:bg-muted transition-colors disabled:opacity-50",
          children: "SRT"
        }
      ),
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        "button",
        {
          onClick: () => handleExport("vtt"),
          disabled: chunks.length === 0,
          className: "flex-1 py-2 px-4 rounded-lg border border-input bg-background text-sm font-medium hover:bg-muted transition-colors disabled:opacity-50",
          children: "VTT"
        }
      )
    ] })
  ] });
}
function formatSRTTimestamp(seconds) {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor(seconds % 3600 / 60);
  const s = Math.floor(seconds % 60);
  const ms = Math.floor(seconds % 1 * 1e3);
  return `${pad(h)}:${pad(m)}:${pad(s)},${pad(ms, 3)}`;
}
function formatVTTTimestamp(seconds) {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor(seconds % 3600 / 60);
  const s = Math.floor(seconds % 60);
  const ms = Math.floor(seconds % 1 * 1e3);
  return `${pad(h)}:${pad(m)}:${pad(s)}.${pad(ms, 3)}`;
}
function pad(num, size = 2) {
  let s = num.toString();
  while (s.length < size) s = "0" + s;
  return s;
}

function PostSessionActions() {
  const [copied, setCopied] = reactExports.useState(false);
  const { resetSession, clearTranscript } = useSessionStore();
  const transcriptText = useSessionStore(selectTranscriptText);
  const handleCopyAll = async () => {
    try {
      await navigator.clipboard.writeText(transcriptText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2e3);
    } catch (err) {
      console.error("Failed to copy:", err);
    }
  };
  const handleClear = () => {
    if (confirm("Clear the transcript? This cannot be undone.")) {
      clearTranscript();
      resetSession();
    }
  };
  const handleNewSession = () => {
    resetSession();
  };
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-3", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      "button",
      {
        onClick: handleCopyAll,
        disabled: !transcriptText,
        className: "w-full py-2 px-4 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:opacity-90 transition-opacity disabled:opacity-50",
        children: copied ? "Copied!" : "Copy All"
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex gap-2", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        "button",
        {
          onClick: handleNewSession,
          className: "flex-1 py-2 px-4 rounded-lg bg-secondary text-secondary-foreground text-sm font-medium hover:bg-secondary/80 transition-colors",
          children: "New Session"
        }
      ),
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        "button",
        {
          onClick: handleClear,
          className: "flex-1 py-2 px-4 rounded-lg border border-destructive/30 text-destructive text-sm font-medium hover:bg-destructive/10 transition-colors",
          children: "Clear Transcript"
        }
      )
    ] })
  ] });
}

function SummaryScreen() {
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "h-screen flex flex-col bg-background", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("header", { className: "border-b border-border px-4 py-3", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-lg text-green-500 font-bold", children: "OK" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("h1", { className: "text-lg font-semibold", children: "Transcription Complete" })
    ] }) }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex-1 overflow-y-auto p-4 space-y-6", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(SessionStats, {}),
      /* @__PURE__ */ jsxRuntimeExports.jsx(ExportOptions, {}),
      /* @__PURE__ */ jsxRuntimeExports.jsx(PostSessionActions, {})
    ] })
  ] });
}

function SidePanel() {
  const {
    status,
    chunks,
    startSession,
    setStatus,
    appendChunk,
    endSession,
    setError,
    syncState
  } = useSessionStore();
  const isRecording = useSessionStore(selectIsRecording);
  reactExports.useEffect(() => {
    chrome.runtime.sendMessage({ type: "GET_SESSION_STATE" }, (response) => {
      if (response?.payload) {
        const { sessionId, status: status2, audioSource, model, language, chunks: chunks2, startTime } = response.payload;
        if (sessionId) {
          syncState({
            sessionId,
            status: status2,
            audioSource: audioSource || "mic",
            model: model || "tiny",
            language: language || "en",
            chunks: chunks2 || [],
            startTime
          });
        }
      }
    });
  }, [syncState]);
  reactExports.useEffect(() => {
    const handleMessage = (message) => {
      switch (message.type) {
        case "SESSION_STARTED": {
          const { sessionId, audioSource, model, language } = message.payload;
          startSession({ sessionId, audioSource, model, language });
          break;
        }
        case "SESSION_STATUS_UPDATE": {
          const { status: status2 } = message.payload;
          setStatus(status2);
          break;
        }
        case "TRANSCRIPT_UPDATE": {
          const { chunk } = message.payload;
          appendChunk(chunk);
          break;
        }
        case "SESSION_ENDED": {
          const { stats } = message.payload;
          endSession(stats);
          break;
        }
        case "SESSION_ERROR": {
          const { error } = message.payload;
          setError(error);
          break;
        }
      }
    };
    chrome.runtime.onMessage.addListener(handleMessage);
    return () => chrome.runtime.onMessage.removeListener(handleMessage);
  }, [startSession, setStatus, appendChunk, endSession, setError]);
  if (status === "completed" && chunks.length > 0) {
    return /* @__PURE__ */ jsxRuntimeExports.jsx(SummaryScreen, {});
  }
  if (status === "idle" && chunks.length === 0) {
    return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "h-screen flex flex-col bg-background", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(SessionHeader, {}),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex-1 flex items-center justify-center p-8", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "text-center", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-4xl mb-4 block", children: "MIC" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "text-lg font-semibold mb-2", children: "Ready to transcribe" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm text-muted-foreground", children: "Click the extension icon to start a new session" })
      ] }) })
    ] });
  }
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "h-screen flex flex-col bg-background", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx(SessionHeader, {}),
    /* @__PURE__ */ jsxRuntimeExports.jsx(TranscriptViewport, {}),
    isRecording && /* @__PURE__ */ jsxRuntimeExports.jsx(SessionControls, {})
  ] });
}

client.createRoot(document.getElementById("root")).render(
  /* @__PURE__ */ jsxRuntimeExports.jsx(React$2.StrictMode, { children: /* @__PURE__ */ jsxRuntimeExports.jsx(SidePanel, {}) })
);
