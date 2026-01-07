const VAD_CONFIG = {
  /** Frame size in milliseconds for energy calculation */
  FRAME_SIZE_MS: 64,
  /** Sample rate in Hz */
  SAMPLE_RATE: 16e3,
  /** Number of samples per frame (SAMPLE_RATE * FRAME_SIZE_MS / 1000) */
  FRAME_SIZE_SAMPLES: 1024,
  // 16000 * 0.064 = 1024
  /** Silence threshold in milliseconds before chunk boundary */
  SILENCE_THRESHOLD_MS: 800,
  /** Number of silent frames before triggering chunk boundary */
  SILENCE_FRAMES: 13,
  // ~800ms / 64ms = 12.5, round up
  /** Energy threshold for speech detection (normalized 0-1) */
  ENERGY_THRESHOLD: 0.01,
  /** Smoothing factor for energy calculation (0-1, higher = more smoothing) */
  ENERGY_SMOOTHING: 0.95
};
const WHISPER_CONFIG = {
  /** Supported languages (ISO 639-1 codes) */
  SUPPORTED_LANGUAGES: [
    { code: "en", name: "English" },
    { code: "es", name: "Spanish" },
    { code: "fr", name: "French" },
    { code: "de", name: "German" },
    { code: "it", name: "Italian" },
    { code: "pt", name: "Portuguese" },
    { code: "nl", name: "Dutch" },
    { code: "ja", name: "Japanese" },
    { code: "zh", name: "Chinese" },
    { code: "ko", name: "Korean" }
  ]};
const UI_CONFIG = {
  /** Auto-scroll threshold (pixels from bottom) */
  AUTO_SCROLL_THRESHOLD: 50,
  /** Processing indicator text */
  PROCESSING_TEXT: "processing…",
  /** Listening indicator text */
  LISTENING_TEXT: "Listening…"
};

export { UI_CONFIG as U, VAD_CONFIG as V, WHISPER_CONFIG as W };
