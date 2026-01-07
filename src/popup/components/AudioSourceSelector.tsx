/**
 * AudioSourceSelector - Radio group for audio input selection
 * Maps to UX.md: PopupRoot > AudioSourceSelector
 * 
 * Note: Tab and Screen capture are Phase-2 features, disabled in MVP
 */

import React from 'react'
import type { AudioSource } from '../../shared/types'
import { DEFAULT_FEATURE_FLAGS } from '../../shared/types'

interface AudioSourceSelectorProps {
    value: AudioSource
    onChange: (value: AudioSource) => void
    disabled?: boolean
}

const audioSources: { id: AudioSource; label: string; description: string; phaseTwo?: boolean }[] = [
    { id: 'mic', label: 'Microphone', description: 'Your voice' },
    { id: 'tab', label: 'Current Tab', description: 'Tab audio', phaseTwo: true },
    { id: 'screen', label: 'Screen + Audio', description: 'Screen share', phaseTwo: true },
]

export function AudioSourceSelector({ value, onChange, disabled }: AudioSourceSelectorProps) {
    return (
        <div className="space-y-2">
            <label className="text-sm font-medium">Audio Source</label>
            <div className="space-y-1">
                {audioSources.map((source) => {
                    const isDisabled = disabled || (source.phaseTwo && !DEFAULT_FEATURE_FLAGS.tabAudioCapture)

                    return (
                        <label
                            key={source.id}
                            className={`
                flex items-center gap-3 p-2 rounded-lg cursor-pointer transition-colors
                ${value === source.id ? 'bg-primary/10 border border-primary/20' : 'hover:bg-muted'}
                ${isDisabled ? 'opacity-50 cursor-not-allowed' : ''}
              `}
                        >
                            <input
                                type="radio"
                                name="audioSource"
                                value={source.id}
                                checked={value === source.id}
                                onChange={() => onChange(source.id)}
                                disabled={isDisabled}
                                className="w-4 h-4 text-primary focus:ring-primary"
                            />
                            <div className="flex-1">
                                <span className="text-sm font-medium">{source.label}</span>
                                {source.phaseTwo && (
                                    <span className="ml-2 text-xs text-muted-foreground">(Coming soon)</span>
                                )}
                            </div>
                        </label>
                    )
                })}
            </div>
        </div>
    )
}
