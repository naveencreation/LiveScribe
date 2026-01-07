/**
 * PrivacyNotice - Trust-building privacy reassurance
 * Maps to UX.md: PopupRoot > PrivacyNotice
 * 
 * UX Copy from UX.md §3:
 * "Audio stays on your device. Nothing is uploaded."
 */

import React from 'react'

export function PrivacyNotice() {
    return (
        <div className="flex items-start gap-2 p-3 rounded-lg bg-muted/50">
            <span className="font-bold text-sm text-primary">LOCK</span>
            <p className="text-xs text-muted-foreground leading-relaxed">
                <span className="font-medium">Privacy-first.</span>{' '}
                Audio stays on your device. Nothing is uploaded.
            </p>
        </div>
    )
}
