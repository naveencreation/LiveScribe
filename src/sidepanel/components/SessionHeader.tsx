/**
 * SessionHeader - Recording status and configuration badges
 * Maps to UX.md: SidePanelRoot > SessionHeader
 * 
 * UX Copy from UX.md §3:
 * - "Recording from: Microphone"
 * - "Whisper Tiny · Local Processing"
 */

import React from 'react'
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
        <header className="border-b border-border px-4 py-3">
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                    {/* Recording indicator */}
                    {isRecording && (
                        <span className="relative flex h-3 w-3">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500"></span>
                        </span>
                    )}

                    <div>
                        <p className="text-sm font-medium">
                            {status === 'idle' && 'Ready'}
                            {status === 'initializing' && 'Loading model...'}
                            {status === 'listening' && `Recording from: ${audioSourceLabel}`}
                            {status === 'processing' && 'Processing speech...'}
                            {status === 'completed' && 'Transcription complete'}
                            {status === 'error' && 'Error'}
                        </p>
                        <p className="text-xs text-muted-foreground">
                            {modelConfig.label} · Local Processing
                        </p>
                    </div>
                </div>

                {/* Duration timer */}
                {isRecording && (
                    <div className="text-sm font-mono text-muted-foreground">
                        {formatTime(duration)}
                    </div>
                )}
            </div>
        </header>
    )
}
