/**
 * SessionControls - Pause/Stop/Copy controls
 * Maps to UX.md: SidePanelRoot > SessionControls
 */

import React, { useState } from 'react'
import { Pause, Play, Square, Copy, Check } from 'lucide-react'
import { useSessionStore, selectTranscriptText } from '../../shared/store'

export function SessionControls() {
    const { status } = useSessionStore()
    const transcriptText = useSessionStore(selectTranscriptText)
    const [copied, setCopied] = useState(false)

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
            setCopied(true)
            setTimeout(() => setCopied(false), 2000)
        } catch (err) {
            console.error('Failed to copy:', err)
        }
    }

    const isPaused = status === 'paused'

    return (
        <div className="border-t border-border px-4 py-4 bg-card/50">
            <div className="flex items-center gap-3">
                {/* Pause/Resume button */}
                <button
                    onClick={isPaused ? handleResume : handlePause}
                    className="flex-1 py-3 px-4 rounded-xl bg-secondary text-secondary-foreground text-sm font-medium hover:bg-secondary/80 transition-all flex items-center justify-center gap-2"
                >
                    {isPaused ? (
                        <>
                            <Play className="w-4 h-4" />
                            Resume
                        </>
                    ) : (
                        <>
                            <Pause className="w-4 h-4" />
                            Pause
                        </>
                    )}
                </button>

                {/* Stop button */}
                <button
                    onClick={handleStop}
                    className="flex-1 py-3 px-4 rounded-xl bg-red-500/20 text-red-400 border border-red-500/30 text-sm font-medium hover:bg-red-500/30 transition-all flex items-center justify-center gap-2"
                >
                    <Square className="w-4 h-4" />
                    Stop
                </button>

                {/* Copy button */}
                <button
                    onClick={handleCopy}
                    disabled={!transcriptText}
                    className="py-3 px-4 rounded-xl bg-muted text-muted-foreground text-sm font-medium hover:bg-muted/80 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                    {copied ? (
                        <>
                            <Check className="w-4 h-4 text-green-400" />
                            <span className="text-green-400">Copied</span>
                        </>
                    ) : (
                        <>
                            <Copy className="w-4 h-4" />
                            Copy
                        </>
                    )}
                </button>
            </div>
        </div>
    )
}
