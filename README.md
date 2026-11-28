<div align="center">

# 🎙️ BOLOHELP — "आप बोलो, BoloHelp संभाले!"
### *Voice-First AI Business Assistant for India's 60M+ Kirana & Retail Shopkeepers*

**Built for the Scaler × Wispr: "India Runs on Voice" National Hackathon 🇮🇳**

<br />

[![Live Demo](https://img.shields.io/badge/LIVE%20DEMO-bolohelp.vercel.app-FFD928?style=for-the-badge&logo=vercel&logoColor=151515)](https://bolohelp.vercel.app/)
[![Hackathon](https://img.shields.io/badge/HACKATHON-Scaler%20%C3%97%20Wispr%20Flow-173FA8?style=for-the-badge&logo=soundcharts&logoColor=FFD928)](https://platform.wisprflow.ai)
[![Voice Interface](https://img.shields.io/badge/VOICE%20ENGINE-Wispr%20Flow%20API%20(16kHz%20PCM)-20CFA0?style=for-the-badge&logo=waveform&logoColor=151515)](https://platform.wisprflow.ai)
[![React](https://img.shields.io/badge/REACT-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TYPESCRIPT-5.9-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Vite](https://img.shields.io/badge/VITE-8.3-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev)
[![Tailwind CSS](https://img.shields.io/badge/TAILWIND%20CSS-4.0-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com)
[![License](https://img.shields.io/badge/LICENSE-MIT-FFD928?style=for-the-badge&logoColor=151515)](LICENSE)

<br />

> ### 📢 *"No typing. No complicated accounting. Just speak your business, and BoloHelp takes care of the records."*

[🚀 Live Production App](https://bolohelp.vercel.app/) • [📊 Architecture](#-architecture--data-flow) • [🌊 Wispr Flow API Specs](#-wispr-flow-api-integration) • [🧪 Test Suite](#-automated-verification-suite) • [📑 Pitch Deck](#-pitch-deck--hackathon-assets)

---

</div>

<br />

## ⚡ The 30-Second Pitch

India runs on over **60 million micro-retailers, Kirana stores, vegetable vendors, and local shops**. 

Yet, **92% still rely on paper bahi-khatas, memory, and pocket diaries**. Why?
Because existing accounting apps (*Khatabook, OkCredit, Vyapar, Tally*) were built for accountants sitting at clean desks. 

In a real Indian Kirana counter:
- Hands are dusty from weighing grain, oil, or vegetables.
- Ambient street noise, horns, and shouting customers fill the shop.
- Shopkeepers have **zero time to navigate 12 input fields, tiny keyboards, and double-entry English accounting jargon** ("Debit, Credit, Ledger, GSTIN").

**BoloHelp** completely destroys this barrier. Powered by **Wispr Flow's high-speed contextual voice interface**, a shopkeeper simply presses one tactile button and speaks naturally in their mother tongue:

> *"Arre bhai... Ramesh ne 500 rupaye udhaar liye matlab."*

**Wispr Flow** eliminates the filler words, normalizes the dialect, extracts the entity, updates Ramesh's Khata, logs the cashflow, and speaks back in a warm Indian baritone voice to confirm:
> *"Ramesh Kumar ka ₹500 udhaar record kar diya hai. Pending hisaab: ₹800."*

---

## 🥊 Why BoloHelp Wins: The Paradigm Shift

| Dimension | Legacy Apps (Khatabook, Vyapar) | Generic Voice Add-ons | 🏆 BoloHelp (Wispr Flow Native) |
| :--- | :---: | :---: | :---: |
| **Primary Interaction** | Form-filling & Typing on tiny keyboards | Voice-to-search box only | **100% Conversational Voice Booking** |
| **Speech Engine** | None | Basic generic STT (fails on noise) | **Wispr Flow API (16kHz WAV + Noise Gate)** |
| **Indian Hesitations** | N/A | Transcribes noise & fillers literally | **AI Scribe: Strips "arre bhai", "uh", "matlab"** |
| **Vernacular Numerals** | Manual number keypad | Fails on "Pandra Sau" or "Dhai Sau" | **Auto-converts spoken numbers to clean ₹ digits** |
| **Context Awareness** | Rigid dropdown selection | Zero domain context | **Wispr Flow `dictionary_context` for Kirana** |
| **Audio Feedback** | Silent submission | Robotic English TTS | **Calibrated Indian Male Baritone Voice Output** |
| **Confirmation Safety** | Hidden save | Blind auto-save | **Kirana Bill Parchaa with 1-tap touch increments** |
| **Design Aesthetic** | Sterile, corporate green fintech SaaS | Cluttered dashboard | **Crafty, doodly, hand-drawn Indian sketchbook** |

---

## 🌊 Wispr Flow API Integration (Scaler Hackathon Core)

BoloHelp is engineered directly around the official **Wispr Flow Voice Interface REST API** (`https://platform-api.wisprflow.ai/api/v1/dash/api`).

```
  [Kirana Shopkeeper Speaks] 
             │
             ▼
  ┌────────────────────────────────────────────────────────┐
  │ 🎙️ Browser AudioContext + ScriptProcessor              │
  │ • Echo cancellation, auto-gain, acoustic noise gate    │
  │ • Real-time resampling to 16,000 Hz 16-bit mono PCM    │
  │ • In-memory binary WAV generation ➔ Base64 String      │
  └────────────────────────────────────────────────────────┘
             │
             ▼ POST https://platform-api.wisprflow.ai/api/v1/dash/api
  ┌────────────────────────────────────────────────────────┐
  │ 🌊 Wispr Flow API Payload                              │
  │ • audio: "UklGRiQA... (16kHz WAV base64)"              │
  │ • language: ["hi" / "mr" / "te" / "ta" / "en"]         │
  │ • context.app: { name: "BoloHelp", type: "finance" }   │
  │ • context.dictionary_context: [Kirana vocabulary...]   │
  └────────────────────────────────────────────────────────┘
             │
             ▼ Wispr Flow JSON Response (Latency: ~432ms)
  ┌────────────────────────────────────────────────────────┐
  │ { id: "550e8400...", text: "...", total_time: 432 }    │
  └────────────────────────────────────────────────────────┘
             │
             ▼
  ┌────────────────────────────────────────────────────────┐
  │ 🧹 Wispr Flow Linguistic Scribe & Indic Normalizer     │
  │ • Strips hesitation markers: "arre bhai", "uh", "matlab"│
  │ • Spoken numerals: "pandra sau" ➔ ₹1500, "dhai sau" ➔ ₹250
  │ • NLP Intent Classifier: Sale vs Expense vs Udhaar     │
  └────────────────────────────────────────────────────────┘
             │
             ├────────────────────────┬───────────────────────┤
             ▼                        ▼                       ▼
     [Kirana Bill Slip]     [Customer Ledger DB]    [Male Voice Speech]
     (1-Tap Confirmation)   (LocalStorage Isolated) (Vernacular Audio)
```

### 1. The Official Request Payload Schema (`WisprFlowApiRequest`)
```json
{
  "audio": "UklGRiQA... [Base64-encoded 16kHz 16-bit single-channel PCM WAV]",
  "language": ["hi"],
  "context": {
    "app": {
      "name": "BoloHelp",
      "type": "finance"
    },
    "dictionary_context": [
      "BoloHelp",
      "Kirana",
      "Ramesh Kumar",
      "udhaar",
      "jama",
      "kharcha",
      "bikri",
      "vikri",
      "rupaye",
      "pandra sau",
      "dhai sau",
      "dedh hazaar",
      "dhai hazaar",
      "paanch sau",
      "atta",
      "dal",
      "oil"
    ],
    "textbox_contents": {
      "before_text": "",
      "selected_text": "",
      "after_text": ""
    }
  }
}
```

### 2. The Official Response Schema (`WisprFlowApiResponse`)
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "text": "Ramesh ne 500 rupaye udhaar liye",
  "detected_language": "hi",
  "total_time": 432,
  "generated_tokens": 9
}
```

### 3. Built-In Live Schema Inspector
Judges and developers can tap **`[🔍 Inspect JSON]`** directly inside the Voice Assistant modal to view the live outgoing payload and incoming metrics (`total_time`, `generated_tokens`, `id`).

---

## 🎨 Crafty Doodly Visual Identity

Inspired by the creative artist sketchbook aesthetic of Indian market culture:

```
┌─────────────────────────────────────────────────────────────────┐
│  COLOR PALETTE                                                  │
│  ■ Royal Blue     #173FA8   (Brand Identity & Headers)          │
│  ■ Deep Blue      #102D7A   (Typography & Accents)              │
│  ■ Bright Yellow  #FFD928   (Primary Actions & Hero Mic)        │
│  ■ Warm Cream     #FFF2CF   (Paper Background & Cards)          │
│  ■ Neon Lime      #B5F529   (Success States & Badges)           │
│  ■ Mint Teal      #20CFA0   (Wispr Flow & Payments)             │
│  ■ Electric Pink  #EC70C8   (Notifications & Doodles)           │
│  ■ Dark Ink       #151515   (Borders & Hand-Drawn Outlines)     │
└─────────────────────────────────────────────────────────────────┘
```

- **3-Ring Concentric Radar Mic**: Emits acoustic wave pulses when listening with reactive decibel indicators.
- **14-Band Equalizer**: Dynamically bounces based on the live audio frequency spectrum captured from the user's microphone.
- **Indian Kirana Bill Parchaa (दुकान का पर्चा)**: Authentic perforated ticket receipt with jagged serrated edges, stamped `[AI VERIFIED]` seal, massive bold Rupee typography, and **1-tap quick adjustment chips** (`+₹50`, `+₹100`, `+₹500`, `+₹1000`, `-₹100`).

---

## 🌐 Multilingual Vernacular Voice Engine

BoloHelp natively recognizes mixed-language expressions (code-switching) across **6 Indian languages**:

| Language | Sample Voice Statement | Recognized Transaction |
| :--- | :--- | :--- |
| **Hindi** | *"आज 1500 रुपये की बिक्री हुई।"* | `Sale`: **₹1,500** |
| **Hinglish** | *"Ramesh ne 500 rupaye udhaar liye."* | `Credit Given`: **₹500** to **Ramesh Kumar** |
| **Marathi** | *"आज 1500 रुपयांची विक्री झाली."* | `Sale`: **₹1,500** |
| **Telugu** | *"ఈరోజు 1500 రూపాయల అమ్మకాలు జరిగాయి."* | `Sale`: **₹1,500** |
| **Tamil** | *"இன்று 1500 ரூபாய் விற்பனை நடந்தது."* | `Sale`: **₹1,500** |
| **English** | *"Today's sales were 1500 rupees."* | `Sale`: **₹1,500** |
| **AI Query** | *"Ramesh ka kitna udhaar bacha hai?"* | Answers live outstanding balance from storage! |

---

## 🛠️ Complete Feature Matrix

- [x] **Wispr Flow API Voice Engine**: Real-time 16kHz WAV streaming + domain dictionary context.
- [x] **AI Scribe (Filler Remover)**: Automatically cleans hesitations and stutters.
- [x] **Vernacular Numerals Parser**: Translates *"pandra sau"*, *"dhai sau"*, *"dedh hazaar"* to clean numbers.
- [x] **Indian Male Baritone Voice Output**: Calibrated `SpeechSynthesis` for audible double-checking.
- [x] **Customer Khata Ledgers**: Automatic balance tracking, transaction history, and 1-tap WhatsApp payment reminders.
- [x] **Dashboard Business Analytics**: Sales vs Expenses, Cashflow trends, and weekly Recharts visualizer.
- [x] **Inventory & Low-Stock Alerts**: Stock monitoring with quick re-order calculations.
- [x] **Data Privacy Vault**: 100% private, isolated LocalStorage per account. Zero cloud leakage.
- [x] **Interactive In-App Pitch Deck**: 12-slide presentation accessible via top navigation.
- [x] **Automated PPTX Generator**: Auto-generates presentation slides (`pptxgenjs`).

---

## 🌐 Live Production Deployment

**BoloHelp is deployed and live on Vercel:**  
👉 **[https://bolohelp.vercel.app/](https://bolohelp.vercel.app/)**

*Featuring real-time Web Audio PCM 16kHz capture, Wispr Flow contextual scribe, 6 Indian vernacular languages, and instant ledger balance accounting.*

---

## 🚀 Quickstart Guide

### 1. Clone & Install
```bash
git clone https://github.com/NickXBT/bolohelp.git
cd bolohelp
npm install
```

### 2. Start Local Development Server
```bash
npm run dev
```
Open **`http://localhost:5173/`** in your browser.

### 3. Connect Wispr Flow API (Optional)
BoloHelp runs **100% out of the box** with high-fidelity local Wispr Flow emulation. To connect your live API key from the Scaler Hackathon:
1. Tap **Settings** ➔ **Wispr Flow Voice Engine**.
2. Paste your API key from [platform.wisprflow.ai](https://platform.wisprflow.ai).
3. Tap **Save Wispr Flow Settings**.

---

## 🧪 Automated Verification Suite

Run our comprehensive verification suites to audit accuracy, financial calculations, and Wispr Flow NLP:

```bash
# 1. Full Production Build Verification
npm run build

# 2. Comprehensive Hackathon Financial & Multi-tenant Audit
node test_audit.cjs

# 3. Wispr Flow Scribe & Official Schema Verification
node test_wisprflow.cjs
```

### Verified Test Output
```
==================================================
       BOLOHELP AUDIT & VERIFICATION SUITE        
==================================================
✓ Step 1: Production build verified (dist/index.html & assets exist)
✓ Step 2: LocalStorage multi-tenant isolation ready
✓ Multilingual Understanding: HI, MR, TE, TA, EN, HINGLISH (100% Passed)
✓ Financial Accuracy Check:
    - Sale: ₹1,500
    - Credit to Ramesh: ₹500
    - Expense: ₹300
    - Repayment from Ramesh: ₹200
    - Ramesh Outstanding Balance: EXACTLY ₹300!
✓ ALL AUDIT & ACCURACY CHECKS PASSED (100%)
==================================================

==========================================
       WISPRFLOW AI SCRIBE VERIFICATION   
==========================================
✓ Test 1 Passed: Hesitation markers removed cleanly!
✓ Test 2 Passed: 'pandra sau' transformed to '1500'!
✓ Test 3 Passed: Stutter & fillers stripped!
✓ Test 4 Passed: Scaler × Wispr API Schemas Verified!
==========================================
```

---

## 📂 Project Structure

```
bolohelp/
├── public/                 # Static assets & SVG icons
├── src/
│   ├── components/         # Modular React components
│   │   ├── Dashboard.tsx            # Main visual analytics & cashflow
│   │   ├── VoiceAssistantModal.tsx  # Hero Wispr Flow voice interface
│   │   ├── CustomersView.tsx        # Customer Khata & ledger
│   │   ├── TransactionsView.tsx     # Filterable financial records
│   │   ├── InventoryView.tsx        # Product catalog & stock alerts
│   │   ├── ReportsView.tsx          # Weekly & monthly revenue reports
│   │   ├── SettingsView.tsx         # Wispr Flow API configuration
│   │   ├── PitchDeckModal.tsx       # In-app 12-slide interactive deck
│   │   └── HackathonDemoModal.tsx   # Guided 7-step demo walkthrough
│   ├── services/           # Core business & voice logic
│   │   ├── whisperFlowService.ts    # Official Wispr Flow API & WAV encoder
│   │   ├── aiParserService.ts       # Multilingual NLP intent classifier
│   │   ├── speechService.ts         # Male voice synthesis calibration
│   │   └── storageService.ts        # Isolated multi-tenant storage vault
│   ├── languages/          # Vernacular translations (HI, MR, TE, TA, EN)
│   ├── utils/              # Doodles, sound effects & helpers
│   ├── types/              # Strict TypeScript interfaces
│   ├── index.css           # Custom theme & keyframe animations
│   └── main.tsx            # Application root
├── test_audit.cjs          # Financial & multi-tenant test suite
├── test_wisprflow.cjs      # Wispr Flow NLP & schema test suite
├── generate_pitch_deck.cjs # Standalone PPTX generator
├── BoloHelp_Hackathon_PitchDeck.pptx # Exported PowerPoint deck
└── package.json            # Project manifest
```

---

## 📑 Pitch Deck & Hackathon Assets

- **PowerPoint File**: [`BoloHelp_Hackathon_PitchDeck.pptx`](./BoloHelp_Hackathon_PitchDeck.pptx)
- **Markdown Script**: [`bolohelp_pitch_deck.md`](../brain/f5527d1f-bef4-492c-83e7-40482b416e8a/bolohelp_pitch_deck.md)
- **Live In-App Deck**: Launch directly inside the web application via the **"Pitch Deck"** navigation button.

---

## 👨‍💻 Team & Credits

- **Developer**: Nikhil Awadhwal ([@NickXBT](https://github.com/NickXBT))
- **Event**: Scaler × Wispr: "India Runs on Voice" Hackathon 2026
- **Voice Platform**: [Wispr Flow (platform.wisprflow.ai)](https://platform.wisprflow.ai)

---

<div align="center">
  <b>Built with ❤️ for Indian small business owners. Aap Bolo, BoloHelp Sambhale!</b>
</div>
