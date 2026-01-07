🧭 UX INFORMATION ARCHITECTURE

Entry points

* Chrome Extension **Popup** → Control center
* Chrome Extension **Side Panel** → Live transcript
* Optional **Floating mini-bar** (Phase-2)

---

# 🧩 SCREEN 1 — EXTENSION POPUP (CONTROL CENTER)

> Purpose: **Start / configure transcription fast**

```
┌──────────────────────────────┐
│ 🎙 LiveScribe                │
│ Privacy-first transcription │
├──────────────────────────────┤
│ Audio Source                 │
│ ○ Microphone (default)       │
│ ○ Current Tab                │
│ ○ Screen + Audio             │
├──────────────────────────────┤
│ Model                         │
│ Whisper Tiny  ▼               │
│ (Fast · Local · Private)     │
├──────────────────────────────┤
│ Language                      │
│ Auto Detect ▼                │
├──────────────────────────────┤
│ [ START TRANSCRIPTION ]      │
├──────────────────────────────┤
│ ℹ Runs locally on your device│
└──────────────────────────────┘
```

### UX rules

* **Single primary CTA**
* No advanced options exposed initially
* Reassure privacy *before* user clicks Start

---

# 🧩 SCREEN 2 — LIVE TRANSCRIPTION PANEL (CORE EXPERIENCE)

> Purpose: **Live reading + trust**

```
┌──────────────────────────────────────┐
│ ● Recording from: Microphone         │
│ Whisper Tiny · Local · EN             │
├──────────────────────────────────────┤
│ [ 00:01 ] Hello everyone today we     │
│          are discussing quarterly     │
│          revenue numbers.             │
│                                      │
│ [ 00:07 ] The key focus will be on    │
│          growth in emerging markets. │
│                                      │
│ [ processing… ]                       │
│                                      │
├──────────────────────────────────────┤
│ ⏸ Pause   ⏹ Stop   📋 Copy           │
└──────────────────────────────────────┘
```

### UX behavior

* Text appears **only after chunk is final**
* Show `"processing…”` for active chunk
* Auto-scroll **unless user scrolls up**

---

# 🧩 SCREEN 3 — PERFORMANCE WARNING (AUTO-DETECTION)

> Purpose: **Educate without blocking**

```
┌──────────────────────────────────────┐
│ ⚠ Performance Notice                 │
├──────────────────────────────────────┤
│ Your device is struggling to keep up │
│ with live transcription.             │
│                                      │
│ Options:                              │
│ • Switch to Whisper Tiny              │
│ • Use Cloud Transcription (Faster)   │
│                                      │
│ [ Switch Model ]  [ Upgrade ]         │
└──────────────────────────────────────┘
```

### UX principle

* Never fail silently
* Always explain *why*
* Offer downgrade **before** upsell

---

# 🧩 SCREEN 4 — SESSION COMPLETE / EXPORT

```
┌──────────────────────────────────────┐
│ ✅ Transcription Complete             │
├──────────────────────────────────────┤
│ Duration: 32 min                     │
│ Words: 4,128                         │
├──────────────────────────────────────┤
│ Export As                            │
│ [ TXT ] [ SRT ] [ VTT ]              │
├──────────────────────────────────────┤
│ [ Copy All ]   [ Clear Transcript ]  │
└──────────────────────────────────────┘
```

---

# 🧩 SCREEN 5 — SETTINGS (SECONDARY / COLLAPSIBLE)

```
┌──────────────────────────────────────┐
│ ⚙ Settings                           │
├──────────────────────────────────────┤
│ Default Model                        │
│ ○ Whisper Tiny                       │
│ ○ Whisper Base                       │
│                                      │
│ Max Chunk Length                     │
│ [ 10 seconds ▼ ]                     │
│                                      │
│ Privacy                              │
│ ☑ Run fully on device                │
│ ☐ Allow cloud fallback               │
└──────────────────────────────────────┘
```

---

# 🔄 UX STATE MACHINE (IMPORTANT)

```
Idle
 ↓ Start
Listening
 ↓ Speech detected
Processing Chunk
 ↓ Result
Appending Text
 ↓ Silence
Listening
 ↓ Stop
Completed
```

This avoids:
❌ overlapping UI states
❌ frozen spinners
❌ user confusion

---

# 🧠 UX PRINCIPLES (NON-NEGOTIABLE)

1. **User must always know**
   * What is being recorded
   * Where processing happens
2. **Latency is acknowledged**
   * Show “processing” explicitly
3. **No text corrections**
   * Append-only transcript (trust)
4. **No clutter**
   * Advanced options hidden by default

---

# ✂ MVP vs PHASE-2 UX COMPARISON

| Feature           | MVP | Phase-2 |
| ----------------- | --- | ------- |
| Popup             | ✅  | ✅      |
| Side panel        | ✅  | ✅      |
| Floating captions | ❌  | ✅      |
| Partial text      | ❌  | ⚠      |
| Cloud toggle      | ❌  | ✅      |
| Integrations      | ❌  | ✅      |

---

# 🛠 DEV HANDOFF CHECKLIST

Frontend dev should implement:

* `TranscriptList` (virtualized)
* `ChunkStatusIndicator`
* `PermissionStateBanner`
* `AutoScrollController`

No redesign needed.

1️⃣ Screen → React Component Tree Mapping

> Assumption:  **React + TypeScript** , Chrome Extension (Popup + Side Panel + Content UI)

