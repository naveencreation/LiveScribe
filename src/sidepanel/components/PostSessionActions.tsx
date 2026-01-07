/**
 * PostSessionActions - Copy all and clear transcript
 * Maps to UX.md Screen 4: PostSessionActions
 */

import React, { useState } from 'react'
import { useSessionStore, selectTranscriptText } from '../../shared/store'

export function PostSessionActions() {
    const [copied, setCopied] = useState(false)
    const { resetSession, clearTranscript } = useSessionStore()
    const transcriptText = useSessionStore(selectTranscriptText)

    const handleCopyAll = async () => {
        try {
            await navigator.clipboard.writeText(transcriptText)
            setCopied(true)
            setTimeout(() => setCopied(false), 2000)
        } catch (err) {
            console.error('Failed to copy:', err)
        }
    }

    const handleClear = () => {
        if (confirm('Clear the transcript? This cannot be undone.')) {
            clearTranscript()
            resetSession()
        }
    }

    const handleNewSession = () => {
        resetSession()
    }

    return (
        <div className="space-y-3">
            <button
                onClick={handleCopyAll}
                disabled={!transcriptText}
                className="w-full py-2 px-4 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:opacity-90 transition-opacity disabled:opacity-50"
            >
                {copied ? 'Copied!' : 'Copy All'}
            </button>

            <div className="flex gap-2">
                <button
                    onClick={handleNewSession}
                    className="flex-1 py-2 px-4 rounded-lg bg-secondary text-secondary-foreground text-sm font-medium hover:bg-secondary/80 transition-colors"
                >
                    New Session
                </button>
                <button
                    onClick={handleClear}
                    className="flex-1 py-2 px-4 rounded-lg border border-destructive/30 text-destructive text-sm font-medium hover:bg-destructive/10 transition-colors"
                >
                    Clear Transcript
                </button>
            </div>
        </div>
    )
}
