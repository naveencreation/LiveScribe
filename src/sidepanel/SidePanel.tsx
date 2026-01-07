/**
 * LiveScribe - Side Panel Component
 * 
 * Live transcript view with session controls.
 * Maps to UX.md Screen 2 component tree.
 */

import React, { useEffect } from 'react'
import { useSessionStore, selectIsRecording } from '../shared/store'
import { SessionHeader } from './components/SessionHeader'
import { TranscriptViewport } from './components/TranscriptViewport'
import { SessionControls } from './components/SessionControls'
import { SummaryScreen } from './components/SummaryScreen'
import type { TranscriptChunk, SessionStatus, SessionStats } from '../shared/types'

export function SidePanel() {
    const {
        status,
        chunks,
        startSession,
        setStatus,
        appendChunk,
        endSession,
        setError,
        syncState,
    } = useSessionStore()

    const isRecording = useSessionStore(selectIsRecording)

    // Sync with service worker on mount
    useEffect(() => {
        chrome.runtime.sendMessage({ type: 'GET_SESSION_STATE' }, (response) => {
            if (response?.payload) {
                const { sessionId, status, audioSource, model, language, chunks, startTime } = response.payload
                if (sessionId) {
                    syncState({
                        sessionId,
                        status,
                        audioSource: audioSource || 'mic',
                        model: model || 'tiny',
                        language: language || 'en',
                        chunks: chunks || [],
                        startTime,
                    })
                }
            }
        })
    }, [syncState])

    // Listen for messages from service worker
    useEffect(() => {
        const handleMessage = (message: { type: string; payload?: unknown }) => {
            switch (message.type) {
                case 'SESSION_STARTED': {
                    const { sessionId, audioSource, model, language } = message.payload as {
                        sessionId: string
                        audioSource: 'mic' | 'tab' | 'screen'
                        model: 'tiny' | 'base'
                        language: string
                    }
                    startSession({ sessionId, audioSource, model, language })
                    break
                }

                case 'SESSION_STATUS_UPDATE': {
                    const { status } = message.payload as { status: SessionStatus }
                    setStatus(status)
                    break
                }

                case 'TRANSCRIPT_UPDATE': {
                    const { chunk } = message.payload as { chunk: TranscriptChunk }
                    appendChunk(chunk)
                    break
                }

                case 'SESSION_ENDED': {
                    const { stats } = message.payload as { stats: SessionStats }
                    endSession(stats)
                    break
                }

                case 'SESSION_ERROR': {
                    const { error } = message.payload as { error: string }
                    setError(error)
                    break
                }
            }
        }

        chrome.runtime.onMessage.addListener(handleMessage)
        return () => chrome.runtime.onMessage.removeListener(handleMessage)
    }, [startSession, setStatus, appendChunk, endSession, setError])

    // Show summary screen when session is completed
    if (status === 'completed' && chunks.length > 0) {
        return <SummaryScreen />
    }

    // Show idle state if no session
    if (status === 'idle' && chunks.length === 0) {
        return (
            <div className="h-screen flex flex-col bg-background">
                <SessionHeader />
                <div className="flex-1 flex items-center justify-center p-8">
                    <div className="text-center">
                        <span className="text-4xl mb-4 block">MIC</span>
                        <h2 className="text-lg font-semibold mb-2">Ready to transcribe</h2>
                        <p className="text-sm text-muted-foreground">
                            Click the extension icon to start a new session
                        </p>
                    </div>
                </div>
            </div>
        )
    }

    return (
        <div className="h-screen flex flex-col bg-background">
            <SessionHeader />
            <TranscriptViewport />
            {isRecording && <SessionControls />}
        </div>
    )
}
