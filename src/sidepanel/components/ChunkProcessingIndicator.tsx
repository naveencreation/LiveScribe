/**
 * ChunkProcessingIndicator - Shows current processing state
 * Maps to UX.md: TranscriptViewport > ChunkProcessingIndicator
 */

import React from 'react'
import type { SessionStatus } from '../../shared/types'
import { UI_CONFIG } from '../../shared/constants'

interface ChunkProcessingIndicatorProps {
    status: SessionStatus
}

export function ChunkProcessingIndicator({ status }: ChunkProcessingIndicatorProps) {
    const isProcessing = status === 'processing'

    return (
        <div className="p-4 rounded-xl bg-purple-500/5 border border-purple-500/10">
            <div className="flex items-center gap-3">
                {/* Animated waveform */}
                <div className="flex items-center gap-1">
                    {[1, 2, 3, 4].map((i) => (
                        <div
                            key={i}
                            className="w-1 bg-purple-400 rounded-full animate-pulse"
                            style={{
                                height: `${8 + Math.random() * 8}px`,
                                animationDelay: `${i * 0.1}s`,
                            }}
                        />
                    ))}
                </div>

                <p className="text-sm text-purple-400 italic animate-pulse">
                    {isProcessing ? UI_CONFIG.PROCESSING_TEXT : UI_CONFIG.LISTENING_TEXT}
                </p>
            </div>
        </div>
    )
}
