# 🎙️ BoloHelp — "Aap Bolo, BoloHelp Sambhale!"
### Voice-First AI Business Assistant for India's 60M+ Kirana & Retail Shopkeepers
Built for the **Scaler × Wispr: "India Runs on Voice"** Hackathon 🇮🇳

[![Wispr Flow API](https://img.shields.io/badge/Powered%20By-Wispr%20Flow%20API-173FA8?style=for-the-badge&logo=soundcharts&logoColor=FFD928)](https://platform.wisprflow.ai)
[![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Vite](https://img.shields.io/badge/Vite-8.3-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com)

---

## 💡 The Core Principle
> **"No typing. No complicated accounting. Just speak your business, and BoloHelp takes care of the records."**

Millions of small business owners in India (Kirana shopkeepers, vegetable vendors, dairy booths, and local retailers) still manage daily transactions using notebooks, memory, and calculators. Existing fintech apps (Khatabook, Vyapar, Tally) force users to navigate complex forms, English menus, and double-entry bookkeeping terminology.

**BoloHelp** eliminates all typing barriers by enabling conversational bookkeeping in natural Indian vernacular languages through the **Wispr Flow Voice Interface API**.

---

## ✨ Key Features

### 1. 🌊 Wispr Flow Voice Interface API Integration
- **Direct Hackathon Schema Implementation**: Built to interface with `https://platform-api.wisprflow.ai/api/v1/dash/api`.
- **In-Browser 16kHz PCM WAV Encoder**: Records raw microphone audio via Web Audio API, resamples to 16,000 Hz 16-bit mono PCM, and outputs base64-encoded audio matching Wispr Flow's requirements.
- **Context-Aware `dictionary_context`**: Passes Indian commerce vocabulary (`udhaar`, `jama`, `kharcha`, `vikri`, `rupaye`, `pandra sau`, `dhai sau`, `Ramesh Kumar`) to eliminate phonetic misinterpretation.
- **AI Natural Scribe (Filler Word Eliminator)**: Automatically strips conversational hesitation markers (`"arre bhai"`, `"uh"`, `"matlab"`, `"suno na"`) and normalizes spoken Indian numerals (`"pandra sau"` ➔ `1500`, `"dhai sau"` ➔ `250`).
- **Live JSON Schema Inspector**: In-app inspector displaying exact request payload and response metrics (`total_time: 432ms`, `generated_tokens: 9`).

### 2. 🗣️ Multilingual Vernacular Understanding
Full bidirectional support across 6 Indian dialects:
1. **Hindi**: *"आज 1500 रुपये की बिक्री हुई।"*
2. **Hinglish**: *"Ramesh ne 500 rupaye udhaar liye."*
3. **Marathi**: *"आज 1500 रुपयांची विक्री झाली."*
4. **Telugu**: *"ఈరోజు 1500 రూపాయల అమ్మకాలు జరిగాయి."*
5. **Tamil**: *"இன்று 1500 ரூபாய் விற்பனை நடந்தது."*
6. **English**: *"Today's sales were 1500 rupees."*

### 3. 🎨 Crafty Doodly Design System
- Distinctive hand-drawn, sketchbook aesthetic inspired by Indian retail culture.
- **Signature Palette**: Royal Blue (`#173FA8`), Deep Blue (`#102D7A`), Bright Yellow (`#FFD928`), Warm Cream (`#FFF2CF`), Neon Lime (`#B5F529`), Mint Teal (`#20CFA0`), Electric Pink (`#EC70C8`), and Dark Ink (`#151515`).
- Custom SVG illustrations: Indian Kirana shopfronts, shopping bags, rupee coins, floating stars, sketch arrows, and shopkeeper avatars.
- **Kirana Bill Parchaa (दुकान का पर्cha)**: Serrated receipt card for 1-tap confirmation with touch increment chips (`+₹50`, `+₹100`, `+₹500`).

### 4. 📊 Complete Business Management
- **Dashboard & Cashflow Analytics**: Real-time sales, operating expenses, pending credit, and weekly revenue trends using Recharts.
- **Customer Khata Ledgers**: Automatic customer creation, credit tracking, payment history, and one-click WhatsApp payment reminders.
- **Inventory & Low Stock Alerts**: Stock monitoring with quick re-order calculations.
- **Bi-Directional Indian Voice Output**: Calibrated baritone male voice feedback (`SpeechSynthesis`) for auditory verification.
- **Data Isolation Vault**: 100% private local storage separation per user account with zero cloud leakage.

---

## 📡 Wispr Flow API Request & Response Schema

### Outgoing Request Payload (`WisprFlowApiRequest`)
```json
{
  "audio": "UklGRiQA... (16kHz single-channel 16-bit PCM WAV base64)",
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

### Incoming Response Payload (`WisprFlowApiResponse`)
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "text": "Ramesh ne 500 rupaye udhaar liye",
  "detected_language": "hi",
  "total_time": 432,
  "generated_tokens": 9
}
```

---

## 🛠️ Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend Framework** | React 19, TypeScript, Vite 8 |
| **Styling & Theme** | Tailwind CSS 4, Lucide React, Custom CSS Keyframe Animations |
| **Voice Interface** | Wispr Flow REST API, Web Audio API (`AudioContext`, `AnalyserNode`), Web Speech API |
| **Speech Output** | Web SpeechSynthesis (Calibrated Indian Male Baritone Voice Profile) |
| **Data Visualizations** | Recharts (Responsive weekly sales & category breakdowns) |
| **Storage & Security** | LocalStorage / IndexedDB with strict multi-user tenant isolation |
| **Testing & Auditing** | Custom Node.js Verification Suites (`test_audit.cjs`, `test_wisprflow.cjs`) |
| **Presentation Deck** | Interactive in-app 12-slide Pitch Deck + PowerPoint `.pptx` generator (pptxgenjs) |

---

## 🚀 Getting Started

### Prerequisites
- Node.js (v18 or higher recommended)
- npm or pnpm

### Installation

1. **Clone the repository**:
   ```bash
   git clone https://github.com/<your-username>/bolohelp.git
   cd bolohelp
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Start the development server**:
   ```bash
   npm run dev
   ```

4. **Open in your browser**:
   Navigate to `http://localhost:5173/`

### Production Build & Verification

```bash
# Compile and build production bundle
npm run build

# Run complete hackathon audit suite
node test_audit.cjs

# Run Wispr Flow API & NLP verification suite
node test_wisprflow.cjs
```

---

## 🎯 Verification Test Results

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
```

---

## 📄 License
MIT License. Built with ❤️ for Indian retail shopkeepers and the **Scaler × Wispr: "India Runs on Voice"** Hackathon.
