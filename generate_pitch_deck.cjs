const pptxgen = require('pptxgenjs');
const fs = require('fs');
const path = require('path');

const pptx = new pptxgen();
pptx.layout = 'LAYOUT_16x9';

// Colors (HEX without # for pptxgenjs)
const ROYAL_BLUE = '173FA8';
const DEEP_BLUE = '102D7A';
const BRIGHT_YELLOW = 'FFD928';
const WARM_CREAM = 'FFF2CF';
const NEON_LIME = 'B5F529';
const MINT_TEAL = '20CFA0';
const ELECTRIC_PINK = 'EC70C8';
const DARK_INK = '151515';
const WHITE = 'FFFFFF';
const LIGHT_GRAY = 'F3F4F6';

// Common footer / header helper
function addHeader(slide, title, category) {
  // Top category pill
  slide.addShape(pptx.shapes.ROUNDED_RECTANGLE, {
    x: 0.8, y: 0.4, w: 2.2, h: 0.35,
    fill: { color: BRIGHT_YELLOW },
    line: { color: DARK_INK, width: 1.5 },
    rectRadius: 0.15
  });
  slide.addText(category.toUpperCase(), {
    x: 0.8, y: 0.4, w: 2.2, h: 0.35,
    fontSize: 9, bold: true, color: DARK_INK, align: 'center', valign: 'middle', fontFace: 'Arial'
  });

  // Slide Title
  slide.addText(title, {
    x: 0.8, y: 0.85, w: 11.5, h: 0.65,
    fontSize: 24, bold: true, color: ROYAL_BLUE, fontFace: 'Trebuchet MS'
  });
}

function addFooter(slide, slideNum) {
  slide.addText("BOLOHELP • Aap Bolo, BoloHelp Sambhale! • Vibe Coding Hackathon 2026", {
    x: 0.8, y: 7.0, w: 8.5, h: 0.3,
    fontSize: 9, color: '666666', fontFace: 'Arial'
  });
  slide.addText(`${slideNum} / 12`, {
    x: 11.5, y: 7.0, w: 1.0, h: 0.3,
    fontSize: 10, bold: true, color: ROYAL_BLUE, align: 'right', fontFace: 'Arial'
  });
}

// ==========================================
// SLIDE 1: COVER
// ==========================================
{
  const slide = pptx.addSlide();
  slide.background = { color: WARM_CREAM };

  // Main Card
  slide.addShape(pptx.shapes.ROUNDED_RECTANGLE, {
    x: 1.0, y: 1.0, w: 11.33, h: 5.5,
    fill: { color: WHITE },
    line: { color: DARK_INK, width: 3 },
    rectRadius: 0.2
  });

  // Badge
  slide.addShape(pptx.shapes.ROUNDED_RECTANGLE, {
    x: 1.5, y: 1.5, w: 4.8, h: 0.45,
    fill: { color: BRIGHT_YELLOW },
    line: { color: DARK_INK, width: 1.5 },
    rectRadius: 0.1
  });
  slide.addText("HACKATHON SUBMISSION • VIBE CODING 2026", {
    x: 1.5, y: 1.5, w: 4.8, h: 0.45,
    fontSize: 11, bold: true, color: DARK_INK, align: 'center', valign: 'middle'
  });

  // Big Title
  slide.addText("BoloHelp", {
    x: 1.5, y: 2.1, w: 7.0, h: 1.1,
    fontSize: 54, bold: true, color: ROYAL_BLUE, fontFace: 'Trebuchet MS'
  });

  // Tagline
  slide.addText('"Aap Bolo, BoloHelp Sambhale!"', {
    x: 1.5, y: 3.2, w: 8.5, h: 0.6,
    fontSize: 22, bold: true, color: DEEP_BLUE, italic: true
  });

  // Description
  slide.addText("The Voice-First AI Business Assistant for India's 63 Million Small Merchants.\nNo typing. No complicated accounting. Just speak your business.", {
    x: 1.5, y: 3.9, w: 6.8, h: 0.9,
    fontSize: 13, color: '333333', lineSpacingMultiple: 1.2
  });

  // Right Side Decorative Box (Mic & Language Chips)
  slide.addShape(pptx.shapes.ROUNDED_RECTANGLE, {
    x: 8.7, y: 1.8, w: 3.1, h: 4.2,
    fill: { color: WARM_CREAM },
    line: { color: DARK_INK, width: 2 },
    rectRadius: 0.15
  });
  slide.addText("🎤 VOICE-FIRST", {
    x: 8.7, y: 2.1, w: 3.1, h: 0.4,
    fontSize: 13, bold: true, color: ROYAL_BLUE, align: 'center'
  });
  slide.addText("• 6 Indian Languages\n• Professional Male AI Voice\n• Hindi • Marathi • Telugu\n• Tamil • English • Hinglish\n• Real-Time Local Khata\n• 100% Offline Resilient", {
    x: 9.0, y: 2.7, w: 2.6, h: 2.8,
    fontSize: 11, color: DARK_INK, bold: true, lineSpacingMultiple: 1.3
  });

  // Live link pill
  slide.addShape(pptx.shapes.ROUNDED_RECTANGLE, {
    x: 1.5, y: 5.3, w: 4.2, h: 0.55,
    fill: { color: NEON_LIME },
    line: { color: DARK_INK, width: 2 },
    rectRadius: 0.15
  });
  slide.addText("LIVE APP: http://127.0.0.1:5173", {
    x: 1.5, y: 5.3, w: 4.2, h: 0.55,
    fontSize: 11, bold: true, color: DARK_INK, align: 'center', valign: 'middle'
  });

  slide.addNotes("Judges, welcome to BoloHelp! In India, shopkeepers don't think in double-entry bookkeeping or dropdown menus. They speak. Today, we demonstrate BoloHelp — where natural voice becomes the operating system for India's 63M micro-merchants.");
}

