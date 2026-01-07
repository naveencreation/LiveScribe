/**
 * ChunkProcessingIndicator - Shows current processing state
 * Maps to UX.md: TranscriptViewport > ChunkProcessingIndicator
 * 
 * UX Rules from UX.md §4:
 * - Show "processing…" for active chunk
 * - No spinner (spinners feel broken)
 * - "processing…" fades in
 */

import React from 'react'
import type { SessionStatus } from '../../shared/types'
import { UI_CONFIG } from '../../shared/constants'

interface ChunkProcessingIndicatorProps {
    status: SessionStatus
}

export function ChunkProcessingIndicator({ status }: ChunkProcessingIndicatorProps) {
    const isProcessing = status === 'processing'
    const isListening = status === 'listening'

    return (
        <div className="flex items-start gap-3 animate-pulse">
            <span className="text-xs font-mono text-muted-foreground/50 bg-muted/50 px-2 py-0.5 rounded shrink-0 mt-0.5">
                --:--
            </span>
            <p className="text-sm text-muted-foreground italic">
                {isProcessing ? UI_CONFIG.PROCESSING_TEXT : UI_CONFIG.LISTENING_TEXT}
            </p>
        </div>
    )
}
