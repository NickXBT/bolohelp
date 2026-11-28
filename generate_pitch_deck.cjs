const pptxgen = require('pptxgenjs');
const fs = require('fs');
const path = require('path');

const pptx = new pptxgen();
// Define authentic widescreen 16:9 canvas (13.333 in x 7.5 in)
pptx.defineLayout({ name: 'WIDE_16_9', width: 13.333, height: 7.5 });
pptx.layout = 'WIDE_16_9';

// Brand Color Palette (HEX without # for pptxgenjs)
const ROYAL_BLUE = '173FA8';
const DEEP_BLUE = '102D7A';
const BRIGHT_YELLOW = 'FFD928';
const WARM_CREAM = 'FFF2CF';
const NEON_LIME = 'B5F529';
const MINT_TEAL = '20CFA0';
const ELECTRIC_PINK = 'EC70C8';
const DARK_INK = '151515';
const WHITE = 'FFFFFF';
const LIGHT_GRAY = 'F8F9FA';
const MUTED_TEXT = '555555';

// Helper: Standardized Header (fits within Y 0.4 to 1.4, X 0.8 to 12.5)
function addHeader(slide, title, category) {
  // Category Pill
  slide.addShape(pptx.shapes.ROUNDED_RECTANGLE, {
    x: 0.8, y: 0.4, w: 2.6, h: 0.35,
    fill: { color: BRIGHT_YELLOW },
    line: { color: DARK_INK, width: 1.5 },
    rectRadius: 0.12
  });
  slide.addText(category.toUpperCase(), {
    x: 0.8, y: 0.4, w: 2.6, h: 0.35,
    fontSize: 9, bold: true, color: DARK_INK, align: 'center', valign: 'middle', fontFace: 'Arial'
  });

  // Hackathon Tag on top right
  slide.addText("Scaler × Wispr • India Runs on Voice", {
    x: 7.5, y: 0.4, w: 5.0, h: 0.35,
    fontSize: 9, bold: true, color: DEEP_BLUE, align: 'right', fontFace: 'Arial'
  });

  // Slide Title
  slide.addText(title, {
    x: 0.8, y: 0.82, w: 11.7, h: 0.65,
    fontSize: 22, bold: true, color: ROYAL_BLUE, fontFace: 'Trebuchet MS'
  });
}

// Helper: Standardized Footer (strictly placed at Y 6.9, leaves safety margin)
function addFooter(slide, slideNum) {
  slide.addShape(pptx.shapes.LINE, {
    x: 0.8, y: 6.8, w: 11.7, h: 0,
    line: { color: 'D0D5DD', width: 1 }
  });
  slide.addText("BoloHelp • Aap Bolo, BoloHelp Sambhale! • https://bolohelp.vercel.app/", {
    x: 0.8, y: 6.9, w: 9.0, h: 0.35,
    fontSize: 9, color: MUTED_TEXT, fontFace: 'Arial'
  });
  slide.addText(`${slideNum} / 12`, {
    x: 10.8, y: 6.9, w: 1.7, h: 0.35,
    fontSize: 10, bold: true, color: ROYAL_BLUE, align: 'right', fontFace: 'Arial'
  });
}

