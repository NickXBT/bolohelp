import React, { useState } from 'react';
import { 
  X, 
  Play, 
  Check, 
  RotateCcw, 
  Volume2, 
  ChevronRight, 
  ChevronLeft, 
  Sparkles,
  BarChart3,
  Users,
  Mic,
  ArrowRight
} from 'lucide-react';
import { User } from '../types';
import { storageService } from '../services/storageService';
import { aiParserService } from '../services/aiParserService';
import { speechService } from '../services/speechService';
import { soundEffects } from '../utils/sound';
import { DoodleStar, DoodleSparkle, DoodleShopkeeperAvatar, DoodleLightning } from '../utils/doodles';

interface HackathonDemoModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: User;
  onRefreshData: () => void;
  onNavigateTab: (tab: string) => void;
}

export const HackathonDemoModal: React.FC<HackathonDemoModalProps> = ({
  isOpen,
  onClose,
  currentUser,
  onRefreshData,
  onNavigateTab
}) => {
  const [currentStep, setCurrentStep] = useState<number>(1);
  const [stepExecuted, setStepExecuted] = useState<Record<number, boolean>>({});
  const [voiceReply, setVoiceReply] = useState<boolean>(true);
  const [liveAnswer, setLiveAnswer] = useState<string | null>(null);

  if (!isOpen) return null;

  const steps = [
    {
      step: 1,
      title: "Step 1: Record a Sale",
      userVoice: "Aaj 1500 rupaye ki sale hui.",
      intent: "Sale of ₹1,500 recorded in cash sales",
      actionDesc: "Interpret Hindi/Hinglish speech, confirm ₹1,500 sale, update revenue records.",
      execute: () => {
        storageService.addTransaction({
          userId: currentUser.id,
          type: 'sale',
          amount: 1500,
          description: 'Daily Kirana Sale (Demo Step 1)',
          timestamp: new Date().toISOString(),
          source: 'demo',
          confirmationStatus: 'confirmed'
        });
        const spoken = "Aapki ₹1,500 ki sale record kar di gayi hai.";
        if (voiceReply) speechService.speak(spoken, currentUser.preferredLanguage, true);
        soundEffects.playSuccess();
      }
    },
    {
      step: 2,
      title: "Step 2: Add Customer Credit",
      userVoice: "Ramesh ne 500 rupaye udhaar liye.",
      intent: "Credit Given to Ramesh: ₹500",
      actionDesc: "Identify customer Ramesh Kumar and credit amount ₹500. Automatically link to his Khata ledger.",
      execute: () => {
        const cust = storageService.getOrCreateCustomerByName(currentUser.id, 'Ramesh Kumar');
        storageService.addTransaction({
          userId: currentUser.id,
          type: 'credit_given',
          amount: 500,
          description: 'Ration items on udhaar (Demo Step 2)',
          customerId: cust.id,
          customerName: cust.name,
          timestamp: new Date().toISOString(),
          source: 'demo',
          confirmationStatus: 'confirmed'
        });
        const spoken = "Ramesh ke account mein ₹500 udhaar add kar diye gaye hain.";
        if (voiceReply) speechService.speak(spoken, currentUser.preferredLanguage, true);
        soundEffects.playSuccess();
      }
    },
    {
      step: 3,
      title: "Step 3: Record an Expense",
      userVoice: "Aaj 300 rupaye ka samaan kharida.",
      intent: "Expense of ₹300 for shop purchase",
      actionDesc: "Classify operational expense of ₹300 without confusing with cost-of-goods.",
      execute: () => {
        storageService.addTransaction({
          userId: currentUser.id,
          type: 'expense',
          amount: 300,
          description: 'Dukaan supplies purchase (Demo Step 3)',
          timestamp: new Date().toISOString(),
          source: 'demo',
          confirmationStatus: 'confirmed'
        });
        const spoken = "Dukaan ke liye ₹300 ka kharcha record ho gaya hai.";
        if (voiceReply) speechService.speak(spoken, currentUser.preferredLanguage, true);
        soundEffects.playSuccess();
      }
    },
    {
      step: 4,
      title: "Step 4: Record Repayment (Payment Received)",
      userVoice: "Ramesh ne 200 rupaye wapas diye.",
      intent: "Repayment of ₹200 from Ramesh",
      actionDesc: "Record payment received and dynamically calculate Ramesh's new balance.",
      execute: () => {
        const cust = storageService.getOrCreateCustomerByName(currentUser.id, 'Ramesh Kumar');
        storageService.addTransaction({
          userId: currentUser.id,
          type: 'payment_received',
          amount: 200,
          description: 'Cash repayment towards udhaar (Demo Step 4)',
          customerId: cust.id,
          customerName: cust.name,
          timestamp: new Date().toISOString(),
          source: 'demo',
          confirmationStatus: 'confirmed'
        });
        const spoken = "Ramesh ka ₹200 payment received record ho gaya hai.";
        if (voiceReply) speechService.speak(spoken, currentUser.preferredLanguage, true);
        soundEffects.playSuccess();
        soundEffects.triggerCelebration();
      }
    },
    {
      step: 5,
      title: "Step 5: Ask a Business Question",
      userVoice: "Aaj kitni sale hui aur kitna kharcha hua?",
      intent: "Live calculated answer from actual transaction records",
      actionDesc: "Assistant computes today's sales and expenses live from persistent storage.",
      execute: () => {
        const parsed = aiParserService.parseInput("Aaj kitni sale hui aur kitna kharcha hua?", currentUser.id, currentUser.preferredLanguage);
        setLiveAnswer(parsed.queryAnswer || parsed.spokenResponse);
        if (voiceReply) speechService.speak(parsed.spokenResponse, currentUser.preferredLanguage, true);
        soundEffects.playSuccess();
      }
    },
    {
      step: 6,
      title: "Step 6: Open Reports & Analytics",
      userVoice: "Mujhe reports dekhni hai.",
      intent: "Visual daily and weekly report charts",
      actionDesc: "Open Recharts analytics showing real-time updated sales, expenses and net cashflow.",
      execute: () => {
        onNavigateTab('reports');
        onClose();
      }
    },
    {
      step: 7,
      title: "Step 7: Open Customer Ledger (Khata)",
      userVoice: "Ramesh ka khata dikhao.",
      intent: "Verify Ramesh's updated balance in ledger",
      actionDesc: "Open Customer Khata section to show Ramesh's outstanding balance updated accurately.",
      execute: () => {
        onNavigateTab('customers');
        onClose();
      }
    }
  ];

  const activeStepData = steps[currentStep - 1];

  const handleExecuteCurrentStep = () => {
    activeStepData.execute();
    setStepExecuted(prev => ({ ...prev, [currentStep]: true }));
    onRefreshData();
  };

  const handleSpeakUserVoice = (text: string) => {
    speechService.speak(text, currentUser.preferredLanguage, true);
  };

  const handleResetDemo = () => {
    if (window.confirm("Reset all demo data back to clean starting state?")) {
      storageService.resetDemoData();
      setStepExecuted({});
      setCurrentStep(1);
      setLiveAnswer(null);
      soundEffects.playMicStop();
      onRefreshData();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fade-in overflow-y-auto">
      <div className="relative w-full max-w-xl bg-[#FFF2CF] border-[3.5px] border-[#151515] rounded-3xl p-6 sm:p-7 shadow-[10px_10px_0px_#151515] my-6">

        {/* Top Header */}
        <div className="flex items-center justify-between pb-3 border-b-2 border-[#151515]">
          <div className="flex items-center gap-2">
            <span className="bg-[#B5F529] text-[#151515] text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full border border-[#151515] shadow-[1px_1px_0px_#151515]">
              DEMO MODE
            </span>
            <h3 className="font-heading font-black text-lg text-[#173FA8] tracking-tight">
              Guided Hackathon Walkthrough
            </h3>
            <DoodleSparkle size={18} color="#FFD928" />
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setVoiceReply(!voiceReply)}
              title="Voice feedback on/off"
              className={`p-1.5 rounded-lg border border-[#151515] text-xs font-bold transition flex items-center gap-1 ${
                voiceReply ? 'bg-[#FFD928] text-[#151515]' : 'bg-gray-200 text-gray-500'
              }`}
            >
              <Volume2 className="w-3.5 h-3.5" />
            </button>

            <button
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-white border-2 border-[#151515] flex items-center justify-center shadow-[2px_2px_0px_#151515] hover:bg-[#FFD928]"
            >
              <X className="w-4 h-4 text-[#151515]" strokeWidth={2.5} />
            </button>
          </div>
        </div>

        {/* 7-Step Progress Dots */}
        <div className="flex items-center justify-between my-4 px-2">
          {steps.map((s) => {
            const isDone = !!stepExecuted[s.step];
            const isCurrent = currentStep === s.step;

            return (
              <button
                key={s.step}
                onClick={() => { setCurrentStep(s.step); setLiveAnswer(null); }}
                className={`w-8 h-8 rounded-full border-2 border-[#151515] flex items-center justify-center font-heading font-black text-xs transition shadow-[2px_2px_0px_#151515] ${
                  isCurrent
                    ? 'bg-[#FFD928] text-[#151515] scale-110 ring-2 ring-[#173FA8]'
                    : isDone
                    ? 'bg-[#20CFA0] text-[#151515]'
                    : 'bg-white text-gray-500'
                }`}
              >
                {isDone ? <Check className="w-4 h-4" strokeWidth={3} /> : s.step}
              </button>
            );
          })}
        </div>

        {/* Current Step Card */}
        <div className="bg-white border-[2.5px] border-[#151515] rounded-2xl p-5 shadow-[4px_4px_0px_#151515] my-4">
          <div className="flex items-center justify-between mb-3 pb-2 border-b border-gray-100">
            <span className="text-xs font-black font-heading uppercase text-[#173FA8] flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-[#FFD928]" />
              {activeStepData.title}
            </span>
            {stepExecuted[currentStep] && (
              <span className="text-[10px] bg-[#B5F529] font-bold px-2 py-0.5 rounded-full border border-[#151515] text-green-900">
                ✓ Recorded in Storage
              </span>
            )}
          </div>

          {/* User Spoken Input Box */}
          <div className="p-3 bg-[#FFF2CF] border-2 border-[#151515] rounded-xl mb-3 flex items-center justify-between gap-3">
            <div className="flex items-start gap-2.5">
              <div className="w-7 h-7 rounded-full bg-[#FFD928] border border-[#151515] flex items-center justify-center shrink-0 mt-0.5">
                <Mic className="w-4 h-4 text-[#151515]" />
              </div>
              <div>
                <span className="text-[10px] font-black uppercase text-gray-600 block">
                  Shopkeeper Speaks:
                </span>
                <p className="font-heading font-black text-sm text-[#102D7A]">
                  "{activeStepData.userVoice}"
                </p>
              </div>
            </div>

            <button
              onClick={() => handleSpeakUserVoice(activeStepData.userVoice)}
              title="Hear phrase spoken aloud"
              className="p-2 bg-white hover:bg-gray-100 border border-[#151515] rounded-lg shrink-0 shadow-[1px_1px_0px_#151515]"
            >
              <Volume2 className="w-4 h-4 text-[#173FA8]" />
            </button>
          </div>

          <p className="text-xs font-semibold text-gray-700 mb-2">
            <span className="font-bold text-[#151515]">AI Action:</span> {activeStepData.actionDesc}
          </p>

          {/* If Step 5 (Question), show live computed answer */}
          {currentStep === 5 && liveAnswer && (
            <div className="mt-3 p-3 bg-[#E8F8F3] border-2 border-[#20CFA0] rounded-xl text-xs font-heading font-black text-green-900">
              💡 Live Calculated Response: "{liveAnswer}"
            </div>
          )}

          {/* Execute Step Button */}
          <button
            onClick={handleExecuteCurrentStep}
            className="w-full mt-3 py-3 bg-[#FFD928] hover:bg-[#FFE358] text-[#151515] font-black font-heading text-sm rounded-xl border-2 border-[#151515] shadow-[4px_4px_0px_#151515] flex items-center justify-center gap-2 transition active:translate-y-0.5"
          >
            <Play className="w-4 h-4 fill-[#151515]" />
            <span>
              {currentStep === 6 ? 'Open Reports Page' : currentStep === 7 ? 'Open Customer Ledger' : 'Simulate Spoken Transaction & Save'}
            </span>
          </button>
        </div>

        {/* Step Navigation Controls & Reset */}
        <div className="flex items-center justify-between pt-2">
          <button
            onClick={() => { setCurrentStep(prev => Math.max(1, prev - 1)); setLiveAnswer(null); }}
            disabled={currentStep === 1}
            className="px-3 py-2 bg-white hover:bg-gray-100 disabled:opacity-40 text-[#151515] font-black text-xs rounded-xl border-2 border-[#151515] shadow-[2px_2px_0px_#151515] flex items-center gap-1"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Previous</span>
          </button>

          <button
            onClick={handleResetDemo}
            className="px-3 py-2 bg-[#FFF2CF] hover:bg-[#FFE8E8] text-red-700 font-bold text-xs rounded-xl border border-[#151515] flex items-center gap-1"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Demo Data</span>
          </button>

          <button
            onClick={() => { setCurrentStep(prev => Math.min(steps.length, prev + 1)); setLiveAnswer(null); }}
            disabled={currentStep === steps.length}
            className="px-3 py-2 bg-[#173FA8] hover:bg-[#102D7A] disabled:opacity-40 text-white font-black text-xs rounded-xl border-2 border-[#151515] shadow-[2px_2px_0px_#151515] flex items-center gap-1"
          >
            <span>Next</span>
            <ChevronRight className="w-4 h-4 text-[#FFD928]" />
          </button>
        </div>

      </div>
    </div>
  );
};
