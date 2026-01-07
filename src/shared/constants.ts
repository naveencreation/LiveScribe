/**
 * LiveScribe - Constants
 * 
 * Configuration values for VAD, chunking, and other system parameters.
 * These values are based on PRD §5.3 requirements.
 */

// ============================================================================
// VAD (Voice Activity Detection) Parameters
// ============================================================================

export const VAD_CONFIG = {
    /** Frame size in milliseconds for energy calculation */
    FRAME_SIZE_MS: 64,

    /** Sample rate in Hz */
    SAMPLE_RATE: 16000,

    /** Number of samples per frame (SAMPLE_RATE * FRAME_SIZE_MS / 1000) */
    FRAME_SIZE_SAMPLES: 1024, // 16000 * 0.064 = 1024

    /** Silence threshold in milliseconds before chunk boundary */
    SILENCE_THRESHOLD_MS: 800,

    /** Number of silent frames before triggering chunk boundary */
    SILENCE_FRAMES: 13, // ~800ms / 64ms = 12.5, round up

    /** Energy threshold for speech detection (normalized 0-1) */
    ENERGY_THRESHOLD: 0.01,

    /** Smoothing factor for energy calculation (0-1, higher = more smoothing) */
    ENERGY_SMOOTHING: 0.95,
}

// ============================================================================
// Chunking Parameters
// ============================================================================

export const CHUNK_CONFIG = {
    /** Maximum chunk duration in seconds */
    MAX_CHUNK_DURATION_S: 10,

    /** Maximum chunk duration in samples */
    MAX_CHUNK_SAMPLES: 10 * 16000, // 160000

    /** Overlap duration in milliseconds */
    OVERLAP_MS: 300,

    /** Overlap in samples */
    OVERLAP_SAMPLES: 4800, // 300ms at 16kHz

    /** Minimum chunk duration to process (avoid tiny chunks) */
    MIN_CHUNK_DURATION_S: 0.5,

    /** Minimum samples to process */
    MIN_CHUNK_SAMPLES: 8000, // 0.5s at 16kHz
}

// ============================================================================
// Whisper Configuration
// ============================================================================

export const WHISPER_CONFIG = {
    /** Default model to use */
    DEFAULT_MODEL: 'tiny' as const,

    /** Supported languages (ISO 639-1 codes) */
    SUPPORTED_LANGUAGES: [
        { code: 'en', name: 'English' },
        { code: 'es', name: 'Spanish' },
        { code: 'fr', name: 'French' },
        { code: 'de', name: 'German' },
        { code: 'it', name: 'Italian' },
        { code: 'pt', name: 'Portuguese' },
        { code: 'nl', name: 'Dutch' },
        { code: 'ja', name: 'Japanese' },
        { code: 'zh', name: 'Chinese' },
        { code: 'ko', name: 'Korean' },
    ],

    /** Default language */
    DEFAULT_LANGUAGE: 'en',

    /** Transformers.js cache location */
    CACHE_DIR: 'whisper-models',
}

// ============================================================================
// UI Constants
// ============================================================================

export const UI_CONFIG = {
    /** Popup dimensions */
    POPUP_WIDTH: 320,
    POPUP_HEIGHT: 400,

    /** Side panel dimensions */
    SIDEPANEL_MIN_WIDTH: 300,

    /** Auto-scroll threshold (pixels from bottom) */
    AUTO_SCROLL_THRESHOLD: 50,

    /** Processing indicator text */
    PROCESSING_TEXT: 'processing…',

    /** Listening indicator text */
    LISTENING_TEXT: 'Listening…',
}
