/**
 * SessionStats - Duration and word count display
 * Maps to UX.md Screen 4: SessionStats
 */

import React from 'react'
import { useSessionStore, selectSessionDuration } from '../../shared/store'
import { formatTime } from '../../shared/utils'

export function SessionStats() {
    const { chunks, wordCount, startTime } = useSessionStore()

    const duration = startTime ? Math.floor((Date.now() - startTime) / 1000) : 0

    return (
        <div className="rounded-lg bg-muted p-4 space-y-2">
            <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Duration</span>
                <span className="text-sm font-medium">{formatTime(duration)}</span>
            </div>
            <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Words</span>
                <span className="text-sm font-medium">{wordCount.toLocaleString()}</span>
            </div>
            <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Segments</span>
                <span className="text-sm font-medium">{chunks.length}</span>
            </div>
        </div>
    )
}