// ==========================================
// SLIDE 2: THE PROBLEM
// ==========================================
{
  const slide = pptx.addSlide();
  slide.background = { color: WARM_CREAM };
  addHeader(slide, "The 63 Million Notebook Economy: Chaos on the Counter", "The Problem");
  addFooter(slide, 2);

  const cards = [
    { title: "Lost Credit (Udhaar)", val: "₹1.2 Lakh / Year", desc: "Small shopkeepers lose up to ₹1.2 Lakh annually from forgotten oral credit and messy 'kacha khata' paper chits.", color: WHITE },
    { title: "The Evening Tax", val: "60 Mins Every Night", desc: "Shopkeepers spend an exhausting hour tallying crumpled paper, calculator tapes, and mental notes after a 14-hour workday.", color: WHITE },
    { title: "Tech Intimidation", val: "82% Reluctant", desc: "Existing software requires typing on small touchscreens, navigating complex menus, and reading English accounting jargon.", color: WHITE }
  ];

  cards.forEach((c, idx) => {
    const x = 0.8 + idx * 3.9;
    slide.addShape(pptx.shapes.ROUNDED_RECTANGLE, {
      x, y: 1.8, w: 3.6, h: 4.6,
      fill: { color: c.color },
      line: { color: DARK_INK, width: 2.5 },
      rectRadius: 0.15
    });

    slide.addText(c.title, {
      x: x + 0.2, y: 2.1, w: 3.2, h: 0.4,
      fontSize: 13, bold: true, color: ROYAL_BLUE
    });

    slide.addText(c.val, {
      x: x + 0.2, y: 2.6, w: 3.2, h: 0.7,
      fontSize: 22, bold: true, color: ELECTRIC_PINK
    });

    slide.addText(c.desc, {
      x: x + 0.2, y: 3.4, w: 3.2, h: 2.5,
      fontSize: 11, color: '333333', lineSpacingMultiple: 1.3
    });
  });

  slide.addNotes("63 million MSMEs power 30% of India's GDP, but 90% run on notebooks. At 10 PM, tired shopkeepers struggle with lost credit and messy records. Current fintech apps expect them to become data-entry clerks.");
}

// ==========================================
// SLIDE 3: THE VOID (WHY INCUMBENTS FAIL)
// ==========================================
{
  const slide = pptx.addSlide();
  slide.background = { color: WARM_CREAM };
  addHeader(slide, "Why Current Digital Ledgers Fail Bharat", "Market Void");
  addFooter(slide, 3);

  // Comparison Table
  const rows = [
    [
      { text: "Dimension", options: { bold: true, fill: { color: ROYAL_BLUE }, color: WHITE } },
      { text: "Legacy Apps (Tally, Vyapar)", options: { bold: true, fill: { color: ROYAL_BLUE }, color: WHITE } },
      { text: "Digital Khatas (Khatabook)", options: { bold: true, fill: { color: ROYAL_BLUE }, color: WHITE } },
      { text: "BOLOHELP (Our Innovation)", options: { bold: true, fill: { color: BRIGHT_YELLOW }, color: DARK_INK } }
    ],
    [
      { text: "Input Method", options: { bold: true } },
      { text: "Keyboard & Mouse forms" },
      { text: "Touch typing in forms" },
      { text: "100% Conversational Voice", options: { bold: true, color: ROYAL_BLUE } }
    ],
    [
      { text: "Mental Model", options: { bold: true } },
      { text: "Double-Entry Accounting" },
      { text: "Customer List + Debit/Credit" },
      { text: "Friendly Assistant (Natural Talk)", options: { bold: true, color: ROYAL_BLUE } }
    ],
    [
      { text: "Languages", options: { bold: true } },
      { text: "English dominant" },
      { text: "Translated UI menus" },
      { text: "Speaks & Listens in 6 Languages", options: { bold: true, color: ROYAL_BLUE } }
    ],
    [
      { text: "Verification Loop", options: { bold: true } },
      { text: "Silent manual save" },
      { text: "Tap confirmation" },
      { text: "Spoken Male Voice Audio Reply", options: { bold: true, color: ROYAL_BLUE } }
    ],
    [
      { text: "Connectivity Need", options: { bold: true } },
      { text: "Cloud sync required" },
      { text: "Cloud dependency" },
      { text: "Instant Offline Local Storage", options: { bold: true, color: ROYAL_BLUE } }
    ]
  ];

  slide.addTable(rows, {
    x: 0.8, y: 1.8, w: 11.6, h: 4.6,
    colW: [2.2, 3.1, 3.1, 3.2],
    border: { color: DARK_INK, width: 1.5 },
    fontSize: 11,
    align: 'center',
    valign: 'middle'
  });

  slide.addNotes("Apps like Khatabook still treat voice as an afterthought — a voice-to-text dictation box. BoloHelp replaces the entire form-filling paradigm with natural conversation.");
}

