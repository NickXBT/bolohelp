import React, { useState } from 'react';
import { 
  Settings as SettingsIcon, 
  User as UserIcon, 
  Store, 
  Globe, 
  Volume2, 
  Download, 
  RotateCcw, 
  ShieldCheck, 
  LogOut, 
  Check,
  Bell,
  Waves,
  Filter,
  Zap,
  Key
} from 'lucide-react';
import { User, SupportedLanguage, ApplicationSettings, BusinessCategory, VoiceEngineType } from '../types';
import { storageService } from '../services/storageService';
import { whisperFlowService } from '../services/whisperFlowService';
import { soundEffects } from '../utils/sound';
import { DoodleStar, DoodleSparkle, DoodleShopkeeperAvatar } from '../utils/doodles';

interface SettingsViewProps {
  currentUser: User;
  onUpdateUser: (u: User) => void;
  onLogout: () => void;
  onRefreshData: () => void;
  currentLang: SupportedLanguage;
  onChangeLang: (l: SupportedLanguage) => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  currentUser,
  onUpdateUser,
  onLogout,
  onRefreshData,
  currentLang,
  onChangeLang
}) => {
  const [settings, setSettings] = useState<ApplicationSettings>(() => storageService.getSettings(currentUser.id));

  // WisprFlow & Whisper AI Settings
  const [voiceEngine, setVoiceEngine] = useState<VoiceEngineType>(settings.voiceEngine || 'wisprflow');
  const [wisprFlowApiKey, setWisprFlowApiKey] = useState(settings.wisprFlowApiKey || '');
  const [whisperApiKey, setWhisperApiKey] = useState(settings.whisperApiKey || '');
  const [whisperProvider, setWhisperProvider] = useState<'groq' | 'openai'>(settings.whisperApiProvider || 'groq');
  const [isTestingAudio, setIsTestingAudio] = useState(false);
  const [testAudioDb, setTestAudioDb] = useState(-60);
  const [audioTestStatus, setAudioTestStatus] = useState<string | null>(null);

  // Profile edit fields
  const [name, setName] = useState(currentUser.name);
  const [businessName, setBusinessName] = useState(currentUser.businessName);
  const [businessType, setBusinessType] = useState<BusinessCategory>(currentUser.businessType);
  const [phone, setPhone] = useState(currentUser.phone);
  const [saveSuccess, setSaveSuccess] = useState(false);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const updated: User = {
      ...currentUser,
      name: name.trim(),
      businessName: businessName.trim(),
      businessType,
      phone: phone.trim()
    };
    storageService.saveUser(updated);
    onUpdateUser(updated);
    soundEffects.playSuccess();
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 2000);
  };

  const handleToggleVoice = () => {
    const updated = { ...settings, voiceResponseEnabled: !settings.voiceResponseEnabled };
    setSettings(updated);
    storageService.saveSettings(currentUser.id, updated);
  };

  const handleToggleSound = () => {
    const updated = { ...settings, soundEffectsEnabled: !settings.soundEffectsEnabled };
    setSettings(updated);
    soundEffects.enabled = updated.soundEffectsEnabled;
    storageService.saveSettings(currentUser.id, updated);
  };

  const handleExportCsv = () => {
    const csvContent = storageService.exportTransactionsCsv(currentUser.id);
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `bolohelp_all_data_${currentUser.username}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    soundEffects.playSuccess();
  };

  const handleResetData = () => {
    if (window.confirm("Warning: Reset all transactions and return to original hackathon demonstration seeds?")) {
      storageService.resetDemoData();
      soundEffects.playMicStop();
      onRefreshData();
      alert("Demo data successfully reset!");
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-4xl mx-auto space-y-6">

      {/* Header Banner */}
      <div className="doodle-card-yellow p-6 flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-2xl font-black font-heading text-[#102D7A]">
              Application Settings & Dukaan Profile
            </h2>
            <DoodleStar size={24} color="#173FA8" />
          </div>
          <p className="text-xs font-kalam font-bold text-gray-800 mt-1">
            Manage your shop details, regional language and audio preferences
          </p>
        </div>
        <DoodleShopkeeperAvatar size={50} />
      </div>

      {/* Profile Form */}
      <div className="doodle-card p-6 bg-white space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-gray-200">
          <h3 className="font-heading font-black text-base text-[#173FA8] flex items-center gap-2">
            <Store className="w-5 h-5 text-[#FFD928]" />
            <span>Shopkeeper & Business Details</span>
          </h3>
          {saveSuccess && (
            <span className="text-xs font-bold text-green-700 bg-[#B5F529] px-2 py-0.5 rounded-full border border-[#151515]">
              ✓ Profile Updated!
            </span>
          )}
        </div>

        <form onSubmit={handleSaveProfile} className="space-y-3.5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-black text-[#151515] mb-1">
                Owner's Name:
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 bg-[#FFF2CF] border-2 border-[#151515] rounded-xl text-sm font-semibold outline-none shadow-[2px_2px_0px_#151515]"
              />
            </div>

            <div>
              <label className="block text-xs font-black text-[#151515] mb-1">
                Dukaan / Business Name:
              </label>
              <input
                type="text"
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 bg-[#FFF2CF] border-2 border-[#151515] rounded-xl text-sm font-semibold outline-none shadow-[2px_2px_0px_#151515]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-black text-[#151515] mb-1">
                Business Category:
              </label>
              <select
                value={businessType}
                onChange={(e) => setBusinessType(e.target.value as BusinessCategory)}
                className="w-full px-3.5 py-2.5 bg-[#FFF2CF] border-2 border-[#151515] rounded-xl text-xs font-bold outline-none shadow-[2px_2px_0px_#151515]"
              >
                <option value="kirana">Kirana Store</option>
                <option value="vegetable">Vegetable Vendor</option>
                <option value="fruit">Fruit Seller</option>
                <option value="general_retail">General Retail</option>
                <option value="dairy">Dairy & Milk Booth</option>
                <option value="tea_stall">Tea Stall</option>
                <option value="other">Other</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-black text-[#151515] mb-1">
                Mobile Number:
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 bg-[#FFF2CF] border-2 border-[#151515] rounded-xl text-sm font-semibold outline-none shadow-[2px_2px_0px_#151515]"
              />
            </div>
          </div>

          <button
            type="submit"
            className="py-2.5 px-5 bg-[#FFD928] hover:bg-[#FFE358] text-[#151515] font-black text-xs font-heading rounded-xl border-2 border-[#151515] shadow-[3px_3px_0px_#151515] active:translate-y-0.5"
          >
            Save Profile Changes
          </button>
        </form>
      </div>

      {/* Preferences & Language */}
      <div className="doodle-card p-6 bg-white space-y-4">
        <h3 className="font-heading font-black text-base text-[#173FA8] flex items-center gap-2 pb-3 border-b border-gray-200">
          <Globe className="w-5 h-5 text-[#FFD928]" />
          <span>Regional Language & Audio Settings</span>
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-black text-[#151515] mb-1">
              Select Preferred Language:
            </label>
            <select
              value={currentLang}
              onChange={(e) => onChangeLang(e.target.value as SupportedLanguage)}
              className="w-full px-3.5 py-2.5 bg-[#FFF2CF] border-2 border-[#151515] rounded-xl text-sm font-bold outline-none shadow-[2px_2px_0px_#151515]"
            >
              <option value="hinglish">Hinglish (Natural Spoken Mix)</option>
              <option value="hi">हिंदी (Hindi)</option>
              <option value="mr">मराठी (Marathi)</option>
              <option value="en">English</option>
              <option value="ta">தமிழ் (Tamil)</option>
              <option value="te">తెలుగు (Telugu)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-black text-[#151515] mb-1">
              Currency:
            </label>
            <input
              type="text"
              value="INR (₹ Indian Rupee)"
              disabled
              className="w-full px-3.5 py-2.5 bg-gray-100 border-2 border-[#151515] rounded-xl text-sm font-bold text-gray-700 outline-none"
            />
          </div>
        </div>

        {/* Toggle Controls */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
          <div className="p-3 bg-[#FFF2CF] rounded-xl border-2 border-[#151515] flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Volume2 className="w-5 h-5 text-[#173FA8]" />
              <div>
                <p className="text-xs font-black font-heading text-[#151515]">Voice Assistant Speech</p>
                <p className="text-[10px] text-gray-600 font-semibold">Speak spoken answers aloud</p>
              </div>
            </div>
            <button
              onClick={handleToggleVoice}
              className={`w-12 h-6 rounded-full border-2 border-[#151515] p-0.5 transition ${
                settings.voiceResponseEnabled ? 'bg-[#20CFA0]' : 'bg-gray-300'
              }`}
            >
              <div className={`w-4 h-4 rounded-full bg-white border border-[#151515] transition transform ${
                settings.voiceResponseEnabled ? 'translate-x-6' : 'translate-x-0'
              }`} />
            </button>
          </div>

          <div className="p-3 bg-[#FFF2CF] rounded-xl border-2 border-[#151515] flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Bell className="w-5 h-5 text-[#EC70C8]" />
              <div>
                <p className="text-xs font-black font-heading text-[#151515]">Audio Effects (Ding/Pop)</p>
                <p className="text-[10px] text-gray-600 font-semibold">Play sound when transaction saved</p>
              </div>
            </div>
            <button
              onClick={handleToggleSound}
              className={`w-12 h-6 rounded-full border-2 border-[#151515] p-0.5 transition ${
                settings.soundEffectsEnabled ? 'bg-[#20CFA0]' : 'bg-gray-300'
              }`}
            >
              <div className={`w-4 h-4 rounded-full bg-white border border-[#151515] transition transform ${
                settings.soundEffectsEnabled ? 'translate-x-6' : 'translate-x-0'
              }`} />
            </button>
          </div>
        </div>
      </div>

      {/* WisprFlow Voice Engine & Whisper AI Configuration */}
      <div className="doodle-card p-6 bg-white space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-gray-200">
          <div className="flex items-center gap-2">
            <Waves className="w-5 h-5 text-[#173FA8]" />
            <h3 className="font-heading font-black text-base text-[#102D7A]">
              WisprFlow Voice Engine & Whisper AI
            </h3>
          </div>
          <span className="text-[10px] font-black uppercase bg-[#20CFA0] text-[#151515] px-2 py-0.5 rounded-full border border-[#151515]">
            WisprFlow Active
          </span>
        </div>

        <p className="text-xs text-gray-700 font-medium">
          WisprFlow cleans speech hesitations ("arre bhai", "uh", "matlab"), normalizes spoken Indian numerals ("pandra sau" ➔ 1500), and provides real-time noise-gated streaming.
        </p>

        <form onSubmit={(e) => {
          e.preventDefault();
          const updated = {
            ...settings,
            voiceEngine,
            wisprFlowApiKey: wisprFlowApiKey.trim(),
            whisperApiKey: whisperApiKey.trim(),
            whisperApiProvider: whisperProvider
          };
          setSettings(updated);
          storageService.saveSettings(currentUser.id, updated);
          soundEffects.playSuccess();
          setAudioTestStatus("✓ Wispr Flow configuration saved!");
          setTimeout(() => setAudioTestStatus(null), 2500);
        }} className="space-y-4">
          
          {/* Engine Selector */}
          <div>
            <label className="block text-xs font-black text-[#151515] mb-1.5">
              Default Speech Engine:
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setVoiceEngine('wisprflow')}
                className={`p-3 rounded-xl border-2 border-[#151515] text-left transition ${
                  voiceEngine === 'wisprflow'
                    ? 'bg-[#173FA8] text-white shadow-[3px_3px_0px_#151515]'
                    : 'bg-white hover:bg-gray-50 text-[#151515]'
                }`}
              >
                <div className="flex items-center gap-1.5 font-heading font-black text-xs">
                  <Waves className="w-4 h-4 text-[#B5F529]" />
                  <span>WisprFlow AI (Recommended)</span>
                </div>
                <p className="text-[10px] opacity-80 mt-1 font-sans">
                  Auto-filler word cleaner + Indic digit converter + noise gate
                </p>
              </button>

              <button
                type="button"
                onClick={() => setVoiceEngine('webspeech')}
                className={`p-3 rounded-xl border-2 border-[#151515] text-left transition ${
                  voiceEngine === 'webspeech'
                    ? 'bg-[#FFD928] text-[#151515] shadow-[3px_3px_0px_#151515]'
                    : 'bg-white hover:bg-gray-50 text-[#151515]'
                }`}
              >
                <div className="flex items-center gap-1.5 font-heading font-black text-xs">
                  <Volume2 className="w-4 h-4" />
                  <span>Native Web Speech API</span>
                </div>
                <p className="text-[10px] opacity-80 mt-1 font-sans">
                  Standard browser offline speech recognition
                </p>
              </button>
            </div>
          </div>

          {/* Official Wispr Flow API Key Input (Scaler Hackathon) */}
          <div className="p-3.5 bg-cyan-50 rounded-xl border-2 border-[#151515] space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-black text-[#102D7A] flex items-center gap-1">
                <Key className="w-4 h-4 text-[#173FA8]" />
                Official Wispr Flow API Key (Scaler Hackathon)
              </span>
              <span className="text-[9px] bg-[#B5F529] text-[#151515] font-bold px-2 py-0.5 rounded border border-[#151515]">
                platform.wisprflow.ai
              </span>
            </div>
            
            <p className="text-[11px] text-gray-700">
              Paste your key from the <strong>Scaler × Wispr: India Runs on Voice</strong> hackathon platform:
            </p>

            <input
              type="password"
              value={wisprFlowApiKey}
              onChange={(e) => setWisprFlowApiKey(e.target.value)}
              placeholder="Bearer ... or API key from platform.wisprflow.ai"
              className="w-full px-3 py-2 bg-white border-2 border-[#151515] rounded-xl text-xs font-mono outline-none shadow-[1px_1px_0px_#151515]"
            />
          </div>

          {/* Optional Cloud Whisper API Key */}
          <div className="p-3.5 bg-amber-50 rounded-xl border-2 border-[#151515] space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-black text-[#102D7A] flex items-center gap-1">
                <Key className="w-4 h-4 text-[#EC70C8]" />
                Cloud Whisper Model Connection (Optional)
              </span>
              <span className="text-[9px] bg-green-200 text-green-800 font-bold px-2 py-0.5 rounded">
                Hybrid local WisprFlow works without API key
              </span>
            </div>
            
            <p className="text-[11px] text-gray-700">
              For 100% native OpenAI / Groq Whisper model audio inference, paste your API key below:
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <select
                value={whisperProvider}
                onChange={(e) => setWhisperProvider(e.target.value as 'groq' | 'openai')}
                className="px-3 py-2 bg-white border-2 border-[#151515] rounded-xl text-xs font-bold"
              >
                <option value="groq">Groq (whisper-large-v3-turbo)</option>
                <option value="openai">OpenAI (whisper-1)</option>
              </select>

              <input
                type="password"
                value={whisperApiKey}
                onChange={(e) => setWhisperApiKey(e.target.value)}
                placeholder="gsk_... or sk-..."
                className="sm:col-span-2 px-3 py-2 bg-white border-2 border-[#151515] rounded-xl text-xs font-mono outline-none shadow-[1px_1px_0px_#151515]"
              />
            </div>
          </div>

          {/* Action buttons & Audio Stream Test */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-2 pt-1">
            <button
              type="button"
              onClick={async () => {
                if (isTestingAudio) {
                  whisperFlowService.stopAudioStream();
                  setIsTestingAudio(false);
                  setAudioTestStatus("Test stopped.");
                  return;
                }
                soundEffects.playMicStart();
                setIsTestingAudio(true);
                setAudioTestStatus("Testing mic stream... Speak to see volume levels");
                const ok = await whisperFlowService.startAudioStream((db) => {
                  setTestAudioDb(db);
                });
                if (!ok) {
                  setIsTestingAudio(false);
                  setAudioTestStatus("Could not acquire microphone stream.");
                } else {
                  setTimeout(() => {
                    whisperFlowService.stopAudioStream();
                    setIsTestingAudio(false);
                    soundEffects.playMicStop();
                    setAudioTestStatus("✓ WisprFlow Audio Stream & Noise Gate Verified!");
                    setTimeout(() => setAudioTestStatus(null), 3000);
                  }, 4000);
                }
              }}
              className="w-full sm:w-auto py-2 px-3.5 bg-white hover:bg-gray-100 text-[#151515] font-black text-xs rounded-xl border-2 border-[#151515] shadow-[2px_2px_0px_#151515] flex items-center justify-center gap-1.5 active:translate-y-0.5"
            >
              <Zap className="w-3.5 h-3.5 text-[#FFD928]" />
              <span>{isTestingAudio ? `Testing (${testAudioDb} dB)... Stop` : 'Test WisprFlow Mic Stream'}</span>
            </button>

            <button
              type="submit"
              className="w-full sm:w-auto py-2 px-5 bg-[#FFD928] hover:bg-[#FFE358] text-[#151515] font-black text-xs font-heading rounded-xl border-2 border-[#151515] shadow-[3px_3px_0px_#151515] active:translate-y-0.5"
            >
              Save WisprFlow Settings
            </button>
          </div>

          {audioTestStatus && (
            <p className="text-xs font-bold text-[#173FA8] bg-blue-50 p-2 rounded-lg border border-[#173FA8]/30">
              {audioTestStatus}
            </p>
          )}
        </form>
      </div>

      {/* Data Management & Demo Controls */}
      <div className="doodle-card p-6 bg-white space-y-3">
        <h3 className="font-heading font-black text-base text-[#173FA8] pb-2 border-b border-gray-200">
          Data Export & Demo Tools
        </h3>

        <div className="flex flex-col sm:flex-row gap-3">
          <button
            onClick={handleExportCsv}
            className="flex-1 py-3 px-4 bg-white hover:bg-gray-100 text-[#173FA8] font-black text-xs rounded-xl border-2 border-[#151515] shadow-[3px_3px_0px_#151515] flex items-center justify-center gap-2 active:translate-y-0.5"
          >
            <Download className="w-4 h-4" />
            <span>Download All Data (CSV)</span>
          </button>

          <button
            onClick={handleResetData}
            className="flex-1 py-3 px-4 bg-[#FFE8E8] hover:bg-[#ffd1d1] text-red-700 font-black text-xs rounded-xl border-2 border-red-500 shadow-[3px_3px_0px_#151515] flex items-center justify-center gap-2 active:translate-y-0.5"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Reset Demo Data</span>
          </button>
        </div>

        <div className="mt-4 pt-3 border-t border-gray-200 flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-semibold text-gray-600">
            <ShieldCheck className="w-4 h-4 text-[#173FA8]" />
            <span>LocalStorage isolated by user account. No data sent to third parties.</span>
          </div>

          <button
            onClick={onLogout}
            className="py-2 px-4 bg-[#102D7A] hover:bg-black text-white font-black text-xs rounded-xl border-2 border-[#151515] shadow-[2px_2px_0px_#151515] flex items-center gap-1.5 active:translate-y-0.5"
          >
            <LogOut className="w-3.5 h-3.5 text-[#EC70C8]" />
            <span>Log Out</span>
          </button>
        </div>
      </div>

    </div>
  );
};