// ==========================================
// SLIDE 1: TITLE / COVER SLIDE
// ==========================================
{
  const slide = pptx.addSlide();
  slide.background = { color: WARM_CREAM };

  // Main Enclosing Canvas Card
  slide.addShape(pptx.shapes.ROUNDED_RECTANGLE, {
    x: 0.8, y: 0.8, w: 11.733, h: 5.9,
    fill: { color: WHITE },
    line: { color: DARK_INK, width: 2.5 },
    rectRadius: 0.18
  });

  // Hackathon Badge Pill
  slide.addShape(pptx.shapes.ROUNDED_RECTANGLE, {
    x: 1.3, y: 1.25, w: 5.6, h: 0.45,
    fill: { color: BRIGHT_YELLOW },
    line: { color: DARK_INK, width: 1.5 },
    rectRadius: 0.1
  });
  slide.addText("SCALER × WISPR HACKATHON • INDIA RUNS ON VOICE", {
    x: 1.3, y: 1.25, w: 5.6, h: 0.45,
    fontSize: 9.5, bold: true, color: DARK_INK, align: 'center', valign: 'middle'
  });

  // App Name
  slide.addText("BoloHelp", {
    x: 1.3, y: 1.85, w: 6.5, h: 0.95,
    fontSize: 50, bold: true, color: ROYAL_BLUE, fontFace: 'Trebuchet MS'
  });

  // Tagline
  slide.addText('"Aap Bolo, BoloHelp Sambhale!"', {
    x: 1.3, y: 2.85, w: 6.5, h: 0.5,
    fontSize: 20, bold: true, color: DEEP_BLUE, italic: true
  });

  // Subtitle / Mission Statement
  slide.addText("The Voice-First AI Khata & Business Assistant for India's 63M Small Merchants.\nNo forms. No typing. No accounting jargon. Just speak your business.", {
    x: 1.3, y: 3.45, w: 6.5, h: 0.9,
    fontSize: 12, color: '333333', lineSpacingMultiple: 1.25
  });

  // Action / Demo URL Pills
  slide.addShape(pptx.shapes.ROUNDED_RECTANGLE, {
    x: 1.3, y: 4.6, w: 3.4, h: 0.55,
    fill: { color: NEON_LIME },
    line: { color: DARK_INK, width: 1.5 },
    rectRadius: 0.12
  });
  slide.addText("🌐 bolohelp.vercel.app", {
    x: 1.3, y: 4.6, w: 3.4, h: 0.55,
    fontSize: 11, bold: true, color: DARK_INK, align: 'center', valign: 'middle'
  });

  slide.addShape(pptx.shapes.ROUNDED_RECTANGLE, {
    x: 4.9, y: 4.6, w: 2.9, h: 0.55,
    fill: { color: MINT_TEAL },
    line: { color: DARK_INK, width: 1.5 },
    rectRadius: 0.12
  });
  slide.addText("⚡ Wispr Flow Enabled", {
    x: 4.9, y: 4.6, w: 2.9, h: 0.55,
    fontSize: 11, bold: true, color: DARK_INK, align: 'center', valign: 'middle'
  });

  slide.addText("GitHub: github.com/NickXBT/bolohelp", {
    x: 1.3, y: 5.4, w: 6.5, h: 0.35,
    fontSize: 10, color: MUTED_TEXT, bold: true
  });

  // Right Side Feature Highlight Card
  slide.addShape(pptx.shapes.ROUNDED_RECTANGLE, {
    x: 8.3, y: 1.25, w: 3.8, h: 4.9,
    fill: { color: WARM_CREAM },
    line: { color: DARK_INK, width: 2 },
    rectRadius: 0.15
  });

  slide.addText("🎙️ BUILT FOR BHARAT", {
    x: 8.3, y: 1.5, w: 3.8, h: 0.4,
    fontSize: 13, bold: true, color: ROYAL_BLUE, align: 'center'
  });

  const coverBullets = [
    "• Wispr Flow Speech Engine Context",
    "• 6 Indian Languages (Hindi, Marathi, Telugu, Tamil, Hinglish, English)",
    "• Professional Male Voice Audio Feedback",
    "• Instant Khata Math (Sale, Credit, Return)",
    "• 1-Click WhatsApp Payment Reminders",
    "• 100% Offline-First Local Data Storage",
    "• Zero Accounting Training Needed"
  ];
  slide.addText(coverBullets.join("\n\n"), {
    x: 8.6, y: 2.05, w: 3.2, h: 3.8,
    fontSize: 10, color: DARK_INK, bold: true, lineSpacingMultiple: 1.15
  });

  slide.addNotes("Judges, welcome to BoloHelp! Built for the Scaler & Wispr 'India Runs on Voice' hackathon. Shopkeepers don't think in accounting ledgers. They speak. BoloHelp turns everyday speech into an infallible digital ledger.");
}

// ==========================================
// SLIDE 2: THE PROBLEM
// ==========================================
{
  const slide = pptx.addSlide();
  slide.background = { color: WARM_CREAM };
  addHeader(slide, "The 63 Million Notebook Crisis: Chaos on the Counter", "The Problem");
  addFooter(slide, 2);

  const cards = [
    {
      title: "Lost Credit (Udhaar)",
      val: "₹1.2 Lakh / Year",
      desc: "Kirana shopkeepers lose up to ₹1.2 Lakh annually from forgotten oral credit, missing dairy pages, and untracked customer chits on busy counters.",
      icon: "📉",
      pillBg: ELECTRIC_PINK,
      pillText: WHITE
    },
    {
      title: "The Evening Tax",
      val: "60 Mins / Night",
      desc: "After a grueling 14-hour workday, tired shopkeepers spend an exhausting hour tallying calculator receipts, scratched paper notes, and mental accounts.",
      icon: "⏳",
      pillBg: BRIGHT_YELLOW,
      pillText: DARK_INK
    },
    {
      title: "Tech Intimidation",
      val: "82% Drop-off",
      desc: "Existing bookkeeping apps (Tally, Vyapar, Khatabook) force shopkeepers to type on small screens, browse nested menus, and understand formal accounting jargon.",
      icon: "📱",
      pillBg: NEON_LIME,
      pillText: DARK_INK
    }
  ];

  cards.forEach((c, idx) => {
    const x = 0.8 + idx * 3.97;
    // Card background
    slide.addShape(pptx.shapes.ROUNDED_RECTANGLE, {
      x, y: 1.6, w: 3.75, h: 4.9,
      fill: { color: WHITE },
      line: { color: DARK_INK, width: 2 },
      rectRadius: 0.15
    });

    // Pill header
    slide.addShape(pptx.shapes.ROUNDED_RECTANGLE, {
      x: x + 0.2, y: 1.85, w: 3.35, h: 0.45,
      fill: { color: c.pillBg },
      line: { color: DARK_INK, width: 1.2 },
      rectRadius: 0.1
    });
    slide.addText(`${c.icon} ${c.title}`, {
      x: x + 0.2, y: 1.85, w: 3.35, h: 0.45,
      fontSize: 10.5, bold: true, color: c.pillText, align: 'center', valign: 'middle'
    });

    // Metric figure
    slide.addText(c.val, {
      x: x + 0.2, y: 2.5, w: 3.35, h: 0.7,
      fontSize: 22, bold: true, color: ROYAL_BLUE, align: 'center'
    });

    // Description
    slide.addText(c.desc, {
      x: x + 0.25, y: 3.3, w: 3.25, h: 2.9,
      fontSize: 11, color: '333333', lineSpacingMultiple: 1.3
    });
  });

  slide.addNotes("India's 63 million MSMEs contribute 30% of our GDP, but 90% run on paper notebooks. Shopkeepers lose huge sums simply because manual tracking is friction-heavy during peak shop hours.");
}

