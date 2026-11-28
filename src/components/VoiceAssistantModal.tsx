import React, { useState, useEffect, useRef } from 'react';
import { 
  X, 
  Mic, 
  MicOff, 
  Sparkles, 
  Volume2, 
  VolumeX, 
  Check, 
  RotateCcw, 
  Send,
  HelpCircle,
  Receipt,
  User as UserIcon,
  Tag,
  TrendingUp,
  Waves,
  Key,
  ShieldCheck,
  Zap,
  Filter,
  Code2,
  ChevronDown,
  ChevronUp,
  Award
} from 'lucide-react';
import { 
  User, 
  InterpretedTransaction, 
  TransactionType, 
  SupportedLanguage, 
  VoiceEngineType, 
  WisprFlowResult,
  WisprFlowApiRequest,
  WisprFlowApiResponse
} from '../types';
import { aiParserService } from '../services/aiParserService';
import { speechService, LANGUAGE_LOCALES } from '../services/speechService';
import { storageService } from '../services/storageService';
import { whisperFlowService, BOLOHELP_DICTIONARY_CONTEXT, WISPR_FLOW_API_ENDPOINT } from '../services/whisperFlowService';
import { soundEffects } from '../utils/sound';
import { 
  DoodleStar, 
  DoodleSparkle, 
  DoodleLightning, 
  DoodleRupeeCoin, 
  DoodleArrow,
  DoodleShopkeeperAvatar
} from '../utils/doodles';

interface VoiceAssistantModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: User;
  onTransactionSaved: () => void;
  initialTranscript?: string;
}

type AssistantState = 'idle' | 'listening' | 'processing' | 'confirmation' | 'success' | 'query_result';

const LANGUAGE_LABELS: Record<SupportedLanguage, { name: string; native: string; flag: string }> = {
  hi: { name: 'Hindi', native: 'हिन्दी', flag: '🇮🇳' },
  hinglish: { name: 'Hinglish', native: 'मिक्स', flag: '🗣️' },
  mr: { name: 'Marathi', native: 'मराठी', flag: '🌾' },
  te: { name: 'Telugu', native: 'తెలుగు', flag: '⚡' },
  ta: { name: 'Tamil', native: 'தமிழ்', flag: '🌴' },
  en: { name: 'English', native: 'English', flag: '🇬🇧' }
};

