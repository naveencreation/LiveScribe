/**
 * PrimaryCTA - Main action button to start transcription
 * Maps to UX.md: PopupRoot > PrimaryCTA
 */

import React from 'react'
import { Mic } from 'lucide-react'

interface PrimaryCTAProps {
    onClick: () => void
    isLoading?: boolean
    disabled?: boolean
}

export function PrimaryCTA({ onClick, isLoading, disabled }: PrimaryCTAProps) {
    return (
        <button
            onClick={onClick}
            disabled={disabled}
            className={`
                w-full py-3.5 px-4 rounded-xl
                bg-gradient-to-r from-violet-600 via-purple-500 to-fuchsia-500
                text-white font-semibold text-base
                shadow-lg shadow-purple-500/30
                transition-all duration-300
                hover:shadow-purple-500/50 hover:scale-[1.02]
                focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 focus:ring-offset-background
                disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100
                flex items-center justify-center gap-2
                ${isLoading ? 'animate-pulse' : ''}
            `}
        >
            {isLoading ? (
                <>
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Starting...
                </>
            ) : (
                <>
                    <Mic className="w-5 h-5" />
                    Start Transcription
                </>
            )}
        </button>
    )
}
