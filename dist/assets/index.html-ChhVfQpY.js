import './modulepreload-polyfill-DTsWB9Rp.js';
import { j as jsxRuntimeExports, M as MODEL_CONFIGS, r as reactExports, c as client, R as React } from './globals-Dr-eedEv.js';
import { W as WHISPER_CONFIG } from './constants-B89UHhsQ.js';

function PopupHeader() {
  return /* @__PURE__ */ jsxRuntimeExports.jsx("header", { className: "border-b border-border px-4 py-3", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xl font-bold text-primary", children: "LS" }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("h1", { className: "text-lg font-semibold tracking-tight", children: "LiveScribe" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-muted-foreground", children: "Live transcription, right in your browser" })
    ] })
  ] }) });
}

const audioSources = [
  { id: "mic", label: "Microphone", description: "Your voice" },
  { id: "tab", label: "Current Tab", description: "Tab audio", phaseTwo: true },
  { id: "screen", label: "Screen + Audio", description: "Screen share", phaseTwo: true }
];
function AudioSourceSelector({ value, onChange, disabled }) {
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-2", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "text-sm font-medium", children: "Audio Source" }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "space-y-1", children: audioSources.map((source) => {
      const isDisabled = disabled || source.phaseTwo && true;
      return /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "label",
        {
          className: `
                flex items-center gap-3 p-2 rounded-lg cursor-pointer transition-colors
                ${value === source.id ? "bg-primary/10 border border-primary/20" : "hover:bg-muted"}
                ${isDisabled ? "opacity-50 cursor-not-allowed" : ""}
              `,
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "input",
              {
                type: "radio",
                name: "audioSource",
                value: source.id,
                checked: value === source.id,
                onChange: () => onChange(source.id),
                disabled: isDisabled,
                className: "w-4 h-4 text-primary focus:ring-primary"
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex-1", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-sm font-medium", children: source.label }),
              source.phaseTwo && /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "ml-2 text-xs text-muted-foreground", children: "(Coming soon)" })
            ] })
          ]
        },
        source.id
      );
    }) })
  ] });
}

const models = ["tiny", "base"];
function ModelSelector({ value, onChange, disabled }) {
  const selectedModel = MODEL_CONFIGS[value];
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-2", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "text-sm font-medium", children: "Model" }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      "select",
      {
        value,
        onChange: (e) => onChange(e.target.value),
        disabled,
        className: "\r\n          w-full px-3 py-2 rounded-lg\r\n          bg-background border border-input\r\n          text-sm font-medium\r\n          focus:outline-none focus:ring-2 focus:ring-ring\r\n          disabled:opacity-50 disabled:cursor-not-allowed\r\n        ",
        children: models.map((model) => /* @__PURE__ */ jsxRuntimeExports.jsxs("option", { value: model, children: [
          MODEL_CONFIGS[model].label,
          " (",
          MODEL_CONFIGS[model].size,
          ")"
        ] }, model))
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-muted-foreground", children: selectedModel.description })
  ] });
}

function LanguageSelector({ value, onChange, disabled }) {
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-2", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "text-sm font-medium", children: "Language" }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      "select",
      {
        value,
        onChange: (e) => onChange(e.target.value),
        disabled,
        className: "\r\n          w-full px-3 py-2 rounded-lg\r\n          bg-background border border-input\r\n          text-sm\r\n          focus:outline-none focus:ring-2 focus:ring-ring\r\n          disabled:opacity-50 disabled:cursor-not-allowed\r\n        ",
        children: WHISPER_CONFIG.SUPPORTED_LANGUAGES.map((lang) => /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: lang.code, children: lang.name }, lang.code))
      }
    )
  ] });
}

function PrimaryCTA({ onClick, isLoading, disabled }) {
  return /* @__PURE__ */ jsxRuntimeExports.jsx(
    "button",
    {
      onClick,
      disabled,
      className: `
        w-full py-3 px-4 rounded-lg
        bg-primary text-primary-foreground
        font-semibold text-base
        transition-all duration-200
        hover:opacity-90
        focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2
        disabled:opacity-50 disabled:cursor-not-allowed
        ${isLoading ? "animate-pulse" : ""}
      `,
      children: isLoading ? "Starting..." : "Start Transcription"
    }
  );
}

function PrivacyNotice() {
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-start gap-2 p-3 rounded-lg bg-muted/50", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-bold text-sm text-primary", children: "LOCK" }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-xs text-muted-foreground leading-relaxed", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-medium", children: "Privacy-first." }),
      " ",
      "Audio stays on your device. Nothing is uploaded."
    ] })
  ] });
}

