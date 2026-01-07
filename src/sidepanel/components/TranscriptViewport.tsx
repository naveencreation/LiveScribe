/**
 * TranscriptViewport - Scrollable transcript area with auto-scroll
 * Maps to UX.md: SidePanelRoot > TranscriptViewport
 * 
 * UX Behavior from UX.md Screen 2:
 * - Text appears only after chunk is final
 * - Show "processing…" for active chunk
 * - Auto-scroll unless user scrolls up
 */

import React, { useRef, useEffect, useCallback } from 'react'
import { useSessionStore } from '../../shared/store'
import { TranscriptChunk } from './TranscriptChunk'
import { ChunkProcessingIndicator } from './ChunkProcessingIndicator'
import { UI_CONFIG } from '../../shared/constants'

export function TranscriptViewport() {
    const { chunks, status, isAutoScrollEnabled, setAutoScroll } = useSessionStore()
    const viewportRef = useRef<HTMLDivElement>(null)
    const isUserScrolling = useRef(false)

    // Check if user has scrolled up
    const handleScroll = useCallback(() => {
        if (!viewportRef.current) return

        const { scrollTop, scrollHeight, clientHeight } = viewportRef.current
        const distanceFromBottom = scrollHeight - scrollTop - clientHeight

        // If user scrolled up more than threshold, disable auto-scroll
        if (distanceFromBottom > UI_CONFIG.AUTO_SCROLL_THRESHOLD) {
            if (isAutoScrollEnabled) {
                setAutoScroll(false)
            }
            isUserScrolling.current = true
        } else {
            // User scrolled back to bottom, re-enable auto-scroll
            if (!isAutoScrollEnabled) {
                setAutoScroll(true)
            }
            isUserScrolling.current = false
        }
    }, [isAutoScrollEnabled, setAutoScroll])

    // Auto-scroll when new chunks arrive
    useEffect(() => {
        if (!viewportRef.current || !isAutoScrollEnabled) return

        // Scroll to bottom
        viewportRef.current.scrollTop = viewportRef.current.scrollHeight
    }, [chunks, isAutoScrollEnabled])

    const showProcessing = status === 'processing' || status === 'listening'

    return (
        <div
            ref={viewportRef}
            onScroll={handleScroll}
            className="flex-1 overflow-y-auto px-4 py-4 space-y-4"
        >
            {chunks.length === 0 && status === 'listening' && (
                <div className="text-center py-8 text-muted-foreground">
                    <p className="text-sm">Listening for speech...</p>
                    <p className="text-xs mt-2">Start speaking and your transcript will appear here</p>
                </div>
            )}

            {chunks.map((chunk) => (
                <TranscriptChunk key={chunk.id} chunk={chunk} />
            ))}

            {showProcessing && <ChunkProcessingIndicator status={status} />}

            {/* Auto-scroll indicator */}
            {!isAutoScrollEnabled && chunks.length > 0 && (
                <button
                    onClick={() => {
                        setAutoScroll(true)
                        if (viewportRef.current) {
                            viewportRef.current.scrollTop = viewportRef.current.scrollHeight
                        }
                    }}
                    className="fixed bottom-20 right-4 px-3 py-1.5 rounded-full bg-primary text-primary-foreground text-xs font-medium shadow-lg hover:opacity-90 transition-opacity"
                >
                    ↓ Resume auto-scroll
                </button>
            )}
        </div>
    )
}