// ==========================================
// SLIDE 4: THE SOLUTION
// ==========================================
{
  const slide = pptx.addSlide();
  slide.background = { color: WARM_CREAM };
  addHeader(slide, "BoloHelp: Speak It, Confirm It, Done", "The Solution");
  addFooter(slide, 4);

  const steps = [
    { num: "1", title: "1. Shopkeeper Speaks", desc: 'Taps yellow mic: "Aaj 1500 rupaye ki sale hui" or "Ramesh ne 500 udhaar liye".', color: WARM_CREAM },
    { num: "2", title: "2. AI Interprets & Asks", desc: 'Voice assistant detects Type, Amount, Customer and speaks confirmation aloud in a clear male voice.', color: BRIGHT_YELLOW },
    { num: "3", title: "3. Confirmed & Synced", desc: 'One tap saves record to isolated local ledger, recalculates balances, and updates real-time analytics.', color: NEON_LIME }
  ];

  steps.forEach((s, idx) => {
    const x = 0.8 + idx * 3.9;
    slide.addShape(pptx.shapes.ROUNDED_RECTANGLE, {
      x, y: 1.8, w: 3.6, h: 4.6,
      fill: { color: WHITE },
      line: { color: DARK_INK, width: 2.5 },
      rectRadius: 0.15
    });

    slide.addShape(pptx.shapes.OVAL, {
      x: x + 1.3, y: 2.2, w: 1.0, h: 1.0,
      fill: { color: s.color },
      line: { color: DARK_INK, width: 2 }
    });
    slide.addText(s.num, {
      x: x + 1.3, y: 2.2, w: 1.0, h: 1.0,
      fontSize: 24, bold: true, color: DARK_INK, align: 'center', valign: 'middle'
    });

    slide.addText(s.title, {
      x: x + 0.3, y: 3.5, w: 3.0, h: 0.5,
      fontSize: 14, bold: true, color: ROYAL_BLUE, align: 'center'
    });

    slide.addText(s.desc, {
      x: x + 0.3, y: 4.1, w: 3.0, h: 2.0,
      fontSize: 11, color: '333333', align: 'center', lineSpacingMultiple: 1.3
    });
  });

  slide.addNotes("No manual accounting forms. The shopkeeper presses the large central yellow microphone, speaks naturally in Hindi, Marathi, Telugu, Tamil, English, or Hinglish, and the assistant handles everything.");
}

