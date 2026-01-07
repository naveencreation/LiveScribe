/**
 * TranscriptChunk - Single transcript segment with timestamp
 * Maps to UX.md: TranscriptViewport > TranscriptChunk
 * 
 * UX Rules:
 * - Show timestamp
 * - Append-only (never edit or correct)
 */

import React from 'react'
import type { TranscriptChunk as TranscriptChunkType } from '../../shared/types'
import { formatTimestamp } from '../../shared/utils'

interface TranscriptChunkProps {
    chunk: TranscriptChunkType
}

export function TranscriptChunk({ chunk }: TranscriptChunkProps) {
    return (
        <div className="group">
            <div className="flex items-start gap-3">
                {/* Timestamp badge */}
                <span className="text-xs font-mono text-muted-foreground bg-muted px-2 py-0.5 rounded shrink-0 mt-0.5">
                    {formatTimestamp(chunk.timestamp)}
                </span>

                {/* Transcript text */}
                <p className="text-sm leading-relaxed flex-1">
                    {chunk.text}
                </p>
            </div>
        </div>
    )
}
