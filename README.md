# AKA AI — Your Multi-Agent Mentor & Everyday Action Hub

> **Built for AKA Academy (Students & Arts) & NextGen Engineering / Everyday Action**

AKA AI is a bright, mobile-first, multilingual web application powered by Google's Gemini Flash Lite models (`gemini-2.5-flash-lite` with automatic fallback to `gemini-2.0-flash` and active Flash Lite models). Instead of returning walls of plain chat text, AKA AI runs a transparent **4-Agent Orchestration Pipeline** that turns pasted notes, voice questions, or uploaded photos into structured, interactive, offline-revisitable deliverables.

---

## The Problem

Millions of students, emerging artists, technicians, and families in Pakistan face two everyday bottlenecks:

1. **Education & Career Jargon (AKA Academy Track):** Textbooks, exam chapters (Matric/FSc/University), creative design principles, and career guides are often dense, English-only, and hard to turn into active exam practice — especially on low-bandwidth mobile connections.
2. **Everyday Paperwork & Technical Safety (NextGen & Everyday Action Track):** Utility bills (LESCO/K-Electric/SNGPL), university scholarship forms (HEC/Ehsaas), solar/UPS inverter labels, and DIY electrical issues contain critical numbers, hidden slab jumps, missing attestations, or shock/fire hazards that plain chat assistants fail to structure into concrete action plans.

AKA AI bridges both worlds in one warm, accessible, zero-dark-mode interface with offline `localStorage` persistence and built-in voice accessibility.

---

## Live 4-Agent Orchestration Pipeline

Every text prompt, voice capture, or photo upload triggers a visible, step-by-step **4-Agent Pipeline Tracker** directly below the prompt composer:

```mermaid
flowchart LR
    Input["Text / Voice / Photo Input"] --> A1["Agent 1\nTriage & Language Agent"]
    A1 --> A2["Agent 2\nVision & Context Reader"]
    A2 --> A3["Agent 3\nAction & Deliverable Builder"]
    A3 --> A4["Agent 4\nAccessibility & Simplifier"]
    A4 --> Output["Interactive Mint Response Card\n+ Offline Saved Vault"]
```

| Agent | Responsibility | Structured Output |
| :--- | :--- | :--- |
| **Agent 1 — Triage & Language Agent** | Classifies user goal (`study`, `bill`, `form`, `engineering`, `creative`, `career`), selects track (`AKA Academy` vs. `NextGen`), and detects language (`EN` / `UR` / `RomanUR`). | Goal tag, track routing, language badge |
| **Agent 2 — Vision & Context Reader Agent** | Inspects uploaded photos (textbook pages, bills, appliance spec plates, scholarship forms) or notes to extract exact text, figures, formulas, and specs. | Key figure cards with `ok` / `warning` / `danger` flags |
| **Agent 3 — Action & Deliverable Builder Agent** | Synthesizes structured, usable artifacts tailored to the active module instead of plain prose. | Simple Summary, 3D Flip-Flashcards, 5-Q Instant Quiz, 30-Day Roadmap, Safety Hazards, Checklists & Editable Draft Letters |
| **Agent 4 — Accessibility & Simplifier Agent** | Distills a plain-language summary, runs a safety/clarity verification check, and writes a clean text-to-speech script. | Plain summary, Safety Verified badge, Read Aloud script |

---

## Four Core Action Modules

1. **Home / Multi-Agent Hub:** Circular AKA mascot hero greeting, big prompt composer with Camera/Photo upload, Web Speech API Voice Mic input, and Pakistani student & everyday quick-start chips.
2. **Study & Skill Studio (AKA Academy):** Turns pasted notes or textbook photos into **(a) Simple Summary**, **(b) Interactive 3D Flip-Flashcards** (shuffle + mastered tracker), **(c) 5-Question Practice Quiz** (instant scoring + explanations), and **(d) 30-Day No-Code / Career Roadmap** (checkable milestones).
3. **Smart Scanner & Action Solver (NextGen & Daily Life):** Scans utility bills, scholarship forms, appliance plates, or engineering setups to extract key figures, flag mistakes/safety hazards, build a checkable action plan, and generate a customizable draft letter with a **Print / Save Card** button.
4. **Offline Saved Vault (`localStorage`):** Saves flashcards, quizzes, solved bills, roadmaps, and checklists locally so students on slow or intermittent internet can revisit and practice anytime offline.

---

## Multilingual & Accessibility Support

- **Three Languages:** Instant switcher for **English (`EN`)**, **Urdu (`اردو`)** with full right-to-left (`dir="rtl"`) layout and `Noto Nastaliq Urdu` typography, and **Roman Urdu (`Roman UR`)**.
- **One-Tap Accessibility on Every Response:**
  - **Listen (Read Aloud)** via browser `window.speechSynthesis` (selects Urdu/English voices automatically).
  - **Explain Even Simpler** one-tap follow-up rewrite.
  - **Translate to Urdu** one-tap live Urdu translation with automatic RTL rendering.
- **Optional Visitor API Key:** Visitors can click **API Key** in the top header to optionally save their own free Google AI Studio key in `localStorage` (`aka_custom_gemini_key`) without modifying server files.

---

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite 6, Tailwind CSS v4, Lucide Icons
- **AI SDK:** `@google/genai` configured with `gemini-2.5-flash-lite` (automatic fallback to `gemini-2.0-flash` and active Flash Lite models)
- **Browser APIs:** Web Speech API (Voice Mic + Read Aloud), `localStorage` (Offline Vault & optional custom API key), Print CSS (`@media print`)

---

## Local Setup & Production Build

### 1. Prerequisites
- Node.js 18+ (tested on Node.js v22 LTS) and `npm`
- A free Gemini API key from [Google AI Studio](https://aistudio.google.com/apikey)

### 2. Install Dependencies
```bash
npm install
```

### 3. Configure Environment Variables
Copy `.env.example` to `.env` and add your Gemini API key (`.env` is already listed in `.gitignore` so secrets are never committed):

```bash
cp .env.example .env
```

```env
VITE_GEMINI_API_KEY=your_gemini_api_key_here
```

### 4. Run Locally (Development Server)
```bash
npm run dev
```
Open `http://localhost:5173` in your browser.

### 5. Build for Production
```bash
npm run build
npm run preview
```
Production static assets compile cleanly into the `dist/` directory, ready for deployment on Vercel, Netlify, or Cloudflare Pages (set `VITE_GEMINI_API_KEY` in your hosting provider's environment variables).