// ==========================================
// SLIDE 5: VERNACULAR AI INTELLIGENCE
// ==========================================
{
  const slide = pptx.addSlide();
  slide.background = { color: WARM_CREAM };
  addHeader(slide, "Under the Hood: Vernacular AI Intelligence", "AI Engine");
  addFooter(slide, 5);

  // Left card: Language Grid
  slide.addShape(pptx.shapes.ROUNDED_RECTANGLE, {
    x: 0.8, y: 1.8, w: 5.6, h: 4.7,
    fill: { color: WHITE },
    line: { color: DARK_INK, width: 2.5 },
    rectRadius: 0.15
  });
  slide.addText("🌐 Supported Commercial Languages", {
    x: 1.1, y: 2.0, w: 5.0, h: 0.4,
    fontSize: 14, bold: true, color: ROYAL_BLUE
  });
  const langs = [
    "• Hindi (हिंदी): 'आज 1500 रुपये की बिक्री हुई।'",
    "• Marathi (मराठी): 'आज 1500 रुपयांची विक्री झाली.'",
    "• Telugu (తెలుగు): 'ఈరోజు 1500 రూపాయల అమ్మకాలు జరిగాయి.'",
    "• Tamil (தமிழ்): 'இன்று 1500 ரூபாய் விற்பனை நடந்தது.'",
    "• English: 'Today\\'s sales were 1500 rupees.'",
    "• Hinglish: 'Ramesh ne 500 rupaye udhaar liye.'"
  ];
  slide.addText(langs.join("\n\n"), {
    x: 1.1, y: 2.6, w: 5.0, h: 3.6,
    fontSize: 10, color: '222222', bold: true
  });

  // Right card: Technical Highlights
  slide.addShape(pptx.shapes.ROUNDED_RECTANGLE, {
    x: 6.8, y: 1.8, w: 5.6, h: 4.7,
    fill: { color: WHITE },
    line: { color: DARK_INK, width: 2.5 },
    rectRadius: 0.15
  });
  slide.addText("⚡ Core NLP Engine Features", {
    x: 7.1, y: 2.0, w: 5.0, h: 0.4,
    fontSize: 14, bold: true, color: ROYAL_BLUE
  });
  const features = [
    "1. Colloquial Indic Numerals: Interprets 'Pandra Sau' (1500), 'Pachshe' (500), Devanagari digits (१५००) & phonetic speech.",
    "2. Semantic Entity Extraction: Identifies customer names and postpositional markers across dialects ('Ramesh ne', 'Ramesh-ukku').",
    "3. Language Mirroring: Detects input dialect and speaks confirmation in the exact same language.",
    "4. Professional Male Voice: Calibrated baritone resonance (pitch: 0.90, rate: 0.96) for authoritative shop acoustics.",
    "5. Live Metric Querying: Answers business questions ('Kitni sale hui?') calculated on the fly from persistent records."
  ];
  slide.addText(features.join("\n\n"), {
    x: 7.1, y: 2.5, w: 5.0, h: 3.8,
    fontSize: 10, color: '333333', lineSpacingMultiple: 1.15
  });

  slide.addNotes("Our engine recognizes speech across 6 commercial Indian languages, normalizes numbers spoken colloquially, extracts customer entities, and replies using a professional male voice tone.");
}

// ==========================================
// SLIDE 6: COMPLETE TECH STACK & ARCHITECTURE
// ==========================================
{
  const slide = pptx.addSlide();
  slide.background = { color: WARM_CREAM };
  addHeader(slide, "Engineering Architecture & Complete Tech Stack", "Tech Stack");
  addFooter(slide, 6);

  const stackItems = [
    { layer: "Frontend Framework", tech: "React 19 + TypeScript + Vite 8", desc: "Ultra-fast client bundle (<3s compilation), strictly typed data structures, mobile-first responsive PWA.", color: ROYAL_BLUE },
    { layer: "Styling & Visuals", tech: "Tailwind CSS + Custom Doodly CSS", desc: "Crafty sketchbook aesthetic, 2.5px hand-drawn borders, offset drop shadows (#151515), custom SVG doodles.", color: DEEP_BLUE },
    { layer: "Voice Recognition (STT)", tech: "Web Speech API + Dialect Locales", desc: "Native browser speech recognition mapped to hi-IN, mr-IN, te-IN, ta-IN, en-IN with fallback input matrix.", color: BRIGHT_YELLOW, darkText: true },
    { layer: "Voice Synthesis (TTS)", tech: "SpeechSynthesis API (Male Baritone)", desc: "Indian male voice prioritization (Microsoft Ravi/Hemant/Mohan/Valluvar) tuned with pitch=0.90, rate=0.96.", color: MINT_TEAL, darkText: true },
    { layer: "Storage & Persistence", tech: "IndexedDB / LocalStorage Engine", desc: "Strict per-user tenant isolation, zero cloud leakage for prototype, offline-first data persistence.", color: NEON_LIME, darkText: true },
    { layer: "Analytics & Reports", tech: "Recharts + Dynamic Aggregation", desc: "7-day sales vs expense bar charts, cashflow breakdown pie charts, revenue vs profit distinctions.", color: ELECTRIC_PINK }
  ];

  stackItems.forEach((item, idx) => {
    const row = Math.floor(idx / 3);
    const col = idx % 3;
    const x = 0.8 + col * 3.9;
    const y = 1.8 + row * 2.5;

    slide.addShape(pptx.shapes.ROUNDED_RECTANGLE, {
      x, y, w: 3.6, h: 2.2,
      fill: { color: WHITE },
      line: { color: DARK_INK, width: 2 },
      rectRadius: 0.12
    });

    slide.addShape(pptx.shapes.ROUNDED_RECTANGLE, {
      x: x + 0.15, y: y + 0.15, w: 3.3, h: 0.35,
      fill: { color: item.color },
      line: { color: DARK_INK, width: 1 },
      rectRadius: 0.08
    });
    slide.addText(item.layer.toUpperCase(), {
      x: x + 0.15, y: y + 0.15, w: 3.3, h: 0.35,
      fontSize: 9, bold: true, color: item.darkText ? DARK_INK : WHITE, align: 'center', valign: 'middle'
    });

    slide.addText(item.tech, {
      x: x + 0.2, y: y + 0.6, w: 3.2, h: 0.45,
      fontSize: 11, bold: true, color: ROYAL_BLUE
    });

    slide.addText(item.desc, {
      x: x + 0.2, y: y + 1.05, w: 3.2, h: 1.0,
      fontSize: 9, color: '444444', lineSpacingMultiple: 1.2
    });
  });

  slide.addNotes("Here is our production-ready tech stack. We chose React, Vite, and TypeScript for rapid responsiveness, coupled with native Web Speech API and an offline-resilient local storage engine.");
}

