/**
 * PrivacyNotice - Static reassurance about local processing
 * Maps to UX.md: PopupRoot > PrivacyNotice
 */

import React from 'react'
import { Shield } from 'lucide-react'

export function PrivacyNotice() {
    return (
        <div className="flex items-center justify-center gap-2 py-3 text-xs text-muted-foreground">
            <Shield className="w-3.5 h-3.5 text-green-500" />
            <span>Privacy Protected. Audio is processed locally.</span>
        </div>
    )
}
