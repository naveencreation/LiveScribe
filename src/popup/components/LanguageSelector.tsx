/**
 * LanguageSelector - Dropdown for transcription language
 * Maps to UX.md: PopupRoot > LanguageSelector
 */

import React from 'react'
import { WHISPER_CONFIG } from '../../shared/constants'

interface LanguageSelectorProps {
    value: string
    onChange: (value: string) => void
    disabled?: boolean
}

export function LanguageSelector({ value, onChange, disabled }: LanguageSelectorProps) {
    return (
        <div className="space-y-2">
            <label className="text-sm font-medium">Language</label>
            <select
                value={value}
                onChange={(e) => onChange(e.target.value)}
                disabled={disabled}
                className="
          w-full px-3 py-2 rounded-lg
          bg-background border border-input
          text-sm
          focus:outline-none focus:ring-2 focus:ring-ring
          disabled:opacity-50 disabled:cursor-not-allowed
        "
            >
                {WHISPER_CONFIG.SUPPORTED_LANGUAGES.map((lang) => (
                    <option key={lang.code} value={lang.code}>
                        {lang.name}
                    </option>
                ))}
            </select>
        </div>
    )
}