// ==========================================
// SLIDE 7: HACKATHON LIVE DEMO PROOF
// ==========================================
{
  const slide = pptx.addSlide();
  slide.background = { color: WARM_CREAM };
  addHeader(slide, "The 7-Step Hackathon Verification Scenario", "Live Demo");
  addFooter(slide, 7);

  // Big verification table
  const demoRows = [
    [
      { text: "Step", options: { bold: true, fill: { color: ROYAL_BLUE }, color: WHITE } },
      { text: "Spoken Statement / Action", options: { bold: true, fill: { color: ROYAL_BLUE }, color: WHITE } },
      { text: "AI Interpretation", options: { bold: true, fill: { color: ROYAL_BLUE }, color: WHITE } },
      { text: "Live Mathematical Outcome", options: { bold: true, fill: { color: BRIGHT_YELLOW }, color: DARK_INK } }
    ],
    [
      { text: "1. Sale", options: { bold: true } },
      { text: '"Aaj 1500 rupaye ki sale hui."' },
      { text: "Type: Sale | Amount: ₹1,500" },
      { text: "Daily Sales increased by ₹1,500", options: { bold: true, color: '008000' } }
    ],
    [
      { text: "2. Credit", options: { bold: true } },
      { text: '"Ramesh ne 500 rupaye udhaar liye."' },
      { text: "Credit Given to Ramesh: ₹500" },
      { text: "Ramesh Khata opened: Balance = ₹500", options: { bold: true, color: '008000' } }
    ],
    [
      { text: "3. Expense", options: { bold: true } },
      { text: '"Aaj 300 rupaye ka samaan kharida."' },
      { text: "Type: Operating Expense: ₹300" },
      { text: "Operating Expenses increased by ₹300", options: { bold: true, color: '008000' } }
    ],
    [
      { text: "4. Repayment", options: { bold: true } },
      { text: '"Ramesh ne 200 rupaye wapas diye."' },
      { text: "Payment Received: ₹200 from Ramesh" },
      { text: "Ramesh Balance: ₹500 - ₹200 = EXACTLY ₹300!", options: { bold: true, color: 'B22222' } }
    ],
    [
      { text: "5. Query", options: { bold: true } },
      { text: '"Aaj kitni sale hui aur kitna kharcha?"' },
      { text: "Calculates live sum from DB" },
      { text: "Assistant speaks live totals aloud", options: { bold: true } }
    ],
    [
      { text: "6. Reports", options: { bold: true } },
      { text: "Open visual reports" },
      { text: "Recharts daily & weekly cashflow" },
      { text: "Visual charts match database 100%", options: { bold: true } }
    ],
    [
      { text: "7. Ledger", options: { bold: true } },
      { text: "View Ramesh Customer Khata" },
      { text: "Timeline: ₹500 credit, ₹200 paid" },
      { text: "1-Click WhatsApp payment reminder", options: { bold: true, color: '008000' } }
    ]
  ];

  slide.addTable(demoRows, {
    x: 0.8, y: 1.8, w: 11.6, h: 4.8,
    colW: [1.4, 3.8, 3.4, 3.0],
    border: { color: DARK_INK, width: 1.5 },
    fontSize: 9.5,
    align: 'left',
    valign: 'middle'
  });

  slide.addNotes("Notice the mathematical precision in Step 4: Ramesh takes ₹500 credit, repays ₹200, and his balance updates to exactly ₹300 across the ledger, transaction log, and dashboard without discrepancies.");
}