// ==========================================
// SLIDE 3: MARKET VOID / COMPARISON
// ==========================================
{
  const slide = pptx.addSlide();
  slide.background = { color: WARM_CREAM };
  addHeader(slide, "Why Current Digital Ledgers Fail Bharat's Counter", "Market Void");
  addFooter(slide, 3);

  const rows = [
    [
      { text: "Dimension", options: { bold: true, fill: { color: ROYAL_BLUE }, color: WHITE } },
      { text: "Legacy Software (Tally, Vyapar)", options: { bold: true, fill: { color: ROYAL_BLUE }, color: WHITE } },
      { text: "Digital Khatas (Khatabook)", options: { bold: true, fill: { color: ROYAL_BLUE }, color: WHITE } },
      { text: "BOLOHELP (Voice-First OS)", options: { bold: true, fill: { color: BRIGHT_YELLOW }, color: DARK_INK } }
    ],
    [
      { text: "Primary Input", options: { bold: true } },
      { text: "Keyboard & Mouse form fields" },
      { text: "Screen typing & keypad taps" },
      { text: "100% Spoken Natural Voice", options: { bold: true, color: ROYAL_BLUE } }
    ],
    [
      { text: "Mental Model", options: { bold: true } },
      { text: "Double-Entry Bookkeeping" },
      { text: "Debit / Credit ledger columns" },
      { text: "Conversational Cashier Assistant", options: { bold: true, color: ROYAL_BLUE } }
    ],
    [
      { text: "Vernacular Speech", options: { bold: true } },
      { text: "English accounting terms" },
      { text: "Translated menu labels only" },
      { text: "6 Indian Languages & Mixed Hinglish", options: { bold: true, color: ROYAL_BLUE } }
    ],
    [
      { text: "Feedback Loop", options: { bold: true } },
      { text: "Silent software dialogs" },
      { text: "Silent UI confirmation toast" },
      { text: "Spoken Indian Male Audio Voice", options: { bold: true, color: ROYAL_BLUE } }
    ],
    [
      { text: "Speech Engine", options: { bold: true } },
      { text: "None" },
      { text: "Dictation field plugin" },
      { text: "Wispr Flow Context Architecture", options: { bold: true, color: ROYAL_BLUE } }
    ],
    [
      { text: "Connectivity", options: { bold: true } },
      { text: "Server sync required" },
      { text: "Cloud dependency" },
      { text: "Instant Offline Tenant Storage", options: { bold: true, color: ROYAL_BLUE } }
    ]
  ];

  slide.addTable(rows, {
    x: 0.8, y: 1.6, w: 11.733, h: 4.9,
    colW: [2.1, 3.1, 3.1, 3.433],
    border: { color: DARK_INK, width: 1.2 },
    fontSize: 10,
    align: 'left',
    valign: 'middle'
  });

  slide.addNotes("Digital khatas merely took the paper book and turned it into phone forms. BoloHelp removes the screen barrier entirely. The counter clerk speaks like they talk to a human.");
}

// ==========================================
// SLIDE 4: THE SOLUTION
// ==========================================
{
  const slide = pptx.addSlide();
  slide.background = { color: WARM_CREAM };
  addHeader(slide, "BoloHelp: Speak It, Hear It, Done", "The Solution");
  addFooter(slide, 4);

  const steps = [
    {
      step: "STEP 1",
      title: "Tap Mic & Speak",
      desc: 'The merchant taps the large yellow microphone and talks naturally in any Indian language:\n\n• "Aaj 1500 rupaye ki sale hui."\n• "Ramesh ne 500 udhaar liye."',
      color: WARM_CREAM,
      badgeBg: ROYAL_BLUE,
      badgeText: WHITE
    },
    {
      step: "STEP 2",
      title: "AI Understands & Confirms",
      desc: "Our engine extracts Transaction Type, Amount, and Customer Name in real time. It confirms verbally with a clear, respectful Indian male voice.",
      color: BRIGHT_YELLOW,
      badgeBg: DARK_INK,
      badgeText: WHITE
    },
    {
      step: "STEP 3",
      title: "Ledger Updates & Syncs",
      desc: "With 1 tap or audio consent, the record is stored locally. Customer balances, daily cashflow, and graphical reports update instantaneously.",
      color: NEON_LIME,
      badgeBg: ROYAL_BLUE,
      badgeText: WHITE
    }
  ];

  steps.forEach((s, idx) => {
    const x = 0.8 + idx * 3.97;
    slide.addShape(pptx.shapes.ROUNDED_RECTANGLE, {
      x, y: 1.6, w: 3.75, h: 4.9,
      fill: { color: WHITE },
      line: { color: DARK_INK, width: 2 },
      rectRadius: 0.15
    });

    slide.addShape(pptx.shapes.ROUNDED_RECTANGLE, {
      x: x + 0.2, y: 1.85, w: 3.35, h: 0.45,
      fill: { color: s.badgeBg },
      line: { color: DARK_INK, width: 1.2 },
      rectRadius: 0.1
    });
    slide.addText(s.step, {
      x: x + 0.2, y: 1.85, w: 3.35, h: 0.45,
      fontSize: 10, bold: true, color: s.badgeText, align: 'center', valign: 'middle'
    });

    slide.addText(s.title, {
      x: x + 0.2, y: 2.5, w: 3.35, h: 0.5,
      fontSize: 14, bold: true, color: ROYAL_BLUE, align: 'center'
    });

    slide.addText(s.desc, {
      x: x + 0.25, y: 3.15, w: 3.25, h: 3.1,
      fontSize: 10.5, color: '333333', lineSpacingMultiple: 1.25
    });
  });

  slide.addNotes("Three intuitive steps: Speak, Hear, Done. The merchant doesn't need to look at the screen. The spoken male voice confirmation creates immediate certainty on the counter.");
}