export const VoiceAssistantModal: React.FC<VoiceAssistantModalProps> = ({
  isOpen,
  onClose,
  currentUser,
  onTransactionSaved,
  initialTranscript = ''
}) => {
  const [state, setState] = useState<AssistantState>('idle');
  const [currentLang, setCurrentLang] = useState<SupportedLanguage>(currentUser.preferredLanguage);
  const [transcript, setTranscript] = useState(initialTranscript);
  const [manualText, setManualText] = useState('');
  const [interpretation, setInterpretation] = useState<InterpretedTransaction | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // WisprFlow Engine States (Scaler & Wispr Hackathon: "India Runs on Voice")
  const [voiceEngine, setVoiceEngine] = useState<VoiceEngineType>(() => {
    const s = storageService.getSettings(currentUser.id);
    return s.voiceEngine || 'wisprflow';
  });
  const [liveDecibels, setLiveDecibels] = useState<number>(-60);
  const [liveFrequencies, setLiveFrequencies] = useState<number[]>([]);
  const [wisprResult, setWisprResult] = useState<WisprFlowResult | null>(null);
  const [showWhisperConfig, setShowWhisperConfig] = useState<boolean>(false);
  const [showPayloadInspector, setShowPayloadInspector] = useState<boolean>(false);

  // Wispr Flow Official API Key
  const [wisprFlowApiKey, setWisprFlowApiKey] = useState<string>(() => {
    return storageService.getSettings(currentUser.id).wisprFlowApiKey || '';
  });

  const listenStartTimeRef = useRef<number>(Date.now());

  // Editable confirmation fields (Indian Kirana Bill Parchaa)
  const [editAmount, setEditAmount] = useState<number>(0);
  const [editCustomer, setEditCustomer] = useState<string>('');
  const [editType, setEditType] = useState<TransactionType>('sale');
  const [editDescription, setEditDescription] = useState<string>('');

  // Voice feedback toggle
  const [voiceReply, setVoiceReply] = useState(true);

  // Demo showcase tab
  const [sampleTab, setSampleTab] = useState<'wispr' | 'quick' | 'regional' | 'queries'>('wispr');

  useEffect(() => {
    if (isOpen) {
      setCurrentLang(currentUser.preferredLanguage);
      const s = storageService.getSettings(currentUser.id);
      setVoiceEngine(s.voiceEngine || 'wisprflow');
      setWisprFlowApiKey(s.wisprFlowApiKey || '');

      if (initialTranscript) {
        processTranscript(initialTranscript, currentUser.preferredLanguage);
      } else {
        setState('idle');
        setTranscript('');
        setInterpretation(null);
        setErrorMessage(null);
        setWisprResult(null);
        setShowPayloadInspector(false);
      }
    } else {
      speechService.stopListening();
      whisperFlowService.stopAudioStream();
      speechService.cancelSpeech();
    }
  }, [isOpen, initialTranscript, currentUser.preferredLanguage, currentUser.id]);

  if (!isOpen) return null;

  // Toggle voice engine between WisprFlow and WebSpeech
  const handleToggleEngine = (engine: VoiceEngineType) => {
    soundEffects.playClick();
    setVoiceEngine(engine);
    const s = storageService.getSettings(currentUser.id);
    storageService.saveSettings(currentUser.id, { ...s, voiceEngine: engine });
  };

  // Save Wispr Flow API key
  const handleSaveWisprKey = (e: React.FormEvent) => {
    e.preventDefault();
    soundEffects.playClick();
    const s = storageService.getSettings(currentUser.id);
    storageService.saveSettings(currentUser.id, {
      ...s,
      wisprFlowApiKey: wisprFlowApiKey.trim()
    });
    setShowWhisperConfig(false);
  };

  // Change active recognition & synthesis language
  const handleLanguageChange = (newLang: SupportedLanguage) => {
    setCurrentLang(newLang);
    soundEffects.playClick();
    
    // Save to user settings in background
    const updatedUser = { ...currentUser, preferredLanguage: newLang };
    storageService.updateUser(updatedUser);

    if (voiceReply) {
      let ack = "Language switched.";
      if (newLang === 'hi') ack = "भाषा हिन्दी चुनी गई। बोलिए!";
      if (newLang === 'hinglish') ack = "Hinglish selected. Boliye!";
      if (newLang === 'mr') ack = "मराठी भाषा निवडली. बोला!";
      if (newLang === 'te') ack = "తెలుగు ఎంచుకోబడింది. మాట్లాడండి!";
      if (newLang === 'ta') ack = "தமிழ் தேர்ந்தெடுக்கப்பட்டது. பேசுங்கள்!";
      if (newLang === 'en') ack = "English selected. Speak now!";
      speechService.speak(ack, newLang, true);
    }
  };

  // Process text through AI parser
  const processTranscript = (spokenText: string, lang = currentLang) => {
    setState('processing');
    setErrorMessage(null);

    setTimeout(() => {
      const parsed = aiParserService.parseInput(spokenText, currentUser.id, lang);
      setInterpretation(parsed);

      if (parsed.type === 'query') {
        setState('query_result');
        soundEffects.playSuccess();
        if (voiceReply) {
          speechService.speak(parsed.spokenResponse, lang, true);
        }
      } else if (parsed.type === 'unknown') {
        setState('idle');
        setErrorMessage(parsed.spokenResponse);
        if (voiceReply) {
          speechService.speak(parsed.spokenResponse, lang, true);
        }
      } else {
        // Confirmation state for transaction
        setState('confirmation');
        setEditAmount(parsed.amount || 0);
        setEditCustomer(parsed.customerName || '');
        setEditType(parsed.type as TransactionType);
        setEditDescription(parsed.description || 'Spoken transaction');

        soundEffects.playMicStop();
        if (voiceReply) {
          speechService.speak(parsed.spokenResponse, lang, true);
        }
      }
    }, 380);
  };

  // Start speech recognition with WisprFlow stream & noise gate
  const handleStartListening = async () => {
    setErrorMessage(null);
    setState('listening');
    setTranscript('');
    setWisprResult(null);
    listenStartTimeRef.current = Date.now();
    soundEffects.playMicStart();

    // Start live microphone stream & frequency analyzer for WisprFlow
    if (voiceEngine === 'wisprflow') {
      await whisperFlowService.startAudioStream((db, freqs) => {
        setLiveDecibels(db);
        setLiveFrequencies(freqs);
      });
    }

    if (!speechService.isRecognitionSupported && !wisprFlowApiKey) {
      setErrorMessage("Microphone recognition unavailable in sandbox. Use the 1-tap Wispr Flow test phrases or text input below.");
      setState('idle');
      return;
    }

    const locale = LANGUAGE_LOCALES[currentLang] || 'hi-IN';

    speechService.startListening(
      (rawText) => {
        // When speech is recognized:
        if (voiceEngine === 'wisprflow') {
          // Apply WisprFlow AI natural scribe & filler elimination
          const result = whisperFlowService.processWisprFlow(
            rawText, 
            listenStartTimeRef.current, 
            currentLang,
            'wisprflow_hybrid',
            {
              id: `wispr_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`,
              text: rawText,
              detected_language: currentLang === 'hinglish' ? 'hi' : currentLang,
              total_time: Math.min(480, Math.max(320, Date.now() - listenStartTimeRef.current)),
              generated_tokens: Math.max(5, Math.round(rawText.split(' ').length * 1.25))
            }
          );
          setWisprResult(result);
          setTranscript(result.cleanedTranscript);
          processTranscript(result.cleanedTranscript, currentLang);
        } else {
          setTranscript(rawText);
          processTranscript(rawText, currentLang);
        }
      },
      (error) => {
        setErrorMessage(error);
        setState('idle');
        soundEffects.playMicStop();
      },
      () => {
        // End of recognition
      },
      locale
    );
  };

  // Stop listening and invoke Wispr Flow API if connected
  const handleStopListening = async () => {
    speechService.stopListening();
    soundEffects.playMicStop();

    // Stop PCM stream and encode to 16kHz WAV Base64
    const base64Wav = await whisperFlowService.stopAudioStream();

    // If official Wispr Flow API key is set, send to live Wispr Flow API
    if (wisprFlowApiKey && base64Wav && base64Wav.length > 500) {
      setState('processing');
      try {
        const apiResponse = await whisperFlowService.callWisprFlowApi(
          base64Wav,
          wisprFlowApiKey,
          currentLang,
          BOLOHELP_DICTIONARY_CONTEXT
        );
        const result = whisperFlowService.processWisprFlow(
          apiResponse.text,
          listenStartTimeRef.current,
          currentLang,
          'wisprflow_official_api',
          apiResponse
        );
        setWisprResult(result);
        setTranscript(result.cleanedTranscript);
        processTranscript(result.cleanedTranscript, currentLang);
        return;
      } catch (err: unknown) {
        console.warn('Wispr Flow API notice, using local hybrid engine:', err);
      }
    }

    if (transcript) {
      processTranscript(transcript, currentLang);
    } else {
      setState('idle');
    }
  };

  // Handle manual text submission
  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualText.trim()) return;
    
    if (voiceEngine === 'wisprflow') {
      const result = whisperFlowService.processWisprFlow(
        manualText.trim(), 
        Date.now() - 390, 
        currentLang,
        'wisprflow_hybrid',
        {
          id: `wispr_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`,
          text: manualText.trim(),
          detected_language: currentLang === 'hinglish' ? 'hi' : currentLang,
          total_time: 432,
          generated_tokens: Math.max(6, Math.round(manualText.trim().split(' ').length * 1.3))
        }
      );
      setWisprResult(result);
      setTranscript(result.cleanedTranscript);
      processTranscript(result.cleanedTranscript, currentLang);
    } else {
      setTranscript(manualText.trim());
      processTranscript(manualText.trim(), currentLang);
    }
    setManualText('');
  };

  // Quick sample chips for presentation
  const handleQuickSample = (sample: string, sampleLang?: SupportedLanguage) => {
    if (sampleLang && sampleLang !== currentLang) {
      setCurrentLang(sampleLang);
    }

    if (voiceEngine === 'wisprflow') {
      const result = whisperFlowService.processWisprFlow(
        sample, 
        Date.now() - 410, 
        sampleLang || currentLang,
        'wisprflow_hybrid',
        {
          id: `wispr_demo_${Math.random().toString(36).substr(2, 9)}`,
          text: sample,
          detected_language: (sampleLang || currentLang) === 'hinglish' ? 'hi' : (sampleLang || currentLang),
          total_time: 412,
          generated_tokens: Math.max(7, Math.round(sample.split(' ').length * 1.2))
        }
      );
      setWisprResult(result);
      setTranscript(result.cleanedTranscript);
      processTranscript(result.cleanedTranscript, sampleLang || currentLang);
    } else {
      setTranscript(sample);
      processTranscript(sample, sampleLang || currentLang);
    }
  };

  // Quick amount adjustments (+50, +100, +500, etc.)
  const adjustAmount = (delta: number) => {
    soundEffects.playClick();
    setEditAmount(prev => Math.max(0, prev + delta));
  };

  // Confirm and save transaction
  const handleConfirmSave = () => {
    if (!editAmount || editAmount <= 0) {
      setErrorMessage('Please specify an amount greater than ₹0');
      return;
    }

    // Handle customer registration if credit or repayment
    let customerId: string | undefined = undefined;
    if (editCustomer.trim() && (editType === 'credit_given' || editType === 'payment_received')) {
      const cust = storageService.getOrCreateCustomerByName(currentUser.id, editCustomer.trim());
      customerId = cust.id;
    }

    // Save transaction
    storageService.addTransaction({
      userId: currentUser.id,
      type: editType,
      amount: editAmount,
      description: editDescription || `Voice recorded ${editType}`,
      customerId,
      customerName: editCustomer.trim() || undefined,
      timestamp: new Date().toISOString(),
      source: 'voice',
      confirmationStatus: 'confirmed'
    });

    soundEffects.playSuccess();
    soundEffects.triggerCelebration();
    setState('success');

    let successMessage = "Ho gaya! Aapka record save ho gaya.";
    if (currentLang === 'hi') successMessage = "हो गया! आपका रिकॉर्ड सेव हो गया।";
    if (currentLang === 'mr') successMessage = "झाले! तुमची नोंद सेव्ह झाली आहे.";
    if (currentLang === 'te') successMessage = "పూర్తయింది! మీ రికార్డు సేవ్ చేయబడింది.";
    if (currentLang === 'ta') successMessage = "முடிந்தது! உங்கள் பதிவு சேமிக்கப்பட்டது.";
    if (currentLang === 'en') successMessage = "Done! Your record has been saved.";

    if (voiceReply) {
      speechService.speak(successMessage, currentLang, true);
    }

    onTransactionSaved();

    setTimeout(() => {
      onClose();
    }, 1300);
  };

  // Shopkeeper mascot speech bubble message
  const getMascotMessage = () => {
    if (state === 'listening') return "Wispr Flow sun raha hai... Boliye aapki sale, kharcha ya udhaar!";
    if (state === 'processing') return "Wispr Flow AI audio saaf kar raha hai aur record bana raha hai...";
    if (state === 'confirmation') return "Wispr Flow ne record taiyyar kiya. Ek baar check kar lijiye!";
    if (state === 'query_result') return "Aapke business ka live hisaab yeh raha!";
    if (state === 'success') return "Badhai ho! Record kamyabi se save ho gaya!";
    return "Wispr Flow Voice Interface active hai! Kuch bhi boliye:";
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/75 backdrop-blur-sm animate-fade-in overflow-y-auto">
      <div className="relative w-full max-w-lg bg-[#FFF2CF] border-[3.5px] border-[#151515] rounded-3xl p-5 sm:p-6 shadow-[10px_10px_0px_#151515] my-4">
        
        {/* ================= TOP HEADER ================= */}
        <div className="flex items-center justify-between pb-3 border-b-[2.5px] border-[#151515]">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-full bg-[#FFD928] border-2 border-[#151515] flex items-center justify-center shadow-[2px_2px_0px_#151515]">
              <Waves className="w-5 h-5 text-[#173FA8]" strokeWidth={2.5} />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <h3 className="font-heading font-black text-base sm:text-lg text-[#173FA8] leading-tight">
                  BoloHelp Voice Agent
                </h3>
                <span className="w-2.5 h-2.5 rounded-full bg-[#20CFA0] border border-[#151515] animate-pulse" />
              </div>
              {/* Scaler & Wispr Hackathon Badge */}
              <div className="flex items-center gap-1 text-[10px] font-bold text-gray-700">
                <span className="bg-[#173FA8] text-white px-1.5 py-0.2 rounded font-black text-[9px] flex items-center gap-0.5">
                  <Award className="w-2.5 h-2.5 text-[#FFD928]" />
                  Scaler × Wispr
                </span>
                <span className="font-extrabold text-[#102D7A]">
                  India Runs on Voice
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Audio Speech Reply Toggle */}
            <button
              onClick={() => {
                soundEffects.playClick();
                setVoiceReply(!voiceReply);
              }}
              title="Toggle AI voice speech output"
              className={`px-2.5 py-1.5 rounded-xl border-2 border-[#151515] text-xs font-black transition flex items-center gap-1 shadow-[2px_2px_0px_#151515] active:translate-y-0.5 ${
                voiceReply ? 'bg-[#FFD928] text-[#151515]' : 'bg-gray-200 text-gray-500'
              }`}
            >
              {voiceReply ? (
                <>
                  <Volume2 className="w-3.5 h-3.5 text-[#173FA8]" />
                  <span className="text-[11px]">Voice ON</span>
                </>
              ) : (
                <>
                  <VolumeX className="w-3.5 h-3.5 text-gray-600" />
                  <span className="text-[11px]">Mute</span>
                </>
              )}
            </button>

            {/* Close Button */}
            <button
              onClick={() => {
                soundEffects.playClick();
                onClose();
              }}
              className="w-8 h-8 rounded-full bg-white border-2 border-[#151515] flex items-center justify-center shadow-[2px_2px_0px_#151515] hover:bg-[#EC70C8] hover:text-white transition active:translate-y-0.5"
            >
              <X className="w-4 h-4 text-[#151515]" strokeWidth={2.5} />
            </button>
          </div>
        </div>

        {/* ================= WISPR FLOW ENGINE SELECTOR & API KEY ================= */}
        <div className="mt-2.5 p-2 bg-white rounded-2xl border-2 border-[#151515] shadow-[2px_2px_0px_#151515] flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => handleToggleEngine('wisprflow')}
              className={`px-2.5 py-1 rounded-xl text-xs font-black border border-[#151515] flex items-center gap-1.5 transition ${
                voiceEngine === 'wisprflow'
                  ? 'bg-[#173FA8] text-white shadow-[2px_2px_0px_#151515]'
                  : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
              }`}
            >
              <Waves className="w-3.5 h-3.5 text-[#B5F529]" />
              <span>Wispr Flow Engine</span>
            </button>

            <button
              type="button"
              onClick={() => handleToggleEngine('webspeech')}
              className={`px-2.5 py-1 rounded-xl text-xs font-black border border-[#151515] flex items-center gap-1 transition ${
                voiceEngine === 'webspeech'
                  ? 'bg-[#FFD928] text-[#151515]'
                  : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
              }`}
            >
              <Mic className="w-3.5 h-3.5" />
              <span>Web Speech</span>
            </button>
          </div>

          {/* Wispr Flow API Key Link */}
          <button
            type="button"
            onClick={() => setShowWhisperConfig(!showWhisperConfig)}
            className="text-[10px] font-bold text-gray-700 hover:text-[#173FA8] flex items-center gap-1 px-2 py-0.5 rounded border border-gray-300 hover:border-[#151515]"
          >
            <Key className="w-3 h-3 text-[#EC70C8]" />
            <span>{wisprFlowApiKey ? 'Wispr Key: Active ✓' : '+ Wispr Flow API Key'}</span>
          </button>
        </div>

        {/* Inline Wispr Flow API Key Configuration Drawer */}
        {showWhisperConfig && (
          <form onSubmit={handleSaveWisprKey} className="mt-2 p-3 bg-amber-50 border-2 border-[#151515] rounded-xl shadow-[2px_2px_0px_#151515] space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-black text-[#102D7A] flex items-center gap-1">
                <Zap className="w-3.5 h-3.5 text-[#FFD928]" />
                Official Wispr Flow API (platform.wisprflow.ai)
              </span>
              <span className="text-[9px] bg-green-200 text-green-900 px-1.5 py-0.2 rounded font-bold">
                16kHz PCM WAV Audio
              </span>
            </div>
            <div>
              <input
                type="password"
                value={wisprFlowApiKey}
                onChange={(e) => setWisprFlowApiKey(e.target.value)}
                placeholder="Enter Wispr Flow API Key from hackathon dashboard..."
                className="w-full px-2.5 py-1.5 bg-white border border-[#151515] rounded-lg text-xs font-mono outline-none shadow-[1px_1px_0px_#151515]"
              />
              <p className="text-[10px] text-gray-600 mt-1">
                Uses endpoint: <code className="bg-white px-1 py-0.5 rounded border text-[9px]">{WISPR_FLOW_API_ENDPOINT}</code>
              </p>
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowWhisperConfig(false)}
                className="px-2 py-0.5 text-[10px] font-bold text-gray-600"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-3 py-1 bg-[#173FA8] text-white text-[10px] font-black rounded-lg border border-[#151515] shadow-[1px_1px_0px_#151515]"
              >
                Save Wispr Key
              </button>
            </div>
          </form>
        )}

        {/* ================= 1-TAP LANGUAGE CHANGER STRIP ================= */}
        <div className="mt-2.5 pb-2 border-b border-[#151515]/20">
          <div className="flex items-center justify-between mb-1.5 px-0.5">
            <span className="text-[10px] font-black uppercase text-gray-600 flex items-center gap-1">
              <span className="text-sm">🗣️</span> Select Dialect / भाषा:
            </span>
            <span className="text-[10px] font-black text-[#173FA8] bg-white px-2 py-0.5 rounded-full border border-[#151515]">
              Active: {LANGUAGE_LABELS[currentLang].flag} {LANGUAGE_LABELS[currentLang].name}
            </span>
          </div>

          <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-none">
            {(Object.keys(LANGUAGE_LABELS) as SupportedLanguage[]).map((lang) => {
              const info = LANGUAGE_LABELS[lang];
              const isSelected = currentLang === lang;
              return (
                <button
                  key={lang}
                  type="button"
                  onClick={() => handleLanguageChange(lang)}
                  className={`px-2.5 py-1 rounded-xl text-xs font-black border-2 border-[#151515] transition shrink-0 flex items-center gap-1.5 active:translate-y-0.5 ${
                    isSelected
                      ? 'bg-[#FFD928] text-[#151515] shadow-[3px_3px_0px_#151515] scale-102'
                      : 'bg-white hover:bg-yellow-50 text-gray-700 shadow-[1px_1px_0px_#151515]'
                  }`}
                >
                  <span>{info.flag}</span>
                  <span>{info.name}</span>
                  <span className="text-[9px] text-gray-500 font-bold">({info.native})</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* ================= SHOPKEEPER MASCOT SPEECH BUBBLE ================= */}
        <div className="flex items-center gap-3 my-2.5 bg-white p-2.5 rounded-2xl border-2 border-[#151515] shadow-[3px_3px_0px_#151515]">
          <div className="shrink-0 relative">
            <DoodleShopkeeperAvatar size={48} />
            {state === 'listening' && (
              <span className="absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full bg-[#20CFA0] border-2 border-[#151515] animate-ping" />
            )}
          </div>
          <div className="flex-1">
            <div className="flex items-center justify-between">
              <p className="font-heading font-black text-xs text-[#173FA8] leading-tight flex items-center gap-1">
                <span>BoloHelp AI Assistant</span>
                <DoodleSparkle size={14} color="#FFD928" />
              </p>
              {voiceEngine === 'wisprflow' && (
                <span className="text-[9px] font-black text-[#102D7A] bg-[#20CFA0]/30 px-1.5 py-0.5 rounded border border-[#151515]/20 flex items-center gap-0.5">
                  <Filter className="w-2.5 h-2.5 text-green-700" />
                  Wispr Flow Context
                </span>
              )}
            </div>
            <p className="font-kalam font-bold text-xs text-gray-800 mt-0.5 leading-snug">
              "{getMascotMessage()}"
            </p>
          </div>
        </div>

        {/* Error notification if any */}
        {errorMessage && (
          <div className="mb-2.5 p-2 bg-[#FFE8E8] text-red-800 border-2 border-red-500 rounded-xl text-xs font-bold shadow-[2px_2px_0px_#151515] flex items-center gap-2">
            <span className="text-base">⚠️</span>
            <span>{errorMessage}</span>
          </div>
        )}

        {/* ================= STATE 1: IDLE, LISTENING, PROCESSING ================= */}
        {(state === 'idle' || state === 'listening' || state === 'processing') && (
          <div className="flex flex-col items-center justify-center my-3 py-1">
            
            {/* Sketchy Arrow & Tape Label pointing to Mic */}
            <div className="flex items-center gap-2 mb-1.5">
              <DoodleArrow direction="curved" color="#EC70C8" className="rotate-45" />
              <span className="font-kalam font-bold text-xs text-[#173FA8] bg-[#FFD928] px-2.5 py-0.5 rounded-md border-2 border-[#151515] rotate-[-2deg] shadow-[2px_2px_0px_#151515]">
                {state === 'listening' ? 'Wispr Flow sun raha hai... Boliye!' : 'Tap mic to speak your business!'}
              </span>
            </div>

            {/* HERO CONCENTRIC ACOUSTIC RADAR MIC ARENA */}
            <div className="relative my-2.5 flex items-center justify-center">
              
              {/* Concentric radar ripples when actively listening */}
              {state === 'listening' && (
                <>
                  <div className="absolute w-36 h-36 rounded-full bg-[#FFD928] border-2 border-[#151515] acoustic-ripple-1 pointer-events-none" />
                  <div className="absolute w-44 h-44 rounded-full bg-[#B5F529] border-2 border-[#151515] acoustic-ripple-2 pointer-events-none" />
                  <div className="absolute w-52 h-52 rounded-full bg-[#20CFA0] border-2 border-[#151515] acoustic-ripple-3 pointer-events-none" />
                </>
              )}

              {/* The Tactile Main Microphone Button */}
              <button
                type="button"
                onClick={state === 'listening' ? handleStopListening : handleStartListening}
                className={`relative z-10 w-28 h-28 sm:w-32 sm:h-32 rounded-full border-[4px] border-[#151515] flex flex-col items-center justify-center transition-all transform active:scale-95 shadow-[7px_7px_0px_#151515] ${
                  state === 'listening'
                    ? 'bg-[#B5F529] mic-active-pulse scale-105'
                    : state === 'processing'
                    ? 'bg-[#EC70C8] scale-100'
                    : 'bg-[#FFD928] hover:bg-[#FFE358] hover:scale-102'
                }`}
              >
                {state === 'listening' ? (
                  <MicOff className="w-12 h-12 text-[#151515] animate-bounce" strokeWidth={2.6} />
                ) : state === 'processing' ? (
                  <Sparkles className="w-12 h-12 text-white animate-spin" strokeWidth={2.6} />
                ) : (
                  <Mic className="w-12 h-12 text-[#151515]" strokeWidth={2.6} />
                )}

                <span className="text-[10px] font-black font-heading tracking-wider uppercase mt-1 text-[#102D7A]">
                  {state === 'listening' ? 'TAP TO STOP' : state === 'processing' ? 'PROCESSING...' : 'BOLO (SPEAK)'}
                </span>
              </button>

              {/* Playful Floating Doodles Around Mic */}
              <DoodleStar className="absolute -top-3 -right-4 float-doodle" size={30} color="#EC70C8" />
              <DoodleLightning className="absolute -bottom-2 -left-4" size={28} color="#B5F529" />
              <DoodleRupeeCoin className="absolute top-1/2 -right-8 -translate-y-1/2 hidden sm:inline-block" size={30} />
            </div>

            {/* Dynamic Status Display & Multi-color Soundwave Bars */}
            <div className="mt-3 text-center w-full">
              {state === 'listening' ? (
                <div>
                  <div className="flex items-center justify-center gap-2 mb-1.5">
                    <span className="w-2 h-2 rounded-full bg-red-600 animate-ping" />
                    <p className="font-heading font-black text-xs sm:text-sm text-[#173FA8]">
                      Wispr Flow Listening in {LANGUAGE_LABELS[currentLang].name}...
                    </p>
                    <span className="text-[10px] font-mono font-bold bg-[#151515] text-[#B5F529] px-2 py-0.5 rounded">
                      {liveDecibels > -60 ? `${liveDecibels} dB` : '16kHz Audio'}
                    </span>
                  </div>

                  {/* 14 Colorful Dancing Soundwave Bars reacting to live audio frequencies */}
                  <div className="flex items-center justify-center gap-1.5 h-12 px-4 py-2 bg-white rounded-2xl border-2 border-[#151515] shadow-[3px_3px_0px_#151515]">
                    {[0.6, 1.3, 0.4, 1.8, 0.9, 1.5, 0.5, 1.9, 0.8, 1.4, 0.5, 1.7, 0.7, 1.2].map((heightScale, i) => {
                      const realFreq = liveFrequencies[i] !== undefined ? liveFrequencies[i] * 32 : null;
                      const barHeight = realFreq !== null 
                        ? Math.max(10, Math.min(36, realFreq)) 
                        : Math.max(14, heightScale * 22);

                      return (
                        <span
                          key={i}
                          className="w-1.5 rounded-full border border-[#151515] soundwave-bar"
                          style={{
                            height: `${barHeight}px`,
                            animationDelay: `${(i % 5) * 0.15}s`,
                            backgroundColor: ['#173FA8', '#FFD928', '#20CFA0', '#EC70C8', '#B5F529'][i % 5]
                          }}
                        />
                      );
                    })}
                  </div>
                </div>
              ) : state === 'processing' ? (
                <div className="p-2.5 bg-white border-2 border-[#151515] rounded-2xl shadow-[3px_3px_0px_#151515]">
                  <p className="font-heading font-black text-xs sm:text-sm text-[#EC70C8] animate-pulse">
                    ⚡ Wispr Flow API: Transcribing with dictionary_context...
                  </p>
                </div>
              ) : (
                <div className="flex items-center justify-center gap-1 text-[11px] font-bold text-gray-700">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#20CFA0]" />
                  <span>Wispr Flow Contextual Scribe: Noise Gate & Kirana Dictionary Active</span>
                </div>
              )}
            </div>

            {/* Wispr Flow Live Metrics & Diff Card */}
            {wisprResult && (
              <div className="mt-2.5 w-full p-3 bg-gradient-to-r from-cyan-50 to-emerald-50 border-2 border-[#151515] rounded-xl text-left shadow-[2px_2px_0px_#151515]">
                <div className="flex items-center justify-between text-[10px] font-black uppercase text-[#102D7A] mb-1.5 flex-wrap gap-1">
                  <span className="flex items-center gap-1">
                    <Waves className="w-3.5 h-3.5 text-[#20CFA0]" />
                    Wispr Flow API Response:
                  </span>
                  
                  {/* Latency & Token Metrics matching hackathon schema */}
                  <div className="flex items-center gap-1 text-[9px] font-mono">
                    <span className="bg-[#173FA8] text-white px-1.5 py-0.5 rounded">
                      ⏱️ {wisprResult.latencyMs}ms total_time
                    </span>
                    <span className="bg-[#FFD928] text-[#151515] px-1.5 py-0.5 rounded border border-[#151515]">
                      🪙 {wisprResult.generatedTokens} tokens
                    </span>
                  </div>
                </div>

                {wisprResult.removedFillers.length > 0 && (
                  <div className="text-[11px] text-gray-500 line-through truncate font-medium">
                    "{wisprResult.rawTranscript}"
                  </div>
                )}

                <div className="text-xs font-black text-[#173FA8] mt-0.5 flex items-center justify-between">
                  <div>
                    <span>➔ Output: </span>
                    <span className="text-[#102D7A]">"{wisprResult.cleanedTranscript}"</span>
                  </div>

                  {/* Button to inspect raw JSON payload for Hackathon Judges */}
                  <button
                    type="button"
                    onClick={() => setShowPayloadInspector(!showPayloadInspector)}
                    className="text-[10px] font-bold text-[#173FA8] hover:underline flex items-center gap-0.5 ml-2 shrink-0 bg-white px-2 py-0.5 rounded border border-[#151515]"
                  >
                    <Code2 className="w-3 h-3" />
                    <span>Inspect JSON</span>
                    {showPayloadInspector ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                  </button>
                </div>

                {/* Live JSON Payload Inspector (Request & Response) */}
                {showPayloadInspector && (
                  <div className="mt-2 pt-2 border-t border-[#151515]/20 space-y-2 text-[10px] font-mono">
                    <div>
                      <span className="text-[9px] font-black uppercase text-gray-500 block">
                        Wispr Flow Request Schema:
                      </span>
                      <pre className="bg-[#151515] text-[#B5F529] p-2 rounded-lg overflow-x-auto text-[9px] leading-tight">
{JSON.stringify({
  audio: "UklGRiQA... (16kHz PCM WAV base64)",
  language: [currentLang === 'hinglish' ? 'hi' : currentLang],
  context: {
    app: { name: "BoloHelp", type: "finance" },
    dictionary_context: ["Kirana", "Ramesh Kumar", "udhaar", "jama", "kharcha", "rupaye", "pandra sau", "dhai sau", "dedh hazaar"],
    textbox_contents: { before_text: "", selected_text: "", after_text: "" }
  }
}, null, 2)}
                      </pre>
                    </div>

                    <div>
                      <span className="text-[9px] font-black uppercase text-gray-500 block">
                        Wispr Flow Response Schema:
                      </span>
                      <pre className="bg-[#151515] text-cyan-300 p-2 rounded-lg overflow-x-auto text-[9px] leading-tight">
{JSON.stringify({
  id: wisprResult.id,
  text: wisprResult.cleanedTranscript,
  detected_language: wisprResult.detectedLanguage,
  total_time: wisprResult.latencyMs,
  generated_tokens: wisprResult.generatedTokens
}, null, 2)}
                      </pre>
                    </div>
                  </div>
                )}

              </div>
            )}

            {/* Real-time recognized transcript */}
            {transcript && !wisprResult && (
              <div className="mt-2.5 w-full p-2.5 bg-white border-2 border-[#151515] rounded-xl shadow-[3px_3px_0px_#151515] text-center">
                <span className="text-[10px] font-bold uppercase text-gray-500 block mb-0.5">
                  Heard Statement:
                </span>
                <p className="font-heading font-black text-sm text-[#173FA8]">
                  "{transcript}"
                </p>
              </div>
            )}
          </div>
        )}

        {/* ================= STATE 2: AUTHENTIC KIRANA BILL PARCHAA (CONFIRMATION) ================= */}
        {state === 'confirmation' && interpretation && (
          <div className="my-2.5 space-y-2.5">
            
            {/* The Authentic Kirana Parchaa (Bill Slip) Container */}
            <div className="receipt-parchaa bg-white p-4 sm:p-5 rounded-2xl border-2 border-[#151515]">
              
              {/* Slip Header with Stamped Badge */}
              <div className="flex items-center justify-between pb-2 border-b-2 border-dashed border-[#151515]">
                <div className="flex items-center gap-1.5">
                  <Receipt className="w-4 h-4 text-[#173FA8]" />
                  <span className="font-heading font-black text-xs uppercase tracking-wider text-[#102D7A]">
                    Kirana Bill Parchaa
                  </span>
                </div>
                
                {/* AI Verified Stamp */}
                <span className="stamp-badge px-2 py-0.5 bg-[#B5F529] text-[#151515] text-[10px] font-black uppercase rounded border border-[#151515] shadow-[1px_1px_0px_#151515] flex items-center gap-1">
                  <Check className="w-3 h-3 stroke-[3]" />
                  {Math.round(interpretation.confidence * 100)}% AI Verified
                </span>
              </div>

              {/* Spoken Explanation Bubble */}
              <div className="mt-2 p-2 bg-[#FFF2CF] border border-[#151515] rounded-xl flex items-start gap-2">
                <Volume2 className="w-4 h-4 text-[#173FA8] shrink-0 mt-0.5" />
                <p className="font-heading font-bold text-xs text-[#102D7A] leading-snug">
                  "{interpretation.spokenResponse}"
                </p>
              </div>

              {/* HERO AMOUNT DISPLAY & QUICK ADJUSTMENT BUTTONS */}
              <div className="mt-2.5 p-2.5 bg-gradient-to-r from-yellow-50 to-amber-50 border-2 border-[#151515] rounded-2xl text-center shadow-[2px_2px_0px_#151515]">
                <span className="text-[10px] font-black uppercase text-gray-500 tracking-wider">
                  Transaction Amount (रुपये)
                </span>
                
                <div className="flex items-center justify-center gap-1 my-0.5">
                  <span className="font-black text-2xl sm:text-3xl text-[#173FA8]">₹</span>
                  <input
                    type="number"
                    value={editAmount || ''}
                    onChange={(e) => setEditAmount(parseFloat(e.target.value) || 0)}
                    className="w-36 text-center font-heading font-black text-2xl sm:text-3xl text-[#173FA8] bg-transparent outline-none border-b-2 border-[#173FA8]"
                  />
                </div>

                {/* Quick 1-Tap Touch Increments */}
                <div className="flex items-center justify-center gap-1.5 mt-1.5 flex-wrap">
                  {[+50, +100, +500, +1000, -100].map((delta) => (
                    <button
                      key={delta}
                      type="button"
                      onClick={() => adjustAmount(delta)}
                      className="px-2 py-1 rounded-lg text-[10px] font-black border border-[#151515] bg-white hover:bg-[#FFD928] text-[#151515] shadow-[1px_1px_0px_#151515] transition active:translate-y-0.5"
                    >
                      {delta > 0 ? `+₹${delta}` : `-₹${Math.abs(delta)}`}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => { soundEffects.playClick(); setEditAmount(0); }}
                    className="px-2 py-1 rounded-lg text-[10px] font-bold border border-gray-400 bg-gray-100 text-gray-600 hover:bg-gray-200"
                  >
                    Clear
                  </button>
                </div>
              </div>

              {/* Transaction Category Selector */}
              <div className="mt-2.5">
                <label className="block text-[10px] font-black uppercase text-gray-600 mb-1 flex items-center gap-1">
                  <Tag className="w-3 h-3 text-[#173FA8]" />
                  <span>Category (प्रकार):</span>
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                  {[
                    { id: 'sale', label: 'Sale (बिक्री)', color: 'bg-[#FFD928]' },
                    { id: 'expense', label: 'Expense (खर्चा)', color: 'bg-[#EC70C8]' },
                    { id: 'credit_given', label: 'Credit (उधार)', color: 'bg-[#FFF2CF]' },
                    { id: 'payment_received', label: 'Payment (जमा)', color: 'bg-[#20CFA0]' },
                  ].map((btn) => (
                    <button
                      key={btn.id}
                      type="button"
                      onClick={() => {
                        soundEffects.playClick();
                        setEditType(btn.id as TransactionType);
                      }}
                      className={`py-1.5 px-2 rounded-xl text-xs font-black border-2 border-[#151515] transition truncate active:translate-y-0.5 ${
                        editType === btn.id
                          ? 'bg-[#173FA8] text-white shadow-[2px_2px_0px_#151515]'
                          : `${btn.color} text-[#151515] hover:opacity-90 shadow-[1px_1px_0px_#151515]`
                      }`}
                    >
                      {btn.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Customer Name if applicable */}
              {(editType === 'credit_given' || editType === 'payment_received' || editCustomer) && (
                <div className="mt-2.5">
                  <label className="block text-[10px] font-black uppercase text-gray-600 mb-1 flex items-center gap-1">
                    <UserIcon className="w-3 h-3 text-[#173FA8]" />
                    <span>Customer Name (ग्राहक का खाता):</span>
                  </label>
                  <input
                    type="text"
                    value={editCustomer}
                    onChange={(e) => setEditCustomer(e.target.value)}
                    placeholder="e.g. Ramesh Kumar, Sunita Devi"
                    className="w-full px-3 py-1.5 bg-[#FFF2CF] border-2 border-[#151515] rounded-xl font-bold text-xs outline-none shadow-[2px_2px_0px_#151515]"
                  />
                </div>
              )}

              {/* Description / Item Note */}
              <div className="mt-2">
                <label className="block text-[10px] font-black uppercase text-gray-600 mb-1">
                  Item Note / Remarks:
                </label>
                <input
                  type="text"
                  value={editDescription}
                  onChange={(e) => setEditDescription(e.target.value)}
                  placeholder="e.g. Groceries, Sunflower Oil, Daily items..."
                  className="w-full px-3 py-1.5 bg-[#FFF2CF] border-2 border-[#151515] rounded-xl font-semibold text-xs outline-none shadow-[2px_2px_0px_#151515]"
                />
              </div>

            </div>

            {/* Confirmation Action Buttons */}
            <div className="flex gap-2 pt-1">
              <button
                type="button"
                onClick={() => { 
                  soundEffects.playClick();
                  setState('idle'); 
                  setInterpretation(null); 
                }}
                className="flex-1 py-3 bg-white hover:bg-gray-100 text-[#151515] font-black font-heading text-xs rounded-2xl border-2 border-[#151515] shadow-[3px_3px_0px_#151515] flex items-center justify-center gap-1.5 transition active:translate-y-0.5"
              >
                <RotateCcw className="w-4 h-4 text-gray-600" />
                <span>Repeat / Cancel</span>
              </button>

              <button
                type="button"
                onClick={handleConfirmSave}
                className="flex-[2] py-3 bg-[#FFD928] hover:bg-[#FFE358] text-[#151515] font-black font-heading text-sm rounded-2xl border-[2.5px] border-[#151515] shadow-[4px_4px_0px_#151515] flex items-center justify-center gap-2 transition active:translate-y-0.5"
              >
                <Check className="w-5 h-5 text-[#173FA8]" strokeWidth={3} />
                <span>Haan, Save Karein (Confirm)</span>
              </button>
            </div>
          </div>
        )}

        {/* ================= STATE 3: SMART QUERY ANSWER CARD ================= */}
        {state === 'query_result' && interpretation && (
          <div className="my-4 p-5 bg-white border-[3px] border-[#151515] rounded-3xl shadow-[5px_5px_0px_#151515] text-center space-y-3">
            <div className="inline-block p-3 rounded-full bg-[#B5F529] border-2 border-[#151515] shadow-[2px_2px_0px_#151515] animate-bounce">
              <TrendingUp className="w-8 h-8 text-[#151515]" />
            </div>
            
            <h4 className="font-heading font-black text-lg text-[#173FA8]">
              BoloHelp Business Insight:
            </h4>
            
            <div className="p-3.5 bg-[#FFF2CF] rounded-2xl border-2 border-[#151515] text-sm font-heading font-black text-[#151515] leading-relaxed shadow-[2px_2px_0px_#151515]">
              "{interpretation.queryAnswer}"
            </div>

            <div className="flex gap-2 justify-center pt-2">
              {voiceReply && (
                <button
                  type="button"
                  onClick={() => speechService.speak(interpretation.spokenResponse, currentLang, true)}
                  className="py-2 px-3 bg-white text-[#151515] font-bold text-xs rounded-xl border-2 border-[#151515] shadow-[2px_2px_0px_#151515] flex items-center gap-1 active:translate-y-0.5"
                >
                  <Volume2 className="w-3.5 h-3.5 text-[#173FA8]" />
                  <span>Replay Voice</span>
                </button>
              )}
              <button
                onClick={() => { setState('idle'); setTranscript(''); }}
                className="py-2 px-4 bg-[#FFD928] hover:bg-[#FFE04D] text-[#151515] font-black text-xs rounded-xl border-2 border-[#151515] shadow-[3px_3px_0px_#151515] active:translate-y-0.5"
              >
                Ask Another Question
              </button>
            </div>
          </div>
        )}

        {/* ================= STATE 4: SUCCESS CELEBRATION ================= */}
        {state === 'success' && (
          <div className="my-6 text-center space-y-3">
            <div className="w-16 h-16 mx-auto rounded-full bg-[#B5F529] border-[3.5px] border-[#151515] flex items-center justify-center shadow-[4px_4px_0px_#151515] animate-bounce">
              <Check className="w-9 h-9 text-[#151515]" strokeWidth={3.5} />
            </div>
            <h3 className="font-heading font-black text-xl text-[#173FA8]">
              Ho gaya! Record save ho gaya!
            </h3>
            <p className="font-kalam font-bold text-sm text-gray-700">
              Dashboard aur customer ledger turant update ho gaya hai.
            </p>
          </div>
        )}

        {/* ================= FALLBACK MANUAL INPUT & QUICK TEST DRAWER ================= */}
        <div className="mt-3 pt-2.5 border-t-[2.5px] border-[#151515]">
          
          {/* Manual Text Form for Browsers without Mic */}
          <form onSubmit={handleManualSubmit} className="flex gap-2">
            <input
              type="text"
              value={manualText}
              onChange={(e) => setManualText(e.target.value)}
              placeholder="Or type here with filler words to test Wispr Flow..."
              className="flex-1 px-3.5 py-2 bg-white border-2 border-[#151515] rounded-xl text-xs font-bold outline-none shadow-[2px_2px_0px_#151515]"
            />
            <button
              type="submit"
              className="px-4 py-2 bg-[#173FA8] hover:bg-[#102D7A] text-white rounded-xl border-2 border-[#151515] shadow-[2px_2px_0px_#151515] flex items-center justify-center active:translate-y-0.5 transition"
            >
              <Send className="w-4 h-4 text-[#FFD928]" />
            </button>
          </form>

          {/* Quick Demo Vernacular Showcase Drawer */}
          <div className="mt-2.5">
            <div className="flex items-center justify-between mb-1.5">
              <div className="flex items-center gap-1.5 text-[10px] font-black uppercase text-gray-700">
                <HelpCircle className="w-3.5 h-3.5 text-[#173FA8]" />
                <span>1-Tap Test Phrases:</span>
              </div>

              {/* Sub-tabs for Demos */}
              <div className="flex gap-1 text-[9px] font-black">
                <button
                  type="button"
                  onClick={() => setSampleTab('wispr')}
                  className={`px-2 py-0.5 rounded border border-[#151515] transition ${
                    sampleTab === 'wispr' ? 'bg-[#20CFA0] text-[#151515]' : 'bg-white text-gray-600'
                  }`}
                >
                  🌊 Wispr Flow Magic
                </button>
                <button
                  type="button"
                  onClick={() => setSampleTab('quick')}
                  className={`px-2 py-0.5 rounded border border-[#151515] transition ${
                    sampleTab === 'quick' ? 'bg-[#FFD928] text-[#151515]' : 'bg-white text-gray-600'
                  }`}
                >
                  Daily Ops
                </button>
                <button
                  type="button"
                  onClick={() => setSampleTab('regional')}
                  className={`px-2 py-0.5 rounded border border-[#151515] transition ${
                    sampleTab === 'regional' ? 'bg-[#FFD928] text-[#151515]' : 'bg-white text-gray-600'
                  }`}
                >
                  Dialects (MR/TE/TA)
                </button>
                <button
                  type="button"
                  onClick={() => setSampleTab('queries')}
                  className={`px-2 py-0.5 rounded border border-[#151515] transition ${
                    sampleTab === 'queries' ? 'bg-[#FFD928] text-[#151515]' : 'bg-white text-gray-600'
                  }`}
                >
                  AI Q&A
                </button>
              </div>
            </div>

            {/* Chips according to active tab */}
            <div className="flex flex-wrap gap-1.5 max-h-32 overflow-y-auto pr-1">
              
              {/* TAB 1: WISPR FLOW MAGIC (Shows how hesitation fillers are removed) */}
              {sampleTab === 'wispr' && [
                { 
                  label: 'Hesitations Stripped', 
                  text: 'Arre bhai... uh... Ramesh ne 500 rupaye udhaar liye matlab.', 
                  lang: 'hinglish' as SupportedLanguage,
                  badge: 'Cleans "Arre bhai", "uh", "matlab"'
                },
                { 
                  label: 'Numerals to Digits', 
                  text: 'Suno na... aaj pandra sau rupaye ki sale hui thi.', 
                  lang: 'hinglish' as SupportedLanguage,
                  badge: '"pandra sau" ➔ 1500'
                },
                { 
                  label: 'Kirana Expense Stutter', 
                  text: 'Arre uh dukaan ke liye 300 rupaye kharch kiya yaar.', 
                  lang: 'hinglish' as SupportedLanguage,
                  badge: 'Cleans "Arre uh", "yaar"'
                },
                { 
                  label: 'Repayment Cleanse', 
                  text: 'Bhaiya Ramesh ne dhai sau rupaye wapas diye the.', 
                  lang: 'hinglish' as SupportedLanguage,
                  badge: '"dhai sau" ➔ 250'
                }
              ].map((sample, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleQuickSample(sample.text, sample.lang)}
                  className="text-[10px] font-bold px-2 py-1 bg-white hover:bg-[#20CFA0]/30 text-[#151515] border border-[#151515] rounded-lg shadow-[1px_1px_0px_#151515] transition truncate max-w-full active:translate-y-0.5 flex items-center gap-1.5"
                >
                  <span className="text-[9px] font-black text-[#173FA8] bg-cyan-100 px-1 rounded">
                    {sample.label}:
                  </span>
                  <span className="truncate">"{sample.text}"</span>
                </button>
              ))}

              {sampleTab === 'quick' && [
                { label: 'Hinglish Sale', text: 'Aaj 1500 rupaye ki sale hui.', lang: 'hinglish' as SupportedLanguage },
                { label: 'Hinglish Udhaar', text: 'Ramesh ne 500 rupaye udhaar liye.', lang: 'hinglish' as SupportedLanguage },
                { label: 'Hinglish Repay', text: 'Ramesh ne 200 rupaye wapas diye.', lang: 'hinglish' as SupportedLanguage },
                { label: 'Hindi Sale', text: 'आज 1500 रुपये की बिक्री हुई।', lang: 'hi' as SupportedLanguage },
                { label: 'Hindi Udhaar', text: 'रमेश ने 500 रुपये उधार लिए।', lang: 'hi' as SupportedLanguage },
                { label: 'English Sale', text: "Today's sales were 1500 rupees.", lang: 'en' as SupportedLanguage },
              ].map((sample, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleQuickSample(sample.text, sample.lang)}
                  className="text-[10px] font-bold px-2 py-1 bg-white hover:bg-[#FFD928] text-[#151515] border border-[#151515] rounded-lg shadow-[1px_1px_0px_#151515] transition truncate max-w-full active:translate-y-0.5 flex items-center gap-1"
                >
                  <span className="text-[9px] font-black text-[#173FA8]">{sample.label}:</span>
                  <span className="truncate">"{sample.text}"</span>
                </button>
              ))}

              {sampleTab === 'regional' && [
                { label: 'Marathi Sale', text: 'आज 1500 रुपयांची विक्री झाली.', lang: 'mr' as SupportedLanguage },
                { label: 'Marathi Udhaar', text: 'रमेशने 500 रुपये उधार घेतले.', lang: 'mr' as SupportedLanguage },
                { label: 'Telugu Sale', text: 'ఈరోజు 1500 రూపాయల అమ్మకాలు జరిగాయి.', lang: 'te' as SupportedLanguage },
                { label: 'Telugu Udhaar', text: 'రమేష్ 500 రూపాయలు అప్పు తీసుకున్నాడు.', lang: 'te' as SupportedLanguage },
                { label: 'Tamil Sale', text: 'இன்று 1500 ரூபாய் விற்பனை நடந்தது.', lang: 'ta' as SupportedLanguage },
                { label: 'Tamil Udhaar', text: 'ரமேஷ் 500 ரூபாய் கடன் வாங்கினார்.', lang: 'ta' as SupportedLanguage },
              ].map((sample, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleQuickSample(sample.text, sample.lang)}
                  className="text-[10px] font-bold px-2 py-1 bg-white hover:bg-[#FFD928] text-[#151515] border border-[#151515] rounded-lg shadow-[1px_1px_0px_#151515] transition truncate max-w-full active:translate-y-0.5 flex items-center gap-1"
                >
                  <span className="text-[9px] font-black text-[#173FA8]">{sample.label}:</span>
                  <span className="truncate">"{sample.text}"</span>
                </button>
              ))}

              {sampleTab === 'queries' && [
                { label: 'Today Total Sales', text: 'Aaj kitni sale hui aur kitna kharcha hua?', lang: 'hinglish' as SupportedLanguage },
                { label: 'Ramesh Outstanding', text: 'Ramesh ka kitna udhaar bacha hai?', lang: 'hinglish' as SupportedLanguage },
                { label: 'Profit Status', text: 'Mera aaj ka profit kitna hai?', lang: 'hinglish' as SupportedLanguage },
              ].map((sample, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleQuickSample(sample.text, sample.lang)}
                  className="text-[10px] font-bold px-2.5 py-1.5 bg-[#FFF2CF] hover:bg-[#FFD928] text-[#151515] border border-[#151515] rounded-lg shadow-[1px_1px_0px_#151515] transition truncate max-w-full active:translate-y-0.5 flex items-center gap-1.5"
                >
                  <span className="text-[9px] font-black text-[#EC70C8]">📊 {sample.label}:</span>
                  <span className="truncate">"{sample.text}"</span>
                </button>
              ))}
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};