// ==========================================
// SLIDE 8: MARKET OPPORTUNITY
// ==========================================
{
  const slide = pptx.addSlide();
  slide.background = { color: WARM_CREAM };
  addHeader(slide, "Market Opportunity: India's Unorganized Retail Giant", "Market Sizing");
  addFooter(slide, 8);

  const marketCards = [
    { level: "TAM (Total Addressable)", figure: "$1.1 Trillion", desc: "63.3 Million MSMEs across India; $1.1 Trillion retail market where 90% is unorganized cash & credit.", color: ROYAL_BLUE },
    { level: "SAM (Serviceable Addressable)", figure: "$240 Billion", desc: "35 Million Kiranas, neighborhood grocery stores, vegetable vendors, dairy booths & street food sellers.", color: DEEP_BLUE },
    { level: "SOM (Serviceable Obtainable)", figure: "$12 Billion", desc: "12 Million smartphone-enabled micro-retailers who already adopted UPI QR soundboxes on their counters.", color: NEON_LIME, darkText: true }
  ];

  marketCards.forEach((m, idx) => {
    const x = 0.8 + idx * 3.9;
    slide.addShape(pptx.shapes.ROUNDED_RECTANGLE, {
      x, y: 1.8, w: 3.6, h: 4.6,
      fill: { color: WHITE },
      line: { color: DARK_INK, width: 2.5 },
      rectRadius: 0.15
    });

    slide.addShape(pptx.shapes.ROUNDED_RECTANGLE, {
      x: x + 0.2, y: 2.1, w: 3.2, h: 0.45,
      fill: { color: m.color },
      line: { color: DARK_INK, width: 1.5 },
      rectRadius: 0.1
    });
    slide.addText(m.level.toUpperCase(), {
      x: x + 0.2, y: 2.1, w: 3.2, h: 0.45,
      fontSize: 10, bold: true, color: m.darkText ? DARK_INK : WHITE, align: 'center', valign: 'middle'
    });

    slide.addText(m.figure, {
      x: x + 0.2, y: 2.8, w: 3.2, h: 0.8,
      fontSize: 32, bold: true, color: ROYAL_BLUE, align: 'center'
    });

    slide.addText(m.desc, {
      x: x + 0.3, y: 3.8, w: 3.0, h: 2.2,
      fontSize: 11, color: '333333', lineSpacingMultiple: 1.3
    });
  });

  slide.addNotes("India has 63 million MSMEs. 85% of them already have a UPI soundbox on their counter. If UPI solved audio confirmation for payments, BoloHelp solves speech recording for the entire business.");
}

// ==========================================
// SLIDE 9: BUSINESS MODEL & MONETIZATION
// ==========================================
{
  const slide = pptx.addSlide();
  slide.background = { color: WARM_CREAM };
  addHeader(slide, "Monetization: Three High-Margin Revenue Streams", "Business Model");
  addFooter(slide, 9);

  const streams = [
    { title: "BoloHelp Pro SaaS", price: "₹99 / Month", points: ["Core voice ledger is free for adoption", "Pro unlocks automated WhatsApp debt recovery bots", "Multi-device staff sync & PDF GST tax exports", "High ROI: Recovers ₹10K lost credit for ₹99/mo"], color: BRIGHT_YELLOW },
    { title: "Merchant Credit Underwriting", price: "1 - 2% Origination", points: ["90% of micro-merchants lack formal bank credit", "BoloHelp verified cashflow creates alternative credit score", "Partnering with licensed NBFCs for working capital loans", "Zero balance sheet required for ₹50K credit lines"], color: MINT_TEAL },
    { title: "Hardware Soundbox SDK", price: "Licensing / Rev-Share", points: ["Licensing lightweight voice engine to POS soundbox makers", "Turning 1-way soundboxes into 2-way voice business terminals", "Pre-installed BoloHelp OS on merchant Android POS devices", "Partnerships with bank merchant acquirers"], color: ELECTRIC_PINK }
  ];

  streams.forEach((st, idx) => {
    const x = 0.8 + idx * 3.9;
    slide.addShape(pptx.shapes.ROUNDED_RECTANGLE, {
      x, y: 1.8, w: 3.6, h: 4.6,
      fill: { color: WHITE },
      line: { color: DARK_INK, width: 2.5 },
      rectRadius: 0.15
    });

    slide.addText(st.title, {
      x: x + 0.2, y: 2.1, w: 3.2, h: 0.4,
      fontSize: 13, bold: true, color: ROYAL_BLUE
    });

    slide.addText(st.price, {
      x: x + 0.2, y: 2.5, w: 3.2, h: 0.5,
      fontSize: 18, bold: true, color: DARK_INK
    });

    const pts = st.points.map(p => `• ${p}`).join("\n\n");
    slide.addText(pts, {
      x: x + 0.2, y: 3.1, w: 3.2, h: 3.1,
      fontSize: 10, color: '333333', lineSpacingMultiple: 1.2
    });
  });

  slide.addNotes("We monetize through a ₹99/month micro-SaaS tier, loan origination fees via NBFC lending partnerships based on verified oral khata records, and licensing our voice engine to POS hardware makers.");
}

