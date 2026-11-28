import React, { useState, useEffect } from 'react';
import { 
  X, 
  ChevronLeft, 
  ChevronRight, 
  Sparkles, 
  Mic, 
  Users, 
  TrendingUp, 
  DollarSign, 
  ShieldCheck, 
  Smartphone, 
  Play, 
  FileText,
  Volume2
} from 'lucide-react';
import { DoodleStar, DoodleSparkle, DoodleShopkeeperAvatar, DoodleLightning, DoodleRupeeCoin, DoodleShoppingBag, DoodleKiranaShop } from '../utils/doodles';
import { soundEffects } from '../utils/sound';

interface PitchDeckModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLaunchLiveDemo: () => void;
}

export const PitchDeckModal: React.FC<PitchDeckModalProps> = ({ isOpen, onClose, onLaunchLiveDemo }) => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [showSpeakerNotes, setShowSpeakerNotes] = useState(false);

  const slides = [
    {
      number: 1,
      tag: "THE HOOK",
      title: "BoloHelp: Aap Bolo, BoloHelp Sambhale!",
      subtitle: "The Voice-First AI Business Assistant for India's 63M Small Merchants",
      bullets: [
        "No typing. No complicated accounting. Just speak your business.",
        "Built specifically for Kirana shopkeepers, vegetable vendors & local retailers.",
        "Understands natural Indian languages and speaks back with verification."
      ],
      icon: <DoodleShopkeeperAvatar size={90} />,
      badge: "Vibe Coding Hackathon 2026",
      speakerNotes: "Namaste judges! In India, shopkeepers don't think in double-entry bookkeeping or dropdown menus. They speak. Today, we present BoloHelp — where speech becomes the business OS."
    },
    {
      number: 2,
      tag: "THE PROBLEM",
      title: "The 63 Million Notebook Economy",
      subtitle: "Why Traditional Bookkeeping is Broken for Bharat",
      bullets: [
        "₹1.2 Lakh Lost Annually: Forgotten oral udhaar and misplaced 'kacha khata' paper slips.",
        "60-Minute Daily Tax: Exhausting evening calculations with worn calculators and diaries.",
        "82% Tech Reluctance: Existing apps demand English proficiency, typing, and complex menus."
      ],
      icon: <DoodleShoppingBag size={80} color="#EC70C8" />,
      badge: "63M MSMEs / 90% Unorganized",
      speakerNotes: "Every night at 10 PM, shopkeepers squint at soiled notebooks. Typing on small keyboards while attending to impatient customers is impossible. Money slips away through memory gaps."
    },
    {
      number: 3,
      tag: "THE GAP",
      title: "Why Existing Digital Ledgers Fail",
      subtitle: "Legacy Accounting Apps Were Built for Accountants, Not Kiranas",
      bullets: [
        "Khatabook & OkCredit: Still form-fill first. You must stop, select customer, type amount.",
        "Double-Entry Complexity: Jargon like 'Debit/Credit' intimidates micro-merchants.",
        "Token Voice Features: Voice is treated as a search accessory, not the core interface."
      ],
      icon: <DoodleLightning size={70} color="#FFD928" />,
      badge: "Form-Filling vs. Natural Voice",
      speakerNotes: "Existing apps squeezed desktop accounting onto phone screens. But an Indian vendor doesn't type — they speak. BoloHelp is built ground-up around vernacular voice interaction."
    },
    {
      number: 4,
      tag: "THE SOLUTION",
      title: "BoloHelp: Speak It, Confirm It, Done",
      subtitle: "Converting Natural Everyday Conversations into Structured Business Records",
      bullets: [
        "1-Tap Voice Recording: Tap the big yellow mic and speak naturally.",
        "Bi-Directional Voice Loop: AI interprets the transaction and speaks back to confirm.",
        "Automatic Khata Sync: Sales, expenses, and customer ledgers update instantly in real-time."
      ],
      icon: <DoodleKiranaShop size={85} />,
      badge: "Zero Typing • 100% Speech",
      speakerNotes: "You tap the mic and speak: 'Aaj 1500 rupaye ki sale hui.' The assistant interprets it and speaks back: 'Aapki ₹1,500 ki sale record kar doon?' Tap confirm, and it is saved."
    },
    {
      number: 5,
      tag: "THE AI ENGINE",
      title: "Vernacular NLP Intelligence",
      subtitle: "Multilingual Intelligence Across 6 Commercial Indian Languages",
      bullets: [
        "Hindi, Marathi, Telugu, Tamil, English, and Hinglish fully supported.",
        "Indian Numeral Parsing: Handles 'Pandra Sau' (1500), 'Pachshe' (500), and regional dialects.",
        "Dynamic Voice Querying: Ask questions live — 'Aaj kitna kharcha hua?' — calculated from storage."
      ],
      icon: <DoodleSparkle size={80} color="#B5F529" />,
      badge: "6 Indian Languages • Male Voice",
      speakerNotes: "Our engine handles the linguistic diversity of Indian bazaars. It understands colloquial number words, regional postpositions like 'Ramesh ne' or 'Ramesh-ukku', and answers live questions."
    },
    {
      number: 6,
      tag: "ARCHITECTURE",
      title: "Offline-First & Local Data Isolation",
      subtitle: "Engineered for Reliability in Busy, Low-Connectivity Bazaars",
      bullets: [
        "Native Web Speech API with automatic graceful fallback for unsupported browsers.",
        "Zero-Lag Local Storage: Multi-tenant user data separation with zero cloud data leakage.",
        "Professional Baritone Voice: Calibrated Indian male voice cadence for clear shop acoustics."
      ],
      icon: <DoodleStar size={80} color="#173FA8" />,
      badge: "100% Offline Resilient",
      speakerNotes: "BoloHelp works seamlessly on the shop counter without internet lag. Strict tenant isolation ensures User A never sees User B's records, and records persist safely across refreshes."
    },
    {
      number: 7,
      tag: "LIVE DEMO",
      title: "The 7-Step Hackathon Demonstration",
      subtitle: "Flawless End-to-End Accounting Workflow Under 40 Seconds",
      bullets: [
        "Step 1: 'Aaj 1500 rupaye ki sale hui' → Sale logged.",
        "Step 2: 'Ramesh ne 500 rupaye udhaar liye' → Ramesh credit created.",
        "Step 3: 'Aaj 300 rupaye ka samaan kharida' → Shop expense saved.",
        "Step 4: 'Ramesh ne 200 rupaye wapas diye' → Ramesh balance updates to EXACTLY ₹300!",
        "Step 5-7: Live voice calculation queries, Recharts reports & 1-click WhatsApp reminders."
      ],
      icon: <DoodleRupeeCoin size={80} />,
      badge: "7-Step Verifiable Scenario",
      speakerNotes: "Notice the exact financial consistency: ₹500 credit minus ₹200 repayment leaves exactly ₹300 on Ramesh's ledger, and reports update synchronously!"
    },
    {
      number: 8,
      tag: "MARKET OPPORTUNITY",
      title: "TAM / SAM / SOM in Bharat",
      subtitle: "Unlocking India's $1.1 Trillion Micro-Retail Economy",
      bullets: [
        "TAM: $1.1T Indian retail sector; 63.3 Million micro-enterprises.",
        "SAM: 35 Million neighborhood Kiranas, vegetable carts, food stalls & dairies.",
        "SOM: 12 Million smartphone-enabled merchants already familiar with UPI soundboxes."
      ],
      icon: <TrendingUp className="w-16 h-16 text-[#173FA8]" />,
      badge: "63.3M MSMEs • 12M SOM",
      speakerNotes: "85% of Indian merchants already trust audio confirmations through UPI soundboxes. If soundboxes solved incoming payment confirmation, BoloHelp solves day-to-day business accounting."
    },
    {
      number: 9,
      tag: "MONETIZATION",
      title: "Three High-Impact Revenue Pillars",
      subtitle: "Sustainable Unit Economics Tailored for Indian Retail Margins",
      bullets: [
        "BoloHelp Pro (₹99/mo): Automated WhatsApp debt recovery bots, staff accounts & GST export.",
        "NBFC Credit Underwriting: 1-2% loan origination fee by turning oral cashflow into credit scores.",
        "POS Soundbox Hardware Partnerships: Licensing lightweight voice engine to terminal makers."
      ],
      icon: <DollarSign className="w-16 h-16 text-[#20CFA0]" />,
      badge: "₹99/mo SaaS + NBFC Lending",
      speakerNotes: "A shopkeeper losing ₹10,000 monthly in forgotten credit will gladly pay ₹99 for automated WhatsApp collection. Furthermore, our verified cashflow data unlocks formal bank credit."
    },
    {
      number: 10,
      tag: "COMPETITIVE MOAT",
      title: "Why BoloHelp Wins the Counter",
      subtitle: "Voice-First Native Architecture vs. Form-Fill Legacy Players",
      bullets: [
        "Zero Cognitive Load: Never forces the shopkeeper to navigate 10 input fields.",
        "Indic Language Mirroring: Assistant responds in the exact dialect the shopkeeper spoke.",
        "Audio Trust Loop: Verbal confirmation creates peace of mind in high-distraction shops."
      ],
      icon: <ShieldCheck className="w-16 h-16 text-[#FFD928]" />,
      badge: "Zero-Typing Competitive Moat",
      speakerNotes: "Siri and Alexa don't know what 'Udhaar' means. Legacy accounting apps demand typing. BoloHelp sits uniquely at the intersection of vernacular speech and Indian retail commerce."
    },
    {
      number: 11,
      tag: "ROADMAP",
      title: "The Next Frontiers for BoloHelp",
      subtitle: "From Web Assistant to Ubiquitous Retail Intelligence",
      bullets: [
        "Q2 2026: WhatsApp Voice Bot — merchants record transactions by sending voice notes.",
        "Q3 2026: 2-Way Smart Soundbox integration for counter hardware.",
        "Q4 2026: Direct UPI auto-reconciliation and vernacular supplier inventory re-ordering."
      ],
      icon: <Smartphone className="w-16 h-16 text-[#EC70C8]" />,
      badge: "WhatsApp Voice Bot & Soundbox",
      speakerNotes: "Our next phase brings BoloHelp directly into WhatsApp voice notes, allowing shopkeepers to forward an audio message to record their day, alongside hardware soundbox integrations."
    },
    {
      number: 12,
      tag: "THE VISION",
      title: "Aap Bolo, BoloHelp Sambhale!",
      subtitle: "Bringing Financial Dignity and Digital Inclusion to Every Indian Shopkeeper",
      bullets: [
        "Empowering the millions left behind by complicated software.",
        "Fully working, fully tested, and ready for live presentation.",
        "Try the live app now: http://127.0.0.1:5173/"
      ],
      icon: <DoodleShopkeeperAvatar size={95} />,
      badge: "Live & Ready to Demo",
      speakerNotes: "Technology should adapt to how hardworking people speak, not the other way around. BoloHelp is built for the backbone of India. Thank you, and we welcome your questions!"
    }
  ];

  const current = slides[currentSlide];

  // Keyboard navigation
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight' || e.key === 'PageDown' || e.key === ' ') {
        e.preventDefault();
        setCurrentSlide(prev => Math.min(slides.length - 1, prev + 1));
      } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
        e.preventDefault();
        setCurrentSlide(prev => Math.max(0, prev - 1));
      } else if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, slides.length, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/75 backdrop-blur-md animate-fade-in overflow-y-auto">
      <div className="relative w-full max-w-4xl bg-[#FFF2CF] border-[3.5px] border-[#151515] rounded-3xl p-5 sm:p-7 shadow-[10px_10px_0px_#151515] my-4 flex flex-col justify-between min-h-[580px]">

        {/* Top Header Bar */}
        <div className="flex items-center justify-between pb-3 border-b-2 border-[#151515]">
          <div className="flex items-center gap-2">
            <span className="bg-[#FFD928] text-[#151515] text-[10px] font-black uppercase px-2.5 py-1 rounded-full border border-[#151515] shadow-[1px_1px_0px_#151515]">
              SLIDE {current.number} OF {slides.length}
            </span>
            <span className="text-xs font-black font-heading text-[#173FA8] uppercase tracking-wider">
              {current.tag}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowSpeakerNotes(!showSpeakerNotes)}
              className={`px-2.5 py-1 rounded-xl text-xs font-bold border border-[#151515] transition flex items-center gap-1 ${
                showSpeakerNotes ? 'bg-[#20CFA0] text-[#151515]' : 'bg-white text-gray-700'
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              <span>{showSpeakerNotes ? 'Hide Pitch Script' : 'Speaker Script'}</span>
            </button>

            {current.number === 7 && (
              <button
                onClick={() => { onClose(); onLaunchLiveDemo(); }}
                className="bg-[#B5F529] hover:bg-[#a5e022] text-[#151515] font-black text-xs py-1.5 px-3 rounded-xl border-2 border-[#151515] shadow-[2px_2px_0px_#151515] flex items-center gap-1 animate-pulse"
              >
                <Play className="w-3.5 h-3.5 fill-[#151515]" />
                <span>Launch Live 7-Step Demo</span>
              </button>
            )}

            <button
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-white border-2 border-[#151515] flex items-center justify-center shadow-[2px_2px_0px_#151515] hover:bg-[#FFD928]"
            >
              <X className="w-4 h-4 text-[#151515]" strokeWidth={2.5} />
            </button>
          </div>
        </div>

        {/* Slide Main Canvas */}
        <div className="my-5 p-6 bg-white border-[3px] border-[#151515] rounded-3xl shadow-[5px_5px_0px_#151515] flex-1 flex flex-col justify-between">
          <div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
              <span className="inline-block bg-[#173FA8] text-white text-xs font-black font-heading px-3 py-1 rounded-lg border border-[#151515] shadow-[2px_2px_0px_#151515] self-start">
                {current.badge}
              </span>
              <span className="text-[11px] font-kalam font-bold text-gray-500">
                Use Arrow Keys ← / → to navigate
              </span>
            </div>

            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 my-4">
              <div className="flex-1">
                <h2 className="text-2xl sm:text-3xl font-black font-heading text-[#173FA8] tracking-tight leading-tight">
                  {current.title}
                </h2>
                <p className="text-sm sm:text-base font-kalam font-bold text-gray-700 mt-1">
                  "{current.subtitle}"
                </p>

                <div className="mt-5 space-y-2.5">
                  {current.bullets.map((b, i) => (
                    <div key={i} className="flex items-start gap-2.5">
                      <div className="w-5 h-5 rounded-full bg-[#FFD928] border border-[#151515] flex items-center justify-center shrink-0 mt-0.5 shadow-[1px_1px_0px_#151515]">
                        <span className="text-[10px] font-black text-[#151515]">✓</span>
                      </div>
                      <p className="text-xs sm:text-sm font-semibold text-gray-900 leading-snug">
                        {b}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Slide Graphic Icon */}
              <div className="w-full md:w-auto flex justify-center p-4 bg-[#FFF2CF] rounded-2xl border-2 border-[#151515] shadow-[4px_4px_0px_#151515] shrink-0">
                {current.icon}
              </div>
            </div>
          </div>

          {/* Speaker Script Drawer */}
          {showSpeakerNotes && (
            <div className="mt-4 p-3 bg-[#EAF7FF] border-2 border-[#173FA8] rounded-xl text-xs text-[#102D7A] font-semibold flex items-start gap-2">
              <Volume2 className="w-4 h-4 text-[#173FA8] shrink-0 mt-0.5" />
              <div>
                <span className="font-black uppercase text-[10px] text-[#173FA8] block mb-0.5">
                  30-Second Stage Script:
                </span>
                <p className="italic">"{current.speakerNotes}"</p>
              </div>
            </div>
          )}
        </div>

        {/* Bottom Navigation & Slide Indicators */}
        <div className="flex items-center justify-between pt-2">
          <button
            onClick={() => setCurrentSlide(prev => Math.max(0, prev - 1))}
            disabled={currentSlide === 0}
            className="py-2 px-4 bg-white hover:bg-gray-100 disabled:opacity-30 text-[#151515] font-black text-xs rounded-xl border-2 border-[#151515] shadow-[2px_2px_0px_#151515] flex items-center gap-1 active:translate-y-0.5"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Previous</span>
          </button>

          {/* Dots Indicator */}
          <div className="hidden sm:flex items-center gap-1.5">
            {slides.map((s, idx) => (
              <button
                key={s.number}
                onClick={() => setCurrentSlide(idx)}
                className={`w-2.5 h-2.5 rounded-full border border-[#151515] transition ${
                  currentSlide === idx ? 'w-6 bg-[#173FA8]' : 'bg-white hover:bg-[#FFD928]'
                }`}
                title={`Jump to slide ${s.number}: ${s.title}`}
              />
            ))}
          </div>

          <button
            onClick={() => setCurrentSlide(prev => Math.min(slides.length - 1, prev + 1))}
            disabled={currentSlide === slides.length - 1}
            className="py-2 px-4 bg-[#173FA8] hover:bg-[#102D7A] disabled:opacity-30 text-white font-black text-xs rounded-xl border-2 border-[#151515] shadow-[2px_2px_0px_#151515] flex items-center gap-1 active:translate-y-0.5"
          >
            <span>Next</span>
            <ChevronRight className="w-4 h-4 text-[#FFD928]" />
          </button>
        </div>

      </div>
    </div>
  );
};