---

## 🧩 SCREEN 1 — Extension Popup (Control Center)

### Component Tree

```
<PopupRoot>
 ├─ <PopupHeader />
 ├─ <AudioSourceSelector />
 ├─ <ModelSelector />
 ├─ <LanguageSelector />
 ├─ <PrimaryCTA />
 ├─ <PrivacyNotice />
</PopupRoot>
```

### Responsibilities

* **PopupRoot**
  * Layout + spacing
* **AudioSourceSelector**
  * Radio group (Mic / Tab / Screen)
* **ModelSelector**
  * Dropdown with capability labels
* **PrimaryCTA**
  * Starts transcription
  * Disabled until permissions ready
* **PrivacyNotice**
  * Static reassurance text

---

## 🧩 SCREEN 2 — Live Transcription Side Panel (Core)

### Component Tree

```
<SidePanelRoot>
 ├─ <SessionHeader />
 ├─ <TranscriptViewport>
 │   ├─ <TranscriptChunk />
 │   ├─ <TranscriptChunk />
 │   └─ <ChunkProcessingIndicator />
 ├─ <AutoScrollToggle />
 └─ <SessionControls />
</SidePanelRoot>
```

### Component Breakdown

* **SessionHeader**
  * Recording source
  * Model + mode badges
* **TranscriptViewport**
  * Virtualized list (important)
* **TranscriptChunk**
  * Timestamp
  * Text block
* **ChunkProcessingIndicator**
  * Appears only during inference
* **SessionControls**
  * Pause / Stop / Copy

---

## 🧩 SCREEN 3 — Performance Warning Modal

### Component Tree

```
<ModalRoot>
 ├─ <ModalHeader />
 ├─ <ModalBody />
 └─ <ModalActions />
</ModalRoot>
```

### UX Rule

* **Never blocks transcription**
* Appears **once per session**
* Dismissible

---

## 🧩 SCREEN 4 — Session Complete / Export

### Component Tree

```
<SummaryScreen>
 ├─ <SessionStats />
 ├─ <ExportOptions />
 └─ <PostSessionActions />
</SummaryScreen>
```

---

## 🧩 SCREEN 5 — Settings (Secondary)

### Component Tree

```
<SettingsPanel>
 ├─ <ModelPreferences />
 ├─ <ChunkingPreferences />
 └─ <PrivacyPreferences />
</SettingsPanel>
```

---

# 2️⃣ Floating Caption Mode — UX DESIGN (Very Important)

🎯 Floating Caption Goals

* Works over **any webpage**
* Always readable
* Never blocks content
* Dismissible instantly

---

## 📐 Layout

```
┌──────────────────────────────┐
│  “We’ll focus on Q4 growth   │
│   and emerging markets.”    │
│                              │
│              ✕  ⛶           │
└──────────────────────────────┘
```

### Positioning

* Default: **bottom-center**
* Draggable
* Snaps to edges

---

## Component Tree

```
<FloatingCaptionRoot>
 ├─ <CaptionText />
 ├─ <CaptionControls />
</FloatingCaptionRoot>
```

### Behavior

* Shows **only latest chunk**
* Auto fades after silence
* Resizes based on text length

---

## 🎛 Controls (Minimal)

| Icon | Action               |
| ---- | -------------------- |
| ✕   | Close captions       |
| ⛶   | Expand → Side Panel |

---

## 🎨 Visual Style

* Semi-transparent black background
* White text
* Rounded corners (12px)
* Subtle shadow
* No border

---

## 🔁 Caption Update Logic

* Replace text per chunk
* No scrolling
* No partial hallucinations

---

# 3️⃣ UX Copy (Human, Trust-Building)

### Popup

* **Header** :
  *“Live transcription, right in your browser”*
* **CTA** :
  **Start Transcription**
* **Privacy note** :
  *“Audio stays on your device. Nothing is uploaded.”*

---

### Session Header

* *“Recording from: Microphone”*
* *“Whisper Tiny · Local Processing”*

---

### Processing State

* *“Listening…”*
* *“Processing speech…”*

---

### Performance Warning

**Title**
*Your device is working hard*

**Body**
*Live transcription is slower than speech on this device.*

**Actions**

* **Switch to Faster Model**
* **Use Cloud (Faster & Real-Time)**

---

### Completion

* *“Transcription complete”*
* *“You can now export or copy your transcript.”*

---

# 4️⃣ Micro-Interactions (These Matter)

### Start

* Button → subtle loading pulse
* Instant permission request

---

### Speech Detected

* Tiny waveform blink
* Header dot turns green

---

### Chunk Processing

* “processing…” fades in
* No spinner (spinners feel broken)

---

### Silence

* Caption fades out smoothly
* Transcript pauses naturally

---

### Stop

* Confirm with short toast
  *“Transcription stopped”*

---

# 5️⃣ State → Component Ownership (Engineering Clarity)

| State             | Owner              |
| ----------------- | ------------------ |
| Session lifecycle | Service Worker     |
| Audio stream      | Audio Worker       |
| Transcript data   | Shared store       |
| UI rendering      | Panel / Content UI |
| Floating captions | Content Script     |

---

# 6️⃣ Golden UX Rules (Non-Negotiable)

1. **Never correct text**
2. **Never overwrite history**
3. **Never hide latency**
4. **Never auto-enable cloud**
5. **User always in control**
