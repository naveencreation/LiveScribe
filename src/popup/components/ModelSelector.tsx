/**
 * ModelSelector - Dropdown for Whisper model selection
 * Maps to UX.md: PopupRoot > ModelSelector
 */

import React from 'react'
import type { WhisperModel } from '../../shared/types'
import { MODEL_CONFIGS } from '../../shared/types'

interface ModelSelectorProps {
    value: WhisperModel
    onChange: (value: WhisperModel) => void
    disabled?: boolean
}

const models: WhisperModel[] = ['tiny', 'base']

export function ModelSelector({ value, onChange, disabled }: ModelSelectorProps) {
    const selectedModel = MODEL_CONFIGS[value]

    return (
        <div className="space-y-2">
            <label className="text-sm font-medium">Model</label>
            <select
                value={value}
                onChange={(e) => onChange(e.target.value as WhisperModel)}
                disabled={disabled}
                className="
          w-full px-3 py-2 rounded-lg
          bg-background border border-input
          text-sm font-medium
          focus:outline-none focus:ring-2 focus:ring-ring
          disabled:opacity-50 disabled:cursor-not-allowed
        "
            >
                {models.map((model) => (
                    <option key={model} value={model}>
                        {MODEL_CONFIGS[model].label} ({MODEL_CONFIGS[model].size})
                    </option>
                ))}
            </select>
            <p className="text-xs text-muted-foreground">
                {selectedModel.description}
            </p>
        </div>
    )
}