// ==========================================
// SLIDE 5: AI ENGINE & WISPR FLOW
// ==========================================
{
  const slide = pptx.addSlide();
  slide.background = { color: WARM_CREAM };
  addHeader(slide, "Voice AI Engine & Wispr Flow Integration Architecture", "Voice Engine");
  addFooter(slide, 5);

  // Left card: Wispr Flow Integration
  slide.addShape(pptx.shapes.ROUNDED_RECTANGLE, {
    x: 0.8, y: 1.6, w: 5.7, h: 4.9,
    fill: { color: WHITE },
    line: { color: DARK_INK, width: 2 },
    rectRadius: 0.15
  });

  slide.addShape(pptx.shapes.ROUNDED_RECTANGLE, {
    x: 1.0, y: 1.85, w: 5.3, h: 0.45,
    fill: { color: BRIGHT_YELLOW },
    line: { color: DARK_INK, width: 1.2 },
    rectRadius: 0.1
  });
  slide.addText("⚡ WISPR FLOW ARCHITECTURE", {
    x: 1.0, y: 1.85, w: 5.3, h: 0.45,
    fontSize: 10, bold: true, color: DARK_INK, align: 'center', valign: 'middle'
  });

  const wisprPoints = [
    "• Context-Aware Voice Dictation: Designed to connect to Wispr Flow's contextual speech recognition endpoint.",
    "• Structured Request Schema: Passes app context ({ app: { type: 'fintech_khata' } }), custom shop dictionary, and conversation buffer.",
    "• Zero-Latency Indian English & Dialects: Transcribes high-speed vernacular voice without awkward punctuation stops.",
    "• Dual Engine Redundancy: Seamlessly switches between Wispr Flow API and native Web Speech API if internet drops."
  ];
  slide.addText(wisprPoints.join("\n\n"), {
    x: 1.05, y: 2.45, w: 5.2, h: 3.8,
    fontSize: 10, color: '222222', lineSpacingMultiple: 1.2
  });

  // Right card: NLP & Indic Language Processing
  slide.addShape(pptx.shapes.ROUNDED_RECTANGLE, {
    x: 6.833, y: 1.6, w: 5.7, h: 4.9,
    fill: { color: WHITE },
    line: { color: DARK_INK, width: 2 },
    rectRadius: 0.15
  });

  slide.addShape(pptx.shapes.ROUNDED_RECTANGLE, {
    x: 7.033, y: 1.85, w: 5.3, h: 0.45,
    fill: { color: NEON_LIME },
    line: { color: DARK_INK, width: 1.2 },
    rectRadius: 0.1
  });
  slide.addText("🌐 VERNACULAR INDIC NLP & TTS", {
    x: 7.033, y: 1.85, w: 5.3, h: 0.45,
    fontSize: 10, bold: true, color: DARK_INK, align: 'center', valign: 'middle'
  });

  const nlpPoints = [
    "• Colloquial Indic Numerals: Interprets 'Pandra Sau' (1500), 'Dhai Hazaar' (2500), Devanagari digits (१५००) & spoken amounts.",
    "• Semantic Entity Extraction: Extracts customer names ('Ramesh ne 500 diye' -> Customer: Ramesh, Amt: 500, Type: Repayment).",
    "• 6 Supported Commercial Locales: Hindi, Marathi, Telugu, Tamil, English, and Mixed Hinglish.",
    "• Male Baritone Confirmation: SpeechSynthesis tuned with pitch=0.90, rate=0.96 for clear, authoritative counter audio."
  ];
  slide.addText(nlpPoints.join("\n\n"), {
    x: 7.083, y: 2.45, w: 5.2, h: 3.8,
    fontSize: 10, color: '222222', lineSpacingMultiple: 1.2
  });

  slide.addNotes("We built BoloHelp to directly leverage Wispr Flow's superior speech understanding, backed by custom vernacular NLP tailored for Indian counter trade.");
}