function Popup() {
  const [audioSource, setAudioSource] = reactExports.useState("mic");
  const [model, setModel] = reactExports.useState("tiny");
  const [language, setLanguage] = reactExports.useState("en");
  const [isLoading, setIsLoading] = reactExports.useState(false);
  const [error, setError] = reactExports.useState(null);
  const [currentStatus, setCurrentStatus] = reactExports.useState("idle");
  reactExports.useEffect(() => {
    chrome.runtime.sendMessage({ type: "GET_SESSION_STATE" }, (response) => {
      if (response && response.payload) {
        setCurrentStatus(response.payload.status);
        if (response.payload.audioSource) {
          setAudioSource(response.payload.audioSource);
        }
        if (response.payload.model) {
          setModel(response.payload.model);
        }
        if (response.payload.language) {
          setLanguage(response.payload.language);
        }
      }
    });
  }, []);
  reactExports.useEffect(() => {
    const handleMessage = (message) => {
      if (message.type === "SESSION_STATUS_UPDATE") {
        setCurrentStatus(message.payload.status);
      }
      if (message.type === "SESSION_ERROR") {
        setError(message.payload.error);
        setIsLoading(false);
      }
    };
    chrome.runtime.onMessage.addListener(handleMessage);
    return () => chrome.runtime.onMessage.removeListener(handleMessage);
  }, []);
  const handleStart = async () => {
    setError(null);
    setIsLoading(true);
    try {
      if (audioSource === "mic") {
        const permResult = await navigator.permissions.query({ name: "microphone" });
        if (permResult.state !== "granted") {
          await chrome.tabs.create({
            url: chrome.runtime.getURL("src/permission/permission.html"),
            active: true
          });
          setError("Please grant microphone permission in the new tab, then try again.");
          setIsLoading(false);
          return;
        }
      }
      const win = await chrome.windows.getCurrent();
      if (win.id) {
        await chrome.sidePanel.open({ windowId: win.id }).catch(console.warn);
      }
      const response = await chrome.runtime.sendMessage({
        type: "START_SESSION",
        payload: { audioSource, model, language }
      });
      if (!response.success) {
        setError(response.error || "Failed to start session");
        setIsLoading(false);
      }
    } catch (err) {
      setError(String(err));
      setIsLoading(false);
    }
  };
  const handleStop = async () => {
    try {
      await chrome.runtime.sendMessage({ type: "STOP_SESSION" });
      setCurrentStatus("idle");
    } catch (err) {
      setError(String(err));
    }
  };
  const isSessionActive = currentStatus !== "idle" && currentStatus !== "completed" && currentStatus !== "error";
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "w-80 bg-background text-foreground", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx(PopupHeader, {}),
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "p-4 space-y-4", children: isSessionActive ? (
      // Session in progress - show status and stop button
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-4", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "rounded-lg bg-muted p-4", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "relative flex h-3 w-3", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "relative inline-flex rounded-full h-3 w-3 bg-green-500" })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "font-medium", children: [
              currentStatus === "listening" && "Listening...",
              currentStatus === "processing" && "Processing speech...",
              currentStatus === "initializing" && "Loading model..."
            ] })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-sm text-muted-foreground mt-2", children: [
            "Recording from ",
            audioSource === "mic" ? "Microphone" : audioSource
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "button",
          {
            onClick: handleStop,
            className: "w-full py-3 px-4 rounded-lg bg-destructive text-destructive-foreground font-medium hover:opacity-90 transition-opacity",
            children: "Stop Transcription"
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "button",
          {
            onClick: async () => {
              const win = await chrome.windows.getCurrent();
              if (win.id) {
                chrome.sidePanel.open({ windowId: win.id });
              }
            },
            className: "w-full py-2 px-4 rounded-lg bg-secondary text-secondary-foreground font-medium hover:bg-secondary/80 transition-colors",
            children: "View Transcript"
          }
        )
      ] })
    ) : (
      // No session - show config and start
      /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          AudioSourceSelector,
          {
            value: audioSource,
            onChange: setAudioSource,
            disabled: isLoading
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          ModelSelector,
          {
            value: model,
            onChange: setModel,
            disabled: isLoading
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          LanguageSelector,
          {
            value: language,
            onChange: setLanguage,
            disabled: isLoading
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          PrimaryCTA,
          {
            onClick: handleStart,
            isLoading,
            disabled: isLoading
          }
        ),
        error && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "rounded-lg bg-destructive/10 border border-destructive/20 p-3", children: /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm text-destructive", children: error }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(PrivacyNotice, {})
      ] })
    ) })
  ] });
}

client.createRoot(document.getElementById("root")).render(
  /* @__PURE__ */ jsxRuntimeExports.jsx(React.StrictMode, { children: /* @__PURE__ */ jsxRuntimeExports.jsx(Popup, {}) })
);
