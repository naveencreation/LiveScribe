/**
 * LiveScribe - Popup Component
 * 
 * Control center for starting transcription sessions.
 * Maps to UX.md Screen 1 component tree.
 */

import React, { useState, useEffect } from 'react'
import { PopupHeader } from './components/PopupHeader'
import { AudioSourceSelector } from './components/AudioSourceSelector'
import { ModelSelector } from './components/ModelSelector'
import { LanguageSelector } from './components/LanguageSelector'
import { PrimaryCTA } from './components/PrimaryCTA'
import { PrivacyNotice } from './components/PrivacyNotice'
import type { AudioSource, WhisperModel, SessionStatus } from '../shared/types'
import { DEFAULT_FEATURE_FLAGS } from '../shared/types'

export function Popup() {
    // Form state
    const [audioSource, setAudioSource] = useState<AudioSource>('mic')
    const [model, setModel] = useState<WhisperModel>('tiny')
    const [language, setLanguage] = useState('en')

    // UI state
    const [isLoading, setIsLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const [currentStatus, setCurrentStatus] = useState<SessionStatus>('idle')

    // Check for existing session on mount
    useEffect(() => {
        chrome.runtime.sendMessage({ type: 'GET_SESSION_STATE' }, (response) => {
            if (response && response.payload) {
                setCurrentStatus(response.payload.status)
                if (response.payload.audioSource) {
                    setAudioSource(response.payload.audioSource)
                }
                if (response.payload.model) {
                    setModel(response.payload.model)
                }
                if (response.payload.language) {
                    setLanguage(response.payload.language)
                }
            }
        })
    }, [])

    // Listen for session updates
    useEffect(() => {
        const handleMessage = (message: { type: string; payload?: unknown }) => {
            if (message.type === 'SESSION_STATUS_UPDATE') {
                setCurrentStatus((message.payload as { status: SessionStatus }).status)
            }
            if (message.type === 'SESSION_ERROR') {
                setError((message.payload as { error: string }).error)
                setIsLoading(false)
            }
        }

        chrome.runtime.onMessage.addListener(handleMessage)
        return () => chrome.runtime.onMessage.removeListener(handleMessage)
    }, [])

    const handleStart = async () => {
        setError(null)
        setIsLoading(true)

        try {
            // Check if we need microphone permission (for mic audio source)
            if (audioSource === 'mic') {
                // Check current permission status
                const permResult = await navigator.permissions.query({ name: 'microphone' as PermissionName })

                if (permResult.state !== 'granted') {
                    // Open the permission page as a new tab
                    // This page will request permission and close itself after granted
                    await chrome.tabs.create({
                        url: chrome.runtime.getURL('src/permission/permission.html'),
                        active: true,
                    })

                    // Close popup - user will grant permission in the new tab
                    // They can click Start again after granting permission
                    setError('Please grant microphone permission in the new tab, then try again.')
                    setIsLoading(false)
                    return
                }
            }

            // Fix: Open side panel immediately in response to user gesture
            const win = await chrome.windows.getCurrent()
            if (win.id) {
                // We catch error here because side panel might already be open
                // or not available in some contexts, but we want to proceed
                await chrome.sidePanel.open({ windowId: win.id }).catch(console.warn)
            }

            const response = await chrome.runtime.sendMessage({
                type: 'START_SESSION',
                payload: { audioSource, model, language },
            })

            if (!response.success) {
                setError(response.error || 'Failed to start session')
                setIsLoading(false)
            }
            // On success, popup will close and side panel will open
        } catch (err) {
            setError(String(err))
            setIsLoading(false)
        }
    }

    const handleStop = async () => {
        try {
            await chrome.runtime.sendMessage({ type: 'STOP_SESSION' })
            setCurrentStatus('idle')
        } catch (err) {
            setError(String(err))
        }
    }

    const isSessionActive = currentStatus !== 'idle' &&
        currentStatus !== 'completed' &&
        currentStatus !== 'error'

    return (
        <div className="w-80 bg-background text-foreground">
            <PopupHeader />

            <div className="p-4 space-y-4">
                {isSessionActive ? (
                    // Session in progress - show status and stop button
                    <div className="space-y-4">
                        <div className="rounded-lg bg-muted p-4">
                            <div className="flex items-center gap-2">
                                <span className="relative flex h-3 w-3">
                                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                                    <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
                                </span>
                                <span className="font-medium">
                                    {currentStatus === 'listening' && 'Listening...'}
                                    {currentStatus === 'processing' && 'Processing speech...'}
                                    {currentStatus === 'initializing' && 'Loading model...'}
                                </span>
                            </div>
                            <p className="text-sm text-muted-foreground mt-2">
                                Recording from {audioSource === 'mic' ? 'Microphone' : audioSource}
                            </p>
                        </div>

                        <button
                            onClick={handleStop}
                            className="w-full py-3 px-4 rounded-lg bg-destructive text-destructive-foreground font-medium hover:opacity-90 transition-opacity"
                        >
                            Stop Transcription
                        </button>

                        <button
                            onClick={async () => {
                                const win = await chrome.windows.getCurrent()
                                if (win.id) {
                                    chrome.sidePanel.open({ windowId: win.id })
                                }
                            }}
                            className="w-full py-2 px-4 rounded-lg bg-secondary text-secondary-foreground font-medium hover:bg-secondary/80 transition-colors"
                        >
                            View Transcript
                        </button>
                    </div>
                ) : (
                    // No session - show config and start
                    <>
                        <AudioSourceSelector
                            value={audioSource}
                            onChange={setAudioSource}
                            disabled={isLoading}
                        />

                        <ModelSelector
                            value={model}
                            onChange={setModel}
                            disabled={isLoading}
                        />

                        <LanguageSelector
                            value={language}
                            onChange={setLanguage}
                            disabled={isLoading}
                        />

                        <PrimaryCTA
                            onClick={handleStart}
                            isLoading={isLoading}
                            disabled={isLoading}
                        />

                        {error && (
                            <div className="rounded-lg bg-destructive/10 border border-destructive/20 p-3">
                                <p className="text-sm text-destructive">{error}</p>
                            </div>
                        )}

                        <PrivacyNotice />
                    </>
                )}
            </div>
        </div>
    )
}