// ==========================================
// SLIDE 6: ENGINEERING TECH STACK
// ==========================================
{
  const slide = pptx.addSlide();
  slide.background = { color: WARM_CREAM };
  addHeader(slide, "Engineering Architecture & Complete Tech Stack", "Tech Stack");
  addFooter(slide, 6);

  const stackItems = [
    { layer: "Frontend Framework", tech: "React 19 + TypeScript + Vite 8", desc: "Sub-second hot-reloads, zero bundle bloat, responsive PWA architecture.", color: ROYAL_BLUE, textCol: WHITE },
    { layer: "Voice Recognition", tech: "Wispr Flow Context + Web Speech", desc: "Real-time speech transcription mapped to Indian dialect locales.", color: BRIGHT_YELLOW, textCol: DARK_INK },
    { layer: "Voice Synthesis (TTS)", tech: "Indian Male Baritone Voice Engine", desc: "Prioritizes Indian English/Hindi male voices (Ravi/Hemant) at 0.90 pitch.", color: MINT_TEAL, textCol: DARK_INK },
    { layer: "Persistence Layer", tech: "Local Tenant Storage (Offline First)", desc: "Isolated per-user khata records, instant reads/writes with zero cloud lag.", color: NEON_LIME, textCol: DARK_INK },
    { layer: "Data Visualizations", tech: "Recharts 2.x Dynamic Graphs", desc: "Interactive 7-day revenue, operating expense bars, and cashflow pie charts.", color: ELECTRIC_PINK, textCol: WHITE },
    { layer: "Styling & Aesthetics", tech: "Tailwind CSS + Handcrafted Doodly CSS", desc: "Sketchbook borders (2.5px), playful stickers, offset drop-shadows.", color: DEEP_BLUE, textCol: WHITE }
  ];

  stackItems.forEach((item, idx) => {
    const row = Math.floor(idx / 3);
    const col = idx % 3;
    const x = 0.8 + col * 3.97;
    const y = 1.6 + row * 2.5;

    slide.addShape(pptx.shapes.ROUNDED_RECTANGLE, {
      x, y, w: 3.75, h: 2.3,
      fill: { color: WHITE },
      line: { color: DARK_INK, width: 2 },
      rectRadius: 0.12
    });

    slide.addShape(pptx.shapes.ROUNDED_RECTANGLE, {
      x: x + 0.15, y: y + 0.15, w: 3.45, h: 0.35,
      fill: { color: item.color },
      line: { color: DARK_INK, width: 1 },
      rectRadius: 0.08
    });
    slide.addText(item.layer.toUpperCase(), {
      x: x + 0.15, y: y + 0.15, w: 3.45, h: 0.35,
      fontSize: 9, bold: true, color: item.textCol, align: 'center', valign: 'middle'
    });

    slide.addText(item.tech, {
      x: x + 0.2, y: y + 0.58, w: 3.35, h: 0.45,
      fontSize: 11, bold: true, color: ROYAL_BLUE
    });

    slide.addText(item.desc, {
      x: x + 0.2, y: y + 1.05, w: 3.35, h: 1.1,
      fontSize: 9.5, color: '444444', lineSpacingMultiple: 1.2
    });
  });

  slide.addNotes("Modern frontend engineering meets battle-tested audio APIs. The app compiles in under 3 seconds and is 100% responsive across mobile and desktop devices.");
}

// ==========================================
// SLIDE 7: HACKATHON LIVE DEMO PROOF
// ==========================================
{
  const slide = pptx.addSlide();
  slide.background = { color: WARM_CREAM };
  addHeader(slide, "The 7-Step Hackathon Verification Proof", "Live Demo");
  addFooter(slide, 7);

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
      { text: "Credit to Ramesh: ₹500" },
      { text: "Ramesh Khata: Balance = ₹500", options: { bold: true, color: '008000' } }
    ],
    [
      { text: "3. Expense", options: { bold: true } },
      { text: '"Aaj 300 rupaye ka samaan kharida."' },
      { text: "Type: Operating Expense: ₹300" },
      { text: "Operating Expenses increased by ₹300", options: { bold: true, color: '008000' } }
    ],
    [
      { text: "4. Repay", options: { bold: true } },
      { text: '"Ramesh ne 200 rupaye wapas diye."' },
      { text: "Payment Received: ₹200 from Ramesh" },
      { text: "Ramesh Balance: ₹500 - ₹200 = EXACTLY ₹300!", options: { bold: true, color: 'B22222' } }
    ],
    [
      { text: "5. Query", options: { bold: true } },
      { text: '"Aaj kitni sale hui aur kitna kharcha?"' },
      { text: "Aggregates live sums from DB" },
      { text: "Assistant speaks net numbers aloud", options: { bold: true } }
    ],
    [
      { text: "6. Reports", options: { bold: true } },
      { text: "Open visual analytics tab" },
      { text: "Recharts daily sales & expense trends" },
      { text: "Visual charts match database 100%", options: { bold: true } }
    ],
    [
      { text: "7. Ledger", options: { bold: true } },
      { text: "Open Customer Khata modal" },
      { text: "Audit log: ₹500 credit, ₹200 paid" },
      { text: "1-Click WhatsApp payment reminder", options: { bold: true, color: '008000' } }
    ]
  ];

  slide.addTable(demoRows, {
    x: 0.8, y: 1.6, w: 11.733, h: 4.9,
    colW: [1.3, 3.8, 3.4, 3.233],
    border: { color: DARK_INK, width: 1.2 },
    fontSize: 9.5,
    align: 'left',
    valign: 'middle'
  });

  slide.addNotes("Judges, notice Step 4: Ramesh takes ₹500 credit and repays ₹200. His balance is updated to exactly ₹300 across all cards and ledgers with zero discrepancy.");
}

