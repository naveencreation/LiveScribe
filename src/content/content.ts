/**
 * LiveScribe - Content Script
 * 
 * Phase-2 scaffold for floating captions.
 * Currently feature-flagged and non-functional.
 * 
 * This script will be injected into web pages to show
 * floating caption overlays when enabled in Phase-2.
 */


// Runtime feature flag check
function checkAndInitFloatingCaptions() {
    chrome.storage.local.get('featureFlags', (result) => {
        if (chrome.runtime.lastError) {
            console.warn('[LiveScribe] Could not read feature flags:', chrome.runtime.lastError)
            return
        }
        const flags = result.featureFlags || {};
        if (!flags.floatingCaptions) {
            console.log('[LiveScribe] Floating captions disabled (Phase-2 feature)')
        } else {
            initFloatingCaptions();
        }
    });
}

checkAndInitFloatingCaptions();

// Listen for feature flag updates at runtime
chrome.storage.onChanged.addListener((changes, area) => {
    if (area === 'local' && changes.featureFlags) {
        checkAndInitFloatingCaptions();
    }
});

function initFloatingCaptions() {
    // Phase-2 implementation
    // Will create shadow DOM and inject FloatingCaptionRoot
    console.log('[LiveScribe] Initializing floating captions')
}

// Listen for messages from service worker
chrome.runtime.onMessage.addListener((message, _sender, _sendResponse) => {
    try {
        // Version handshake: reload if version mismatch or context invalidation
        if (message.type === 'CONTEXT_INVALIDATE') {
            if (message.payload && message.payload.version) {
                if (typeof chrome !== 'undefined' && chrome.runtime && chrome.runtime.reload) {
                    console.warn('[LiveScribe] Extension context invalidated, reloading content script.');
                    chrome.runtime.reload();
                } else {
                    window.location.reload();
                }
            }
            return true;
        }
        // Phase-2: Handle caption updates
        if (message.type === 'CAPTION_UPDATE') {
            chrome.storage.local.get('featureFlags', (result) => {
                if (chrome.runtime.lastError) {
                    console.warn('[LiveScribe] Could not read feature flags:', chrome.runtime.lastError)
                    return;
                }
                const flags = result.featureFlags || {};
                if (flags.floatingCaptions) {
                    // Update floating caption text
                }
            });
        }
    } catch (err) {
        console.error('[LiveScribe] Content script message error:', err);
    }
    return true;
});
