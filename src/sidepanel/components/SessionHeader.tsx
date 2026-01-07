/**
 * SessionHeader - Recording status and configuration badges
 * Maps to UX.md: SidePanelRoot > SessionHeader
 */

import React from 'react'
import { Mic } from 'lucide-react'
import { useSessionStore, selectIsRecording, selectSessionDuration } from '../../shared/store'
import { MODEL_CONFIGS } from '../../shared/types'
import { formatTime } from '../../shared/utils'

export function SessionHeader() {
    const { status, audioSource, model } = useSessionStore()
    const isRecording = useSessionStore(selectIsRecording)
    const duration = useSessionStore(selectSessionDuration)

    const modelConfig = MODEL_CONFIGS[model]

    const audioSourceLabel = {
        mic: 'Microphone',
        tab: 'Tab Audio',
        screen: 'Screen',
    }[audioSource]

    return (
        <header className="border-b border-border px-4 py-4 bg-card/50">
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                    {/* Recording indicator */}
                    {isRecording && (
                        <span className="relative flex h-3 w-3">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500"></span>
                        </span>
                    )}

                    <div>
                        <p className="text-sm font-medium text-foreground">
                            {status === 'idle' && 'Ready'}
                            {status === 'initializing' && (
                                <span className="text-purple-400">Loading model...</span>
                            )}
                            {status === 'listening' && (
                                <>
                                    <span className="text-muted-foreground">Recording from: </span>
                                    <span className="text-foreground">{audioSourceLabel}</span>
                                </>
                            )}
                            {status === 'processing' && (
                                <span className="text-purple-400 animate-pulse">Processing speech...</span>
                            )}
                            {status === 'paused' && (
                                <span className="text-yellow-400">Paused</span>
                            )}
                            {status === 'completed' && (
                                <span className="text-green-400">Transcription complete</span>
                            )}
                            {status === 'error' && (
                                <span className="text-red-400">Error</span>
                            )}
                        </p>
                        <p className="text-xs text-muted-foreground mt-0.5">
                            {modelConfig.label} · Local Processing
                        </p>
                    </div>
                </div>

                {/* Duration timer */}
                {isRecording && (
                    <div className="text-2xl font-bold tabular-nums text-foreground">
                        {formatTime(duration)}
                    </div>
                )}
            </div>
        </header>
    )
}
