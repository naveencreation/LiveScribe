
# \📘 Product Requirements Document (PRD)

## Product Name (Working)

**LiveScribe (working title)**
*Local-first live transcription Chrome extension*

---

## 1. Executive Summary

LiveScribe is a **privacy-first Chrome extension** that provides **live, on-device speech-to-text transcription** using  **Whisper via transformers.js** , with optional cloud upgrades for users who want  **lower latency or higher accuracy** .

Unlike traditional transcription tools that rely entirely on servers, LiveScribe  **runs directly in the user’s browser** , ensuring:

* Zero data leakage by default
* No recurring inference cost
* Instant usability after install

The product is designed as a  **hybrid SaaS** :

* **Free tier** → local, on-device transcription
* **Paid tier** → optional cloud acceleration (OpenAI / Deepgram / Gemini)

---

## 2. Problem Statement

### User Problems

1. Existing transcription tools:
   * Send audio to servers (privacy risk)
   * Are expensive at scale
   * Require uploads (not live)
2. Chrome users:
   * Want **live captions** for meetings, videos, podcasts
   * Want **control over their data**
   * Want transcription **without installing heavy desktop apps**

### Market Gap

There is **no mainstream Chrome extension** that offers:

* Live transcription
* Fully on-device inference
* Production-quality UX
* Upgrade path to SaaS

---

## 3. Vision & Goals

### Product Vision

> “Make live transcription as private and effortless as a browser tab.”

### Primary Goals

* Enable **live transcription** directly inside Chrome
* Prioritize **local execution first**
* Provide **graceful fallback to cloud**
* Support long-term SaaS monetization

### Non-Goals (Explicit)

* Not aiming for sub-second real-time captions
* Not replacing professional captioning tools
* Not supporting mobile browsers initially

---

## 4. Target Users & Use Cases

### Primary Users

| Persona             | Use Case            |
| ------------------- | ------------------- |
| Knowledge workers   | Meetings, calls     |
| Students            | Lectures, tutorials |
| Content consumers   | YouTube, podcasts   |
| Accessibility users | Live captions       |

### Key Scenarios

* “I want captions during a Google Meet”
* “I want notes from a YouTube video”
* “I don’t want my audio uploaded anywhere”

---

## 5. Core Features (MVP)

### 5.1 Audio Capture

Supported inputs:

* Microphone
* Browser tab audio
* Screen + audio (user-initiated)

Constraints:

* Explicit user permission required
* No background silent recording

---

### 5.2 Live Transcription Engine (Local)

**Technology**

* Whisper (tiny/base)
* transformers.js
* WASM / WebGPU

**Behavior**

* Audio captured → chunked via VAD → transcribed
* Results appended incrementally
* Chunk-based “near-live” experience

Expected latency:

* 5–10 seconds behind speech

---

### 5.3 Chunking + VAD (Critical Feature)

**Requirements**

* Chunk by speech boundaries, not time
* Silence-aware segmentation
* Max chunk size enforced

**Parameters**

* Frame size: ~64ms
* Silence threshold: ~800ms
* Max chunk: 10–12s
* Overlap: ~300ms

**Success Criteria**

* Natural sentence boundaries
* Reduced hallucinations
* Stable performance on mid-range laptops

---

### 5.4 Transcript UI

**Live View**

* Streaming text
* Auto-scroll
* Timestamped segments

**Controls**

* Start / Pause / Stop
* Clear transcript
* Copy to clipboard

---

### 5.5 Model Management

**Local Models**

* Default: whisper-tiny
* Optional: whisper-base

**Behavior**

* Lazy load on first use
* Cache in IndexedDB
* Reuse across sessions

---

## 6. Advanced / Phase-2 Features

### 6.1 Hybrid Cloud Transcription

* User can switch to:
  * OpenAI
  * Deepgram
  * Gemini
* Used when:
  * CPU is slow
  * Long sessions detected
  * User wants real-time

---

### 6.2 Auto Performance Detection

* Detect:
  * Inference slower than audio duration
* Suggest:
  * Smaller model
  * Cloud upgrade

---

### 6.3 Export & Integrations

* Export formats:
  * TXT
  * SRT
  * VTT
* Future:
  * Notion
  * Google Docs

---

## 7. Architecture Overview (Required)

### High-Level Components

* Popup / Side Panel UI
* Service Worker (state + lifecycle)
* Audio Worker (capture, VAD, chunking)
* Whisper Worker (inference)
* IndexedDB (model cache)

### Design Principles

* No heavy work in UI thread
* All ML runs in Web Workers
* Service worker manages recoverability

---

## 8. Chrome Extension Constraints (Acknowledged)

| Constraint         | Mitigation                |
| ------------------ | ------------------------- |
| Memory limits      | Small models only         |
| Worker termination | Chunk-based resumability  |
| No silent capture  | Explicit user interaction |
| WASM performance   | WebGPU when available     |

---

## 9. Performance Requirements

### Minimum Supported System

* Desktop Chrome
* 8GB RAM recommended
* Modern CPU (AVX preferred)

### Benchmarks

* whisper-tiny inference ≤ chunk duration
* UI frame drops < 5%
* No tab crashes over 30 min sessions

---

## 10. Privacy & Security

### Privacy Guarantees

* Audio never leaves device (default)
* No telemetry on audio content
* Explicit opt-in for cloud processing

### Compliance Readiness

* GDPR-friendly by design
* No PII stored by default

---

## 11. Monetization Strategy

### Free Tier

* Local transcription
* whisper-tiny
* Limited session length

### Paid Tier

* Cloud transcription
* Higher accuracy
* Long sessions
* Export & integrations

### Pricing Direction (Indicative)

* Monthly subscription
* Usage-based cloud credits

---

## 12. Success Metrics (KPIs)

### Product Metrics

* Transcription start success rate
* Average session duration
* Crash rate

### Business Metrics

* Free → paid conversion
* Cloud usage per user
* Retention (7/30 day)

---

## 13. Risks & Mitigations

| Risk                | Mitigation          |
| ------------------- | ------------------- |
| Browser performance | Auto downgrade      |
| Model load time     | IndexedDB caching   |
| User expectations   | Clear UX messaging  |
| Chrome API changes  | Minimal API surface |

---

## 14. MVP Scope (Strict)

**Included**

* Mic transcription
* whisper-tiny
* Energy-based VAD
* Live transcript UI

**Excluded**

* Mobile support
* Multi-language auto-detect
* Team collaboration

---

## 15. Roadmap (High-Level)

### Phase 1 (MVP)

* Core transcription
* Stable UX

### Phase 2

* Tab audio
* Cloud fallback

### Phase 3

* SaaS dashboard
* Exports & integrations

---

## 16. Final Product Positioning

> **LiveScribe is not “just another transcription tool.”**
> It is a  **local-first AI capability embedded directly into the browser** , with a clear path to sustainable SaaS growth.
