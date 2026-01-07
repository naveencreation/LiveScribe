/**
 * SessionControls - Pause/Stop/Copy controls
 * Maps to UX.md: SidePanelRoot > SessionControls
 */

import React from 'react'
import { useSessionStore, selectTranscriptText } from '../../shared/store'

export function SessionControls() {
    const { status } = useSessionStore()
    const transcriptText = useSessionStore(selectTranscriptText)

    const handlePause = async () => {
        await chrome.runtime.sendMessage({ type: 'PAUSE_SESSION' })
    }

    const handleResume = async () => {
        await chrome.runtime.sendMessage({ type: 'RESUME_SESSION' })
    }

    const handleStop = async () => {
        await chrome.runtime.sendMessage({ type: 'STOP_SESSION' })
    }

    const handleCopy = async () => {
        try {
            await navigator.clipboard.writeText(transcriptText)
            // Could show a toast here
        } catch (err) {
            console.error('Failed to copy:', err)
        }
    }

    const isPaused = status === 'idle'

    return (
        <div className="border-t border-border px-4 py-3">
            <div className="flex items-center justify-between gap-2">
                {/* Pause/Resume button */}
                <button
                    onClick={isPaused ? handleResume : handlePause}
                    className="flex-1 py-2 px-4 rounded-lg bg-secondary text-secondary-foreground text-sm font-medium hover:bg-secondary/80 transition-colors"
                >
                    {isPaused ? '▶ Resume' : '⏸ Pause'}
                </button>

                {/* Stop button */}
                <button
                    onClick={handleStop}
                    className="flex-1 py-2 px-4 rounded-lg bg-destructive text-destructive-foreground text-sm font-medium hover:opacity-90 transition-opacity"
                >
                    ⏹ Stop
                </button>

                {/* Copy button */}
                <button
                    onClick={handleCopy}
                    disabled={!transcriptText}
                    className="py-2 px-4 rounded-lg bg-muted text-muted-foreground text-sm font-medium hover:bg-muted/80 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    Copy
                </button>
            </div>
        </div>
    )
}
