/**
 * TranscriptChunk - Single transcript segment with timestamp
 * Maps to UX.md: TranscriptViewport > TranscriptChunk
 */

import React from 'react'
import type { TranscriptChunk as TranscriptChunkType } from '../../shared/types'
import { formatTimestamp } from '../../shared/utils'

interface TranscriptChunkProps {
    chunk: TranscriptChunkType
}

export function TranscriptChunk({ chunk }: TranscriptChunkProps) {
    return (
        <div className="p-4 rounded-xl bg-card/50 border border-white/5 hover:bg-card/80 transition-colors">
            <div className="flex items-start gap-3">
                {/* Timestamp badge */}
                <span className="text-xs font-mono text-purple-400 bg-purple-500/10 px-2 py-1 rounded-lg shrink-0">
                    {formatTimestamp(chunk.timestamp)}
                </span>

                {/* Transcript text */}
                <p className="text-sm leading-relaxed flex-1 text-foreground">
                    {chunk.text}
                </p>
            </div>
        </div>
    )
}
