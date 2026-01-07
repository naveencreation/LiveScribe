/**
 * LiveScribe - Content Script
 * 
 * Phase-2 scaffold for floating captions.
 * Currently feature-flagged and non-functional.
 * 
 * This script will be injected into web pages to show
 * floating caption overlays when enabled in Phase-2.
 */

import { DEFAULT_FEATURE_FLAGS } from '../shared/types'

// Feature flag check - do not initialize if floating captions disabled
if (!DEFAULT_FEATURE_FLAGS.floatingCaptions) {
    console.log('[LiveScribe] Floating captions disabled (Phase-2 feature)')
} else {
    // Phase-2: Initialize floating caption UI
    initFloatingCaptions()
}

function initFloatingCaptions() {
    // Phase-2 implementation
    // Will create shadow DOM and inject FloatingCaptionRoot
    console.log('[LiveScribe] Initializing floating captions')
}

// Listen for messages from service worker
chrome.runtime.onMessage.addListener((message, _sender, _sendResponse) => {
    // Phase-2: Handle caption updates
    if (message.type === 'CAPTION_UPDATE' && DEFAULT_FEATURE_FLAGS.floatingCaptions) {
        // Update floating caption text
    }

    return true
})