// ==========================================
// SLIDE 8: MARKET OPPORTUNITY
// ==========================================
{
  const slide = pptx.addSlide();
  slide.background = { color: WARM_CREAM };
  addHeader(slide, "Market Sizing: India's $1.1T Unorganized Retail Giant", "Market Opportunity");
  addFooter(slide, 8);

  const marketCards = [
    {
      level: "TAM (Total Addressable)",
      figure: "$1.1 Trillion",
      desc: "63.3 Million MSMEs across India. Over 90% of India's retail remains unorganized cash and informal credit.",
      pillBg: ROYAL_BLUE,
      pillText: WHITE
    },
    {
      level: "SAM (Serviceable Addressable)",
      figure: "$240 Billion",
      desc: "35 Million Kiranas, neighborhood grocery stores, vegetable vendors, milk booths, and tea stalls.",
      pillBg: DEEP_BLUE,
      pillText: WHITE
    },
    {
      level: "SOM (Serviceable Obtainable)",
      figure: "$12 Billion",
      desc: "12 Million smartphone-equipped merchants who have already embraced UPI QR soundboxes on their counters.",
      pillBg: NEON_LIME,
      pillText: DARK_INK
    }
  ];

  marketCards.forEach((m, idx) => {
    const x = 0.8 + idx * 3.97;
    slide.addShape(pptx.shapes.ROUNDED_RECTANGLE, {
      x, y: 1.6, w: 3.75, h: 4.9,
      fill: { color: WHITE },
      line: { color: DARK_INK, width: 2 },
      rectRadius: 0.15
    });

    slide.addShape(pptx.shapes.ROUNDED_RECTANGLE, {
      x: x + 0.2, y: 1.85, w: 3.35, h: 0.45,
      fill: { color: m.pillBg },
      line: { color: DARK_INK, width: 1.2 },
      rectRadius: 0.1
    });
    slide.addText(m.level.toUpperCase(), {
      x: x + 0.2, y: 1.85, w: 3.35, h: 0.45,
      fontSize: 9.5, bold: true, color: m.pillText, align: 'center', valign: 'middle'
    });

    slide.addText(m.figure, {
      x: x + 0.2, y: 2.55, w: 3.35, h: 0.75,
      fontSize: 32, bold: true, color: ROYAL_BLUE, align: 'center'
    });

    slide.addText(m.desc, {
      x: x + 0.25, y: 3.45, w: 3.25, h: 2.8,
      fontSize: 11, color: '333333', lineSpacingMultiple: 1.3
    });
  });

  slide.addNotes("UPI Soundboxes proved that Indian merchants love audio confirmation. BoloHelp provides the recording companion to that audio confirmation, capturing the rest of the business.");
}

// ==========================================
// SLIDE 9: BUSINESS MODEL
// ==========================================
{
  const slide = pptx.addSlide();
  slide.background = { color: WARM_CREAM };
  addHeader(slide, "Monetization: High-Margin Revenue Engine", "Business Model");
  addFooter(slide, 9);

  const streams = [
    {
      title: "BoloHelp Pro SaaS",
      price: "₹99 / Month",
      points: [
        "Core voice khata is free forever to drive rapid viral adoption.",
        "Pro tier includes automated WhatsApp payment reminder bots.",
        "Multi-staff counter synchronization and PDF exports for GST.",
        "Massive ROI: Recovers ₹10K+ forgotten credit for just ₹99/mo."
      ],
      pillBg: BRIGHT_YELLOW,
      pillText: DARK_INK
    },
    {
      title: "Credit Underwriting",
      price: "1 - 2% Origination",
      points: [
        "90% of micro-merchants lack formal bank credit history.",
        "BoloHelp verified cashflow creates an alternate credit score.",
        "Partnering with licensed NBFCs for instant working capital loans.",
        "Zero paperwork required for ₹50K inventory credit lines."
      ],
      pillBg: MINT_TEAL,
      pillText: DARK_INK
    },
    {
      title: "Soundbox Hardware SDK",
      price: "Licensing / Rev-Share",
      points: [
        "Licensing lightweight voice engine to UPI soundbox manufacturers.",
        "Transforming 1-way soundboxes into 2-way conversational counter terminals.",
        "Pre-installed BoloHelp OS on merchant Android POS devices.",
        "Bank and fintech distribution partnerships."
      ],
      pillBg: ELECTRIC_PINK,
      pillText: WHITE
    }
  ];

  streams.forEach((st, idx) => {
    const x = 0.8 + idx * 3.97;
    slide.addShape(pptx.shapes.ROUNDED_RECTANGLE, {
      x, y: 1.6, w: 3.75, h: 4.9,
      fill: { color: WHITE },
      line: { color: DARK_INK, width: 2 },
      rectRadius: 0.15
    });

    slide.addShape(pptx.shapes.ROUNDED_RECTANGLE, {
      x: x + 0.2, y: 1.85, w: 3.35, h: 0.45,
      fill: { color: st.pillBg },
      line: { color: DARK_INK, width: 1.2 },
      rectRadius: 0.1
    });
    slide.addText(st.title.toUpperCase(), {
      x: x + 0.2, y: 1.85, w: 3.35, h: 0.45,
      fontSize: 10, bold: true, color: st.pillText, align: 'center', valign: 'middle'
    });

    slide.addText(st.price, {
      x: x + 0.2, y: 2.45, w: 3.35, h: 0.5,
      fontSize: 18, bold: true, color: ROYAL_BLUE, align: 'center'
    });

    const pts = st.points.map(p => `• ${p}`).join("\n\n");
    slide.addText(pts, {
      x: x + 0.25, y: 3.05, w: 3.25, h: 3.2,
      fontSize: 9.8, color: '333333', lineSpacingMultiple: 1.2
    });
  });

  slide.addNotes("A three-pillar business model: SaaS subscription for advanced automation, lending origination fees with NBFCs, and hardware SDK licensing to soundbox OEMs.");
}