// ==========================================
// SLIDE 10: COMPETITIVE MOAT
// ==========================================
{
  const slide = pptx.addSlide();
  slide.background = { color: WARM_CREAM };
  addHeader(slide, "Competitive Advantage: Why BoloHelp Wins the Counter", "Competitive Moat");
  addFooter(slide, 10);

  // Left card: Matrix
  slide.addShape(pptx.shapes.ROUNDED_RECTANGLE, {
    x: 0.8, y: 1.8, w: 5.6, h: 4.7,
    fill: { color: WHITE },
    line: { color: DARK_INK, width: 2.5 },
    rectRadius: 0.15
  });
  slide.addText("2x2 Positioning Landscape", {
    x: 1.1, y: 2.0, w: 5.0, h: 0.4,
    fontSize: 14, bold: true, color: ROYAL_BLUE
  });
  slide.addText("• High Typing / Complex Accounting:\nTally, Marg ERP, Busy Accounting\n\n• High Typing / Simple Ledger:\nKhatabook, OkCredit, PayTM Business\n\n• Voice-First / Zero Accounting Intelligence:\nGoogle Assistant, Siri, Alexa (No 'Khata' concept)\n\n• VOICE-FIRST + INTUITIVE KIRANA OS:\n⭐ BOLOHELP (Uncontested Top-Right Quadrant)", {
    x: 1.1, y: 2.5, w: 5.0, h: 3.7,
    fontSize: 11, color: '222222', lineSpacingMultiple: 1.3
  });

  // Right card: 4 Moats
  slide.addShape(pptx.shapes.ROUNDED_RECTANGLE, {
    x: 6.8, y: 1.8, w: 5.6, h: 4.7,
    fill: { color: WHITE },
    line: { color: DARK_INK, width: 2.5 },
    rectRadius: 0.15
  });
  slide.addText("Our 4 Unfair Advantages", {
    x: 7.1, y: 2.0, w: 5.0, h: 0.4,
    fontSize: 14, bold: true, color: ROYAL_BLUE
  });
  const moats = [
    "1. Zero Cognitive Friction: Shopkeeper never has to look down or type numbers while talking to customers.",
    "2. Proprietary Vernacular Mapping: Robust parsing of colloquial Indic number words and mixed Hinglish idioms.",
    "3. High-Trust Audio Confirmation: Verbal feedback loop ensures the merchant trusts every record without squinting at screens.",
    "4. WhatsApp Viral Loop: Direct pre-filled payment reminders on WhatsApp accelerate peer merchant adoption."
  ];
  slide.addText(moats.join("\n\n"), {
    x: 7.1, y: 2.5, w: 5.0, h: 3.8,
    fontSize: 10.5, color: '333333', lineSpacingMultiple: 1.2
  });

  slide.addNotes("Generic accounting software demands that the shopkeeper become a data entry clerk. Siri and Alexa don't know what 'Udhaar' means. BoloHelp sits uniquely at the intersection.");
}

// ==========================================
// SLIDE 11: ROADMAP
// ==========================================
{
  const slide = pptx.addSlide();
  slide.background = { color: WARM_CREAM };
  addHeader(slide, "Future Product Roadmap: From App to Ubiquitous Voice OS", "Roadmap");
  addFooter(slide, 11);

  const quarters = [
    { q: "Q1 2026 (Live Now)", title: "Core Voice Web PWA", desc: "• 6 Indian Languages\n• Offline Local Tenant Storage\n• 7-Step Hackathon Workflow\n• 1-Click WhatsApp Reminders", color: NEON_LIME, darkText: true },
    { q: "Q2 2026", title: "WhatsApp Voice Bot", desc: "• Send WhatsApp voice note to record sales\n• Automated daily P&L summaries on WhatsApp\n• Multi-staff audio logging", color: BRIGHT_YELLOW, darkText: true },
    { q: "Q3 2026", title: "Smart Soundbox 2-Way", desc: "• 2-way microphone integration with POS soundboxes\n• Tap soundbox button to record cash sales\n• Audio daily reconciliation", color: MINT_TEAL, darkText: true },
    { q: "Q4 2026", title: "Kirana Micro-Lending", desc: "• Alternate credit scoring from oral khata records\n• Instant ₹20K-₹1L inventory credit via NBFC partners\n• Auto-repayment via UPI", color: ELECTRIC_PINK }
  ];

  quarters.forEach((q, idx) => {
    const x = 0.8 + idx * 2.95;
    slide.addShape(pptx.shapes.ROUNDED_RECTANGLE, {
      x, y: 1.8, w: 2.75, h: 4.6,
      fill: { color: WHITE },
      line: { color: DARK_INK, width: 2 },
      rectRadius: 0.15
    });

    slide.addShape(pptx.shapes.ROUNDED_RECTANGLE, {
      x: x + 0.15, y: 2.05, w: 2.45, h: 0.45,
      fill: { color: q.color },
      line: { color: DARK_INK, width: 1.5 },
      rectRadius: 0.1
    });
    slide.addText(q.q, {
      x: x + 0.15, y: 2.05, w: 2.45, h: 0.45,
      fontSize: 9, bold: true, color: q.darkText ? DARK_INK : WHITE, align: 'center', valign: 'middle'
    });

    slide.addText(q.title, {
      x: x + 0.15, y: 2.7, w: 2.45, h: 0.5,
      fontSize: 12, bold: true, color: ROYAL_BLUE, align: 'center'
    });

    slide.addText(q.desc, {
      x: x + 0.15, y: 3.3, w: 2.45, h: 2.8,
      fontSize: 9.5, color: '333333', lineSpacingMultiple: 1.3
    });
  });

  slide.addNotes("Our live PWA is step one. Next, we bring BoloHelp directly into WhatsApp voice notes, integrate into counter soundbox hardware, and unlock alternate credit for underbanked shopkeepers.");
}

