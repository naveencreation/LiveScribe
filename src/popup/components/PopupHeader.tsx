/**
 * PopupHeader - Extension branding and title
 * Maps to UX.md: PopupRoot > PopupHeader
 */

import React from 'react'
import { Mic } from 'lucide-react'

export function PopupHeader() {
    return (
        <header className="px-4 pt-6 pb-4">
            <div className="flex items-center justify-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-600 to-purple-600 flex items-center justify-center shadow-lg shadow-purple-500/30">
                    <Mic className="w-5 h-5 text-white" />
                </div>
                <div>
                    <h1 className="text-xl font-bold tracking-tight text-foreground">LiveScribe</h1>
                </div>
            </div>
            <p className="text-center text-xs text-muted-foreground mt-2">
                Privacy-first live transcription
            </p>
        </header>
    )
}