// ==========================================
// SLIDE 10: COMPETITIVE ADVANTAGE
// ==========================================
{
  const slide = pptx.addSlide();
  slide.background = { color: WARM_CREAM };
  addHeader(slide, "Competitive Advantage: Why BoloHelp Wins the Counter", "Competitive Moat");
  addFooter(slide, 10);

  // Left card: 2x2 Positioning
  slide.addShape(pptx.shapes.ROUNDED_RECTANGLE, {
    x: 0.8, y: 1.6, w: 5.7, h: 4.9,
    fill: { color: WHITE },
    line: { color: DARK_INK, width: 2 },
    rectRadius: 0.15
  });

  slide.addShape(pptx.shapes.ROUNDED_RECTANGLE, {
    x: 1.0, y: 1.85, w: 5.3, h: 0.45,
    fill: { color: BRIGHT_YELLOW },
    line: { color: DARK_INK, width: 1.2 },
    rectRadius: 0.1
  });
  slide.addText("2x2 MARKET POSITIONING MATRIX", {
    x: 1.0, y: 1.85, w: 5.3, h: 0.45,
    fontSize: 10, bold: true, color: DARK_INK, align: 'center', valign: 'middle'
  });

  const matrixPoints = [
    "• High Typing / Complex Accounting:\nTally, Marg ERP, Busy (Intimidating for Kirana shops)",
    "• High Typing / Simple Ledger:\nKhatabook, OkCredit (Still requires looking down and manual typing)",
    "• Voice-First / Zero Accounting Understanding:\nGoogle Assistant, Siri, Alexa (No concept of 'Udhaar' or khata math)",
    "• VOICE-FIRST + KIRANA ACCOUNTING INTELLIGENCE:\n⭐ BOLOHELP (Uncontested Dominance at the Counter)"
  ];
  slide.addText(matrixPoints.join("\n\n"), {
    x: 1.05, y: 2.45, w: 5.2, h: 3.8,
    fontSize: 10.5, color: '222222', lineSpacingMultiple: 1.2
  });

  // Right card: 4 Moats
  slide.addShape(pptx.shapes.ROUNDED_RECTANGLE, {
    x: 6.833, y: 1.6, w: 5.7, h: 4.9,
    fill: { color: WHITE },
    line: { color: DARK_INK, width: 2 },
    rectRadius: 0.15
  });

  slide.addShape(pptx.shapes.ROUNDED_RECTANGLE, {
    x: 7.033, y: 1.85, w: 5.3, h: 0.45,
    fill: { color: NEON_LIME },
    line: { color: DARK_INK, width: 1.2 },
    rectRadius: 0.1
  });
  slide.addText("OUR 4 UNFAIR ADVANTAGES", {
    x: 7.033, y: 1.85, w: 5.3, h: 0.45,
    fontSize: 10, bold: true, color: DARK_INK, align: 'center', valign: 'middle'
  });

  const moats = [
    "1. Zero Cognitive Friction: Shopkeeper never has to look down or type numbers while attending customers.",
    "2. Vernacular Context Engine: Accurate parsing of colloquial Indic number words and mixed Hinglish idioms.",
    "3. High-Trust Audio Confirmation: Verbal feedback loop ensures the merchant trusts every record without squinting at screens.",
    "4. WhatsApp Viral Loop: Direct pre-filled payment reminders on WhatsApp accelerate peer merchant adoption."
  ];
  slide.addText(moats.join("\n\n"), {
    x: 7.083, y: 2.45, w: 5.2, h: 3.8,
    fontSize: 10.2, color: '222222', lineSpacingMultiple: 1.2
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
    {
      q: "Q1 2026 (Live Now)",
      title: "Core Voice Web PWA",
      desc: "• 6 Indian Languages\n• Offline Local Tenant Storage\n• 7-Step Hackathon Workflow\n• 1-Click WhatsApp Reminders",
      color: NEON_LIME,
      darkText: true
    },
    {
      q: "Q2 2026",
      title: "WhatsApp Voice Bot",
      desc: "• Record sales via WhatsApp voice notes\n• Automated daily P&L summaries on WhatsApp\n• Multi-staff audio logging",
      color: BRIGHT_YELLOW,
      darkText: true
    },
    {
      q: "Q3 2026",
      title: "Smart Soundbox 2-Way",
      desc: "• 2-way microphone integration on POS soundboxes\n• Tap button to record cash sales\n• Spoken daily reconciliation",
      color: MINT_TEAL,
      darkText: true
    },
    {
      q: "Q4 2026",
      title: "Kirana Micro-Lending",
      desc: "• Alternate credit scoring from oral khata records\n• Instant ₹20K-₹1L inventory credit via NBFC partners\n• Auto-repayment via UPI",
      color: ELECTRIC_PINK,
      darkText: false
    }
  ];

  quarters.forEach((q, idx) => {
    const x = 0.8 + idx * 2.97;
    slide.addShape(pptx.shapes.ROUNDED_RECTANGLE, {
      x, y: 1.6, w: 2.78, h: 4.9,
      fill: { color: WHITE },
      line: { color: DARK_INK, width: 2 },
      rectRadius: 0.15
    });

    slide.addShape(pptx.shapes.ROUNDED_RECTANGLE, {
      x: x + 0.15, y: 1.85, w: 2.48, h: 0.45,
      fill: { color: q.color },
      line: { color: DARK_INK, width: 1.2 },
      rectRadius: 0.1
    });
    slide.addText(q.q, {
      x: x + 0.15, y: 1.85, w: 2.48, h: 0.45,
      fontSize: 9, bold: true, color: q.darkText ? DARK_INK : WHITE, align: 'center', valign: 'middle'
    });

    slide.addText(q.title, {
      x: x + 0.15, y: 2.5, w: 2.48, h: 0.5,
      fontSize: 12, bold: true, color: ROYAL_BLUE, align: 'center'
    });

    slide.addText(q.desc, {
      x: x + 0.15, y: 3.15, w: 2.48, h: 3.1,
      fontSize: 9.8, color: '333333', lineSpacingMultiple: 1.25
    });
  });

  slide.addNotes("Our live web application is stage 1. Next, we bring BoloHelp directly to WhatsApp voice notes, integrate into counter soundboxes, and unlock alternate credit lines.");
}

// ==========================================
// SLIDE 12: THE VISION & CLOSING
// ==========================================
{
  const slide = pptx.addSlide();
  slide.background = { color: ROYAL_BLUE };

  // Center Hero Card
  slide.addShape(pptx.shapes.ROUNDED_RECTANGLE, {
    x: 0.8, y: 0.8, w: 11.733, h: 5.9,
    fill: { color: WHITE },
    line: { color: BRIGHT_YELLOW, width: 3.5 },
    rectRadius: 0.2
  });

  slide.addText("BoloHelp", {
    x: 1.2, y: 1.3, w: 10.933, h: 0.8,
    fontSize: 48, bold: true, color: ROYAL_BLUE, align: 'center', fontFace: 'Trebuchet MS'
  });

  slide.addText('"Aap Bolo, BoloHelp Sambhale!"', {
    x: 1.2, y: 2.1, w: 10.933, h: 0.5,
    fontSize: 22, bold: true, color: DEEP_BLUE, align: 'center', italic: true
  });

  slide.addText("Bringing Financial Dignity and Digital Inclusion to Every Indian Shopkeeper.\nBecause technology must adapt to the way hardworking people speak — not the other way around.", {
    x: 1.5, y: 2.8, w: 10.333, h: 0.9,
    fontSize: 13, color: '444444', align: 'center', lineSpacingMultiple: 1.3
  });

  // Action Pills
  slide.addShape(pptx.shapes.ROUNDED_RECTANGLE, {
    x: 2.0, y: 4.0, w: 4.4, h: 0.65,
    fill: { color: BRIGHT_YELLOW },
    line: { color: DARK_INK, width: 2 },
    rectRadius: 0.15
  });
  slide.addText("🌐 LIVE DEMO: bolohelp.vercel.app", {
    x: 2.0, y: 4.0, w: 4.4, h: 0.65,
    fontSize: 11.5, bold: true, color: DARK_INK, align: 'center', valign: 'middle'
  });

  slide.addShape(pptx.shapes.ROUNDED_RECTANGLE, {
    x: 6.9, y: 4.0, w: 4.4, h: 0.65,
    fill: { color: NEON_LIME },
    line: { color: DARK_INK, width: 2 },
    rectRadius: 0.15
  });
  slide.addText("📦 GITHUB: github.com/NickXBT/bolohelp", {
    x: 6.9, y: 4.0, w: 4.4, h: 0.65,
    fontSize: 11.5, bold: true, color: DARK_INK, align: 'center', valign: 'middle'
  });

  slide.addText("Built with ❤️ for Scaler × Wispr: India Runs on Voice Hackathon 2026\nThank You, Esteemed Judges! We are ready for Q&A.", {
    x: 1.5, y: 5.0, w: 10.333, h: 0.8,
    fontSize: 14, bold: true, color: ROYAL_BLUE, align: 'center', lineSpacingMultiple: 1.2
  });

  slide.addNotes("Thank you, esteemed judges. BoloHelp is built for the backbone of India's retail economy. The entire application is deployed live on Vercel and ready for you to try. We would love to take your questions!");
}

// Generate files in project dir and artifact dir
const projectFilePath = path.join(__dirname, 'BoloHelp_Hackathon_PitchDeck.pptx');
const artifactFilePath = 'C:\\Users\\Nikhil\\.gemini\\antigravity\\brain\\f5527d1f-bef4-492c-83e7-40482b416e8a\\BoloHelp_Hackathon_PitchDeck.pptx';

pptx.writeFile({ fileName: projectFilePath })
  .then(() => {
    console.log(`✓ PowerPoint saved to project folder: ${projectFilePath}`);
    fs.copyFileSync(projectFilePath, artifactFilePath);
    console.log(`✓ PowerPoint copied to artifact folder: ${artifactFilePath}`);
  })
  .catch(err => {
    console.error("Error generating PPTX:", err);
    process.exit(1);
  });