// ==========================================
// SLIDE 12: THE VISION & CLOSING
// ==========================================
{
  const slide = pptx.addSlide();
  slide.background = { color: ROYAL_BLUE };

  // Inner card
  slide.addShape(pptx.shapes.ROUNDED_RECTANGLE, {
    x: 1.0, y: 1.0, w: 11.33, h: 5.5,
    fill: { color: WHITE },
    line: { color: BRIGHT_YELLOW, width: 4 },
    rectRadius: 0.2
  });

  slide.addText("BoloHelp", {
    x: 1.5, y: 1.5, w: 10.3, h: 0.8,
    fontSize: 44, bold: true, color: ROYAL_BLUE, align: 'center', fontFace: 'Trebuchet MS'
  });

  slide.addText('"Aap Bolo, BoloHelp Sambhale!"', {
    x: 1.5, y: 2.3, w: 10.3, h: 0.6,
    fontSize: 22, bold: true, color: DEEP_BLUE, align: 'center', italic: true
  });

  slide.addText("Bringing Financial Dignity and Digital Inclusion to Every Indian Shopkeeper.\nBecause technology must adapt to the way hardworking people speak — not the other way around.", {
    x: 2.0, y: 3.0, w: 9.3, h: 0.9,
    fontSize: 13, color: '444444', align: 'center', lineSpacingMultiple: 1.2
  });

  // Action Pills
  slide.addShape(pptx.shapes.ROUNDED_RECTANGLE, {
    x: 2.2, y: 4.1, w: 4.2, h: 0.7,
    fill: { color: BRIGHT_YELLOW },
    line: { color: DARK_INK, width: 2 },
    rectRadius: 0.15
  });
  slide.addText("TRY LIVE APP: http://127.0.0.1:5173", {
    x: 2.2, y: 4.1, w: 4.2, h: 0.7,
    fontSize: 12, bold: true, color: DARK_INK, align: 'center', valign: 'middle'
  });

  slide.addShape(pptx.shapes.ROUNDED_RECTANGLE, {
    x: 6.9, y: 4.1, w: 4.2, h: 0.7,
    fill: { color: NEON_LIME },
    line: { color: DARK_INK, width: 2 },
    rectRadius: 0.15
  });
  slide.addText("OPEN 7-STEP DEMO IN NAVBAR", {
    x: 6.9, y: 4.1, w: 4.2, h: 0.7,
    fontSize: 12, bold: true, color: DARK_INK, align: 'center', valign: 'middle'
  });

  slide.addText("Thank You, Judges! We are ready for Q&A.", {
    x: 1.5, y: 5.2, w: 10.3, h: 0.5,
    fontSize: 16, bold: true, color: ROYAL_BLUE, align: 'center'
  });

  slide.addNotes("Thank you, esteemed judges. BoloHelp is built for the backbone of India's retail economy. The entire application is running live and ready for you to try. We would love to take your questions!");
}

// Generate files in project dir and artifact dir
const projectFilePath = path.join(__dirname, 'BoloHelp_Hackathon_PitchDeck.pptx');
const artifactFilePath = 'C:\\Users\\Nikhil\\.gemini\\antigravity\\brain\\f5527d1f-bef4-492c-83e7-40482b416e8a\\BoloHelp_Hackathon_PitchDeck.pptx';

pptx.writeFile({ fileName: projectFilePath })
  .then(() => {
    console.log(`✓ PowerPoint saved to project folder: ${projectFilePath}`);
    // Copy to artifact folder
    fs.copyFileSync(projectFilePath, artifactFilePath);
    console.log(`✓ PowerPoint copied to artifact folder: ${artifactFilePath}`);
  })
  .catch(err => {
    console.error("Error generating PPTX:", err);
    process.exit(1);
  });
