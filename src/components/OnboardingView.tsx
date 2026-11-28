import React, { useState } from 'react';
import { 
  Mic, 
  Sparkles, 
  ArrowRight, 
  Store, 
  Check, 
  HelpCircle,
  LogIn,
  Presentation
} from 'lucide-react';
import { User, BusinessCategory, SupportedLanguage } from '../types';
import { storageService } from '../services/storageService';
import { soundEffects } from '../utils/sound';
import { 
  DoodleShopkeeperAvatar, 
  DoodleStar, 
  DoodleSparkle, 
  DoodleRupeeCoin, 
  DoodleShoppingBag,
  DoodleLightning,
  DoodleArrow
} from '../utils/doodles';

interface OnboardingViewProps {
  onComplete: (user: User) => void;
  onOpenLogin: () => void;
  onOpenPitchDeck?: () => void;
}

export const OnboardingView: React.FC<OnboardingViewProps> = ({ onComplete, onOpenLogin, onOpenPitchDeck }) => {
  const [step, setStep] = useState<'welcome' | 'form'>('welcome');

  // Form details
  const [shopkeeperName, setShopkeeperName] = useState('Ramesh Sharma');
  const [businessName, setBusinessName] = useState('Sharma Kirana & General Store');
  const [businessCategory, setBusinessCategory] = useState<BusinessCategory>('kirana');
  const [preferredLang, setPreferredLang] = useState<SupportedLanguage>('hinglish');
  const [phone, setPhone] = useState('9876543210');

  const handleStartForm = () => {
    soundEffects.playMicStart();
    setStep('form');
  };

  const handleQuickDemoStart = () => {
    const existing = storageService.getUserByUsername('ramesh');
    if (existing) {
      storageService.setActiveUser(existing.id);
      soundEffects.triggerCelebration();
      soundEffects.playSuccess();
      onComplete(existing);
    }
  };

  const handleSubmitOnboarding = (e: React.FormEvent) => {
    e.preventDefault();
    if (!shopkeeperName.trim() || !businessName.trim()) return;

    const username = shopkeeperName.toLowerCase().replace(/\s+/g, '_').slice(0, 12) + Math.floor(Math.random() * 100);

    const newUser: User = {
      id: `usr_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`,
      name: shopkeeperName.trim(),
      businessName: businessName.trim(),
      businessType: businessCategory,
      phone: phone.trim() || '9876543210',
      username,
      password: 'password123',
      preferredLanguage: preferredLang,
      createdAt: new Date().toISOString()
    };

    storageService.saveUser(newUser);
    storageService.setActiveUser(newUser.id);
    soundEffects.triggerCelebration();
    soundEffects.playSuccess();
    onComplete(newUser);
  };

  return (
    <div className="min-h-screen bg-[#FFF2CF] flex flex-col items-center justify-center p-4 sm:p-6 relative overflow-hidden">
      
      {/* Decorative background doodles */}
      <div className="absolute top-8 left-8 opacity-40 pointer-events-none hidden sm:block">
        <DoodleRupeeCoin size={48} />
      </div>
      <div className="absolute bottom-12 left-12 opacity-40 pointer-events-none hidden sm:block">
        <DoodleShoppingBag size={54} color="#20CFA0" />
      </div>
      <div className="absolute top-12 right-12 opacity-40 pointer-events-none hidden sm:block">
        <DoodleStar size={44} color="#173FA8" />
      </div>
      <div className="absolute bottom-16 right-16 opacity-40 pointer-events-none hidden sm:block">
        <DoodleLightning size={44} color="#EC70C8" />
      </div>

      <div className="w-full max-w-xl bg-white border-[3.5px] border-[#151515] rounded-3xl p-6 sm:p-8 shadow-[10px_10px_0px_#151515] relative z-10">

        {step === 'welcome' ? (
          /* ================= WELCOME SCREEN ================= */
          <div className="text-center space-y-5">
            {/* Top Brand Tag */}
            <div className="inline-flex items-center gap-1.5 bg-[#FFD928] text-[#151515] font-black text-xs px-3.5 py-1.5 rounded-full border-2 border-[#151515] shadow-[2px_2px_0px_#151515] rotate-[-1deg]">
              <Sparkles className="w-4 h-4 text-[#173FA8]" />
              <span>Voice-First AI Business Assistant for India</span>
            </div>

            {/* Hand-drawn Indian Shopkeeper Avatar with Mic */}
            <div className="relative inline-block my-2">
              <DoodleShopkeeperAvatar size={110} />
              <div className="absolute -bottom-2 -right-3 w-12 h-12 rounded-full bg-[#FFD928] border-2 border-[#151515] flex items-center justify-center shadow-[2px_2px_0px_#151515]">
                <Mic className="w-6 h-6 text-[#173FA8]" strokeWidth={2.5} />
              </div>
              <DoodleSparkle className="absolute -top-3 -left-3" size={28} color="#EC70C8" />
            </div>

            {/* Brand Title and Tagline */}
            <div>
              <h1 className="text-3xl sm:text-4xl font-black font-heading text-[#173FA8] tracking-tight">
                BoloHelp
              </h1>
              <p className="text-lg sm:text-xl font-heading font-black text-[#102D7A] mt-1">
                "Aap Bolo, BoloHelp Sambhale!"
              </p>
              <p className="text-xs sm:text-sm font-kalam font-bold text-gray-700 mt-2 max-w-md mx-auto leading-relaxed">
                Your everyday business assistant. Now you don't need to write everything down or worry about complicated accounting. Just speak!
              </p>
            </div>

            {/* Speech sample demo bubble */}
            <div className="bg-[#FFF2CF] border-2 border-[#151515] rounded-2xl p-3.5 shadow-[3px_3px_0px_#151515] max-w-sm mx-auto text-left">
              <span className="text-[10px] font-black uppercase text-[#173FA8] block mb-1">
                Try saying anything naturally:
              </span>
              <p className="text-xs font-heading font-bold text-gray-900">
                💬 "Aaj 1500 rupaye ki sale hui."
              </p>
              <p className="text-xs font-heading font-bold text-gray-900 mt-0.5">
                💬 "Ramesh ne 500 rupaye udhaar liye."
              </p>
            </div>

            {/* Buttons */}
            <div className="space-y-2.5 pt-2">
              <button
                onClick={handleStartForm}
                className="w-full py-3.5 bg-[#FFD928] hover:bg-[#FFE358] text-[#151515] font-black font-heading text-base rounded-2xl border-2 border-[#151515] shadow-[4px_4px_0px_#151515] flex items-center justify-center gap-2 active:translate-y-0.5"
              >
                <span>Get Started (शुरू करें)</span>
                <ArrowRight className="w-5 h-5 text-[#173FA8]" strokeWidth={3} />
              </button>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={handleQuickDemoStart}
                  className="py-2.5 px-3 bg-[#B5F529] hover:bg-[#a5e022] text-[#151515] font-black text-xs rounded-xl border-2 border-[#151515] shadow-[2px_2px_0px_#151515] flex items-center justify-center gap-1 active:translate-y-0.5"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Instant 1-Click Demo</span>
                </button>

                <button
                  type="button"
                  onClick={onOpenLogin}
                  className="py-2.5 px-3 bg-white hover:bg-gray-100 text-[#173FA8] font-black text-xs rounded-xl border-2 border-[#151515] shadow-[2px_2px_0px_#151515] flex items-center justify-center gap-1 active:translate-y-0.5"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  <span>Existing Login</span>
                </button>
              </div>

              {onOpenPitchDeck && (
                <button
                  type="button"
                  onClick={onOpenPitchDeck}
                  className="w-full py-2.5 px-3 bg-[#FFF2CF] hover:bg-white text-[#173FA8] font-black text-xs rounded-xl border-2 border-[#151515] shadow-[2px_2px_0px_#151515] flex items-center justify-center gap-2 active:translate-y-0.5"
                >
                  <Presentation className="w-4 h-4 text-[#173FA8]" />
                  <span>View Hackathon Pitch Deck (12 Slides)</span>
                </button>
              )}
            </div>
          </div>
        ) : (
          /* ================= ONBOARDING FORM ================= */
          <div className="space-y-4">
            <div className="text-center pb-2 border-b-2 border-gray-100">
              <h2 className="text-2xl font-black font-heading text-[#173FA8]">
                Aapki Dukaan Ki Jankari
              </h2>
              <p className="text-xs font-kalam font-bold text-gray-700 mt-0.5">
                Setup your shop profile to customize BoloHelp
              </p>
            </div>

            <form onSubmit={handleSubmitOnboarding} className="space-y-3">
              <div>
                <label className="block text-xs font-black text-[#151515] mb-1">
                  Shopkeeper's Name (आपका नाम): *
                </label>
                <input
                  type="text"
                  value={shopkeeperName}
                  onChange={(e) => setShopkeeperName(e.target.value)}
                  placeholder="e.g. Ramesh Sharma"
                  required
                  className="w-full px-3.5 py-2.5 bg-[#FFF2CF] border-2 border-[#151515] rounded-xl text-sm font-semibold outline-none shadow-[2px_2px_0px_#151515]"
                />
              </div>

              <div>
                <label className="block text-xs font-black text-[#151515] mb-1">
                  Business / Dukaan Name: *
                </label>
                <input
                  type="text"
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                  placeholder="e.g. Sharma Kirana & General Store"
                  required
                  className="w-full px-3.5 py-2.5 bg-[#FFF2CF] border-2 border-[#151515] rounded-xl text-sm font-semibold outline-none shadow-[2px_2px_0px_#151515]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-black text-[#151515] mb-1">
                    Business Category:
                  </label>
                  <select
                    value={businessCategory}
                    onChange={(e) => setBusinessCategory(e.target.value as BusinessCategory)}
                    className="w-full px-3.5 py-2.5 bg-[#FFF2CF] border-2 border-[#151515] rounded-xl text-xs font-bold outline-none shadow-[2px_2px_0px_#151515]"
                  >
                    <option value="kirana">Kirana Store (General Grocery)</option>
                    <option value="vegetable">Vegetable Vendor (Sabzi)</option>
                    <option value="fruit">Fruit Seller (Phal)</option>
                    <option value="general_retail">General Retail</option>
                    <option value="dairy">Dairy & Milk Booth</option>
                    <option value="tea_stall">Tea & Snacks Stall</option>
                    <option value="other">Other Business</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-black text-[#151515] mb-1">
                    Preferred Language:
                  </label>
                  <select
                    value={preferredLang}
                    onChange={(e) => setPreferredLang(e.target.value as SupportedLanguage)}
                    className="w-full px-3.5 py-2.5 bg-[#FFF2CF] border-2 border-[#151515] rounded-xl text-xs font-bold outline-none shadow-[2px_2px_0px_#151515]"
                  >
                    <option value="hinglish">Hinglish (Natural Spoken Mix)</option>
                    <option value="hi">हिंदी (Hindi)</option>
                    <option value="mr">मराठी (Marathi)</option>
                    <option value="en">English</option>
                    <option value="ta">தமிழ் (Tamil)</option>
                    <option value="te">తెలుగు (Telugu)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-black text-[#151515] mb-1">
                  Mobile Number (Optional):
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="10-digit mobile number"
                  className="w-full px-3.5 py-2.5 bg-[#FFF2CF] border-2 border-[#151515] rounded-xl text-sm font-semibold outline-none shadow-[2px_2px_0px_#151515]"
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setStep('welcome')}
                  className="flex-1 py-3 bg-white hover:bg-gray-100 text-[#151515] font-black text-xs rounded-xl border-2 border-[#151515] shadow-[2px_2px_0px_#151515]"
                >
                  Back
                </button>

                <button
                  type="submit"
                  className="flex-[2] py-3 bg-[#FFD928] hover:bg-[#FFE358] text-[#151515] font-black font-heading text-sm rounded-xl border-2 border-[#151515] shadow-[4px_4px_0px_#151515] flex items-center justify-center gap-2 active:translate-y-0.5"
                >
                  <Check className="w-5 h-5 text-[#173FA8]" strokeWidth={3} />
                  <span>Dukaan Kholein (Open Shop)</span>
                </button>
              </div>
            </form>
          </div>
        )}

      </div>

    </div>
  );
};
