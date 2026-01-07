/**
 * PopupHeader - Extension branding and title
 * Maps to UX.md: PopupRoot > PopupHeader
 */

import React from 'react'

export function PopupHeader() {
    return (
        <header className="border-b border-border px-4 py-3">
            <div className="flex items-center gap-2">
                <span className="text-xl font-bold text-primary">LS</span>
                <div>
                    <h1 className="text-lg font-semibold tracking-tight">LiveScribe</h1>
                    <p className="text-xs text-muted-foreground">
                        Live transcription, right in your browser
                    </p>
                </div>
            </div>
        </header>
    )
}
