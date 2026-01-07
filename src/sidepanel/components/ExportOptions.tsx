/**
 * ExportOptions - Export transcript as TXT, SRT, VTT
 * Maps to UX.md Screen 4: ExportOptions
 */

import React from 'react'
import { useSessionStore } from '../../shared/store'
import { formatTimestamp } from '../../shared/utils'

type ExportFormat = 'txt' | 'srt' | 'vtt'

export function ExportOptions() {
    const { chunks } = useSessionStore()

    const generateTXT = (): string => {
        return chunks.map((chunk) =>
            `[${formatTimestamp(chunk.timestamp)}] ${chunk.text}`
        ).join('\n\n')
    }

    const generateSRT = (): string => {
        return chunks.map((chunk, index) => {
            const startTime = formatSRTTimestamp(chunk.timestamp)
            const endTime = formatSRTTimestamp(
                chunks[index + 1]?.timestamp ?? chunk.timestamp + 5
            )

            return `${index + 1}\n${startTime} --> ${endTime}\n${chunk.text}\n`
        }).join('\n')
    }

    const generateVTT = (): string => {
        const header = 'WEBVTT\n\n'
        const cues = chunks.map((chunk, index) => {
            const startTime = formatVTTTimestamp(chunk.timestamp)
            const endTime = formatVTTTimestamp(
                chunks[index + 1]?.timestamp ?? chunk.timestamp + 5
            )

            return `${startTime} --> ${endTime}\n${chunk.text}\n`
        }).join('\n')

        return header + cues
    }

    const handleExport = (format: ExportFormat) => {
        let content: string
        let mimeType: string
        let extension: string

        switch (format) {
            case 'txt':
                content = generateTXT()
                mimeType = 'text/plain'
                extension = 'txt'
                break
            case 'srt':
                content = generateSRT()
                mimeType = 'text/plain'
                extension = 'srt'
                break
            case 'vtt':
                content = generateVTT()
                mimeType = 'text/vtt'
                extension = 'vtt'
                break
        }

        const blob = new Blob([content], { type: mimeType })
        const url = URL.createObjectURL(blob)
        const timestamp = new Date().toISOString().slice(0, 10)

        const a = document.createElement('a')
        a.href = url
        a.download = `transcript-${timestamp}.${extension}`
        document.body.appendChild(a)
        a.click()
        document.body.removeChild(a)
        URL.revokeObjectURL(url)
    }

    return (
        <div className="space-y-3">
            <h3 className="text-sm font-medium">Export As</h3>
            <div className="flex gap-2">
                <button
                    onClick={() => handleExport('txt')}
                    disabled={chunks.length === 0}
                    className="flex-1 py-2 px-4 rounded-lg border border-input bg-background text-sm font-medium hover:bg-muted transition-colors disabled:opacity-50"
                >
                    TXT
                </button>
                <button
                    onClick={() => handleExport('srt')}
                    disabled={chunks.length === 0}
                    className="flex-1 py-2 px-4 rounded-lg border border-input bg-background text-sm font-medium hover:bg-muted transition-colors disabled:opacity-50"
                >
                    SRT
                </button>
                <button
                    onClick={() => handleExport('vtt')}
                    disabled={chunks.length === 0}
                    className="flex-1 py-2 px-4 rounded-lg border border-input bg-background text-sm font-medium hover:bg-muted transition-colors disabled:opacity-50"
                >
                    VTT
                </button>
            </div>
        </div>
    )
}

// Helper: Format timestamp for SRT (00:00:00,000)
function formatSRTTimestamp(seconds: number): string {
    const h = Math.floor(seconds / 3600)
    const m = Math.floor((seconds % 3600) / 60)
    const s = Math.floor(seconds % 60)
    const ms = Math.floor((seconds % 1) * 1000)

    return `${pad(h)}:${pad(m)}:${pad(s)},${pad(ms, 3)}`
}

// Helper: Format timestamp for VTT (00:00:00.000)
function formatVTTTimestamp(seconds: number): string {
    const h = Math.floor(seconds / 3600)
    const m = Math.floor((seconds % 3600) / 60)
    const s = Math.floor(seconds % 60)
    const ms = Math.floor((seconds % 1) * 1000)

    return `${pad(h)}:${pad(m)}:${pad(s)}.${pad(ms, 3)}`
}

function pad(num: number, size = 2): string {
    let s = num.toString()
    while (s.length < size) s = '0' + s
    return s
}
