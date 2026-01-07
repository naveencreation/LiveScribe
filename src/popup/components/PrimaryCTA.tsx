/**
 * PrimaryCTA - Main action button to start transcription
 * Maps to UX.md: PopupRoot > PrimaryCTA
 * 
 * UX Rules:
 * - Single primary CTA
 * - Disabled until permissions ready
 * - Shows subtle loading pulse (no spinner per UX rules)
 */

import React from 'react'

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
        w-full py-3 px-4 rounded-lg
        bg-primary text-primary-foreground
        font-semibold text-base
        transition-all duration-200
        hover:opacity-90
        focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2
        disabled:opacity-50 disabled:cursor-not-allowed
        ${isLoading ? 'animate-pulse' : ''}
      `}
        >
            {isLoading ? 'Starting...' : 'Start Transcription'}
        </button>
    )
}
