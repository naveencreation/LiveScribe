/**
 * SummaryScreen - Session complete with export options
 * Maps to UX.md Screen 4: Session Complete / Export
 */

import React from 'react'
import { useSessionStore, selectSessionDuration, selectTranscriptText } from '../../shared/store'
import { SessionStats } from './SessionStats'
import { ExportOptions } from './ExportOptions'
import { PostSessionActions } from './PostSessionActions'

export function SummaryScreen() {
    return (
        <div className="h-screen flex flex-col bg-background">
            {/* Header */}
            <header className="border-b border-border px-4 py-3">
                <div className="flex items-center gap-2">
                    <span className="text-lg text-green-500 font-bold">OK</span>
                    <h1 className="text-lg font-semibold">Transcription Complete</h1>
                </div>
            </header>

            <div className="flex-1 overflow-y-auto p-4 space-y-6">
                <SessionStats />
                <ExportOptions />
                <PostSessionActions />
            </div>
        </div>
    )
}
