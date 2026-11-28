import React from 'react';
import { 
  Home, 
  Receipt, 
  Users, 
  BarChart3, 
  Package, 
  Settings, 
  Mic, 
  LogOut, 
  Sparkles,
  Play,
  Presentation
} from 'lucide-react';
import { User, SupportedLanguage } from '../types';
import { translations } from '../languages/translations';
import { DoodleShopkeeperAvatar, DoodleStar } from '../utils/doodles';

interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  currentUser: User | null;
  onOpenVoiceModal: () => void;
  onOpenDemoModal: () => void;
  onOpenPitchDeck: () => void;
  onLogout: () => void;
  onOpenAuthModal: () => void;
  currentLang: SupportedLanguage;
  onChangeLang: (lang: SupportedLanguage) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  currentUser,
  onOpenVoiceModal,
  onOpenDemoModal,
  onOpenPitchDeck,
  onLogout,
  onOpenAuthModal,
  currentLang,
  onChangeLang
}) => {
  const t = translations[currentLang] || translations.hinglish;

  const navItems = [
    { id: 'dashboard', label: t.namaste, icon: Home },
    { id: 'transactions', label: t.allTransactions, icon: Receipt },
    { id: 'customers', label: t.customers, icon: Users },
    { id: 'inventory', label: t.inventory, icon: Package },
    { id: 'reports', label: t.reports, icon: BarChart3 },
    { id: 'settings', label: t.settings, icon: Settings },
  ];

  const languages: { code: SupportedLanguage; label: string }[] = [
    { code: 'hi', label: 'हिंदी' },
    { code: 'hinglish', label: 'Hinglish' },
    { code: 'en', label: 'English' },
    { code: 'mr', label: 'मराठी' },
    { code: 'ta', label: 'தமிழ்' },
    { code: 'te', label: 'తెలుగు' },
  ];

  return (
    <>
      {/* ================= DESKTOP SIDEBAR ================= */}
      <aside className="hidden lg:flex flex-col w-72 bg-[#173FA8] text-white border-r-[3px] border-[#151515] min-h-screen sticky top-0 z-30 shadow-[4px_0px_0px_#151515]">
        {/* Brand Header */}
        <div className="p-6 border-b-[2.5px] border-[#102D7A] bg-[#102D7A]">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-[#FFD928] border-2 border-[#151515] flex items-center justify-center shadow-[2px_2px_0px_#151515]">
              <Mic className="w-6 h-6 text-[#151515]" strokeWidth={2.5} />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-2xl font-black font-heading tracking-tight text-white">BoloHelp</span>
                <DoodleStar size={18} color="#FFD928" />
              </div>
              <span className="text-xs font-kalam text-[#FFD928] block -mt-1 font-bold">
                Aap Bolo, BoloHelp Sambhale!
              </span>
            </div>
          </div>

          {/* Hackathon Demo Highlight Button */}
          <button
            onClick={onOpenDemoModal}
            className="mt-4 w-full bg-[#FFD928] hover:bg-[#FFE358] text-[#151515] font-black text-xs py-2.5 px-3 rounded-full border-2 border-[#151515] shadow-[3px_3px_0px_#151515] flex items-center justify-center gap-2 transition active:translate-x-0.5 active:translate-y-0.5"
          >
            <Play className="w-4 h-4 fill-[#151515]" />
            <span>TRY INTERACTIVE DEMO</span>
            <Sparkles className="w-3.5 h-3.5 text-[#EC70C8]" />
          </button>

          {/* Pitch Deck Button */}
          <button
            onClick={onOpenPitchDeck}
            className="mt-2 w-full bg-[#FFF2CF] hover:bg-white text-[#173FA8] font-black text-xs py-2 px-3 rounded-full border-2 border-[#151515] shadow-[2px_2px_0px_#151515] flex items-center justify-center gap-2 transition active:translate-x-0.5 active:translate-y-0.5"
          >
            <Presentation className="w-3.5 h-3.5 text-[#173FA8]" />
            <span>OPEN PITCH DECK (12 SLIDES)</span>
          </button>
        </div>

        {/* Current User Pill */}
        {currentUser && (
          <div className="mx-4 mt-4 p-3 bg-[#FFF2CF] text-[#151515] rounded-xl border-2 border-[#151515] shadow-[3px_3px_0px_#151515] flex items-center gap-3">
            <DoodleShopkeeperAvatar size={42} />
            <div className="overflow-hidden flex-1">
              <h4 className="font-heading font-black text-sm truncate text-[#173FA8] leading-tight">
                {currentUser.businessName}
              </h4>
              <p className="text-xs font-semibold text-gray-700 truncate">
                {currentUser.name}
              </p>
            </div>
          </div>
        )}

        {/* Navigation Links */}
        <nav className="flex-1 px-4 py-4 space-y-1.5 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-heading font-bold text-sm transition-all border-2 ${
                  isActive
                    ? 'bg-[#FFD928] text-[#151515] border-[#151515] shadow-[3px_3px_0px_#151515] translate-x-1'
                    : 'text-white border-transparent hover:bg-[#102D7A] hover:border-[#FFD928]'
                }`}
              >
                <Icon className={`w-5 h-5 ${isActive ? 'text-[#151515]' : 'text-[#FFD928]'}`} strokeWidth={2.5} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Big Mic Trigger on Sidebar */}
        <div className="p-4 border-t-[2.5px] border-[#102D7A]">
          <button
            onClick={onOpenVoiceModal}
            className="w-full bg-[#FFD928] hover:bg-[#FFE04D] text-[#151515] py-3.5 px-4 rounded-2xl border-2 border-[#151515] shadow-[4px_4px_0px_#151515] flex items-center justify-center gap-3 font-heading font-black text-base transition transform hover:-translate-y-0.5 active:translate-y-0.5"
          >
            <div className="w-8 h-8 rounded-full bg-[#173FA8] text-white flex items-center justify-center border border-[#151515]">
              <Mic className="w-5 h-5 text-[#FFD928]" />
            </div>
            <span>BOLO (बोलिए)</span>
          </button>
        </div>

        {/* Language & Logout Footer */}
        <div className="p-4 border-t border-[#102D7A] bg-[#102D7A] flex items-center justify-between">
          <div className="flex items-center gap-1">
            <select
              value={currentLang}
              onChange={(e) => onChangeLang(e.target.value as SupportedLanguage)}
              className="bg-[#FFF2CF] text-[#151515] text-xs font-bold py-1 px-2 rounded-lg border border-[#151515] shadow-[1px_1px_0px_#151515] outline-none"
            >
              {languages.map(l => (
                <option key={l.code} value={l.code}>{l.label}</option>
              ))}
            </select>
          </div>

          {currentUser ? (
            <button
              onClick={onLogout}
              title={t.logout}
              className="p-2 text-white/80 hover:text-[#EC70C8] hover:bg-black/20 rounded-lg transition"
            >
              <LogOut className="w-5 h-5" />
            </button>
          ) : (
            <button
              onClick={onOpenAuthModal}
              className="text-xs bg-[#20CFA0] text-[#151515] font-bold px-2 py-1 rounded-md border border-[#151515]"
            >
              Login
            </button>
          )}
        </div>
      </aside>

      {/* ================= MOBILE TOP HEADER ================= */}
      <header className="lg:hidden sticky top-0 z-20 bg-[#173FA8] text-white border-b-[2.5px] border-[#151515] shadow-[0_2px_0px_#151515] px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2" onClick={() => setActiveTab('dashboard')}>
          <div className="w-9 h-9 rounded-full bg-[#FFD928] border-2 border-[#151515] flex items-center justify-center shadow-[2px_2px_0px_#151515]">
            <Mic className="w-5 h-5 text-[#151515]" strokeWidth={2.5} />
          </div>
          <div>
            <span className="font-heading font-black text-xl tracking-tight text-white">BoloHelp</span>
            <span className="text-[10px] font-kalam text-[#FFD928] block -mt-1 font-bold">Aap Bolo, Hum Sambhale</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Pitch Deck Pill */}
          <button
            onClick={onOpenPitchDeck}
            className="bg-[#FFF2CF] text-[#173FA8] text-xs font-black px-2.5 py-1.5 rounded-full border-2 border-[#151515] shadow-[2px_2px_0px_#151515] flex items-center gap-1 active:translate-y-0.5"
            title="Open Pitch Deck"
          >
            <Presentation className="w-3 h-3 text-[#173FA8]" />
            <span className="hidden sm:inline">PITCH</span>
          </button>

          {/* Interactive Demo Pill for Hackathon Judges */}
          <button
            onClick={onOpenDemoModal}
            className="bg-[#FFD928] text-[#151515] text-xs font-black px-2.5 py-1.5 rounded-full border-2 border-[#151515] shadow-[2px_2px_0px_#151515] flex items-center gap-1 active:translate-y-0.5"
          >
            <Play className="w-3 h-3 fill-[#151515]" />
            <span className="hidden sm:inline">DEMO</span>
          </button>

          {/* Language Selector */}
          <select
            value={currentLang}
            onChange={(e) => onChangeLang(e.target.value as SupportedLanguage)}
            className="bg-[#FFF2CF] text-[#151515] text-xs font-bold py-1 px-1.5 rounded-lg border border-[#151515] shadow-[1px_1px_0px_#151515] outline-none"
          >
            {languages.map(l => (
              <option key={l.code} value={l.code}>{l.label}</option>
            ))}
          </select>

          {currentUser ? (
            <button
              onClick={() => setActiveTab('settings')}
              className="w-8 h-8 rounded-full bg-[#FFF2CF] border border-[#151515] flex items-center justify-center overflow-hidden"
            >
              <DoodleShopkeeperAvatar size={30} />
            </button>
          ) : (
            <button
              onClick={onOpenAuthModal}
              className="text-xs bg-[#20CFA0] text-[#151515] font-bold px-2 py-1 rounded-md border border-[#151515]"
            >
              Login
            </button>
          )}
        </div>
      </header>

      {/* ================= MOBILE BOTTOM NAVIGATION ================= */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-[#FFFFFF] border-t-[2.5px] border-[#151515] shadow-[0_-2px_0px_#151515] px-2 py-1.5 flex items-center justify-around">
        {/* Home */}
        <button
          onClick={() => setActiveTab('dashboard')}
          className={`flex flex-col items-center justify-center py-1 px-2 rounded-xl transition ${
            activeTab === 'dashboard' ? 'text-[#173FA8] font-bold scale-105' : 'text-gray-600'
          }`}
        >
          <Home className="w-5 h-5" strokeWidth={activeTab === 'dashboard' ? 2.8 : 2} />
          <span className="text-[10px] font-heading mt-0.5">Home</span>
        </button>

        {/* Transactions */}
        <button
          onClick={() => setActiveTab('transactions')}
          className={`flex flex-col items-center justify-center py-1 px-2 rounded-xl transition ${
            activeTab === 'transactions' ? 'text-[#173FA8] font-bold scale-105' : 'text-gray-600'
          }`}
        >
          <Receipt className="w-5 h-5" strokeWidth={activeTab === 'transactions' ? 2.8 : 2} />
          <span className="text-[10px] font-heading mt-0.5">Kharcha/Sale</span>
        </button>

        {/* GIANT CENTRAL BOLO BUTTON */}
        <div className="relative -top-5">
          <button
            onClick={onOpenVoiceModal}
            className="w-16 h-16 rounded-full bg-[#FFD928] text-[#151515] border-[3px] border-[#151515] shadow-[4px_4px_0px_#151515] flex flex-col items-center justify-center active:translate-y-1 transition transform hover:scale-105 mic-active-pulse"
          >
            <Mic className="w-7 h-7 text-[#151515]" strokeWidth={2.8} />
            <span className="text-[9px] font-black font-heading uppercase tracking-wider text-[#102D7A] -mt-0.5">
              BOLO
            </span>
          </button>
        </div>

        {/* Customers */}
        <button
          onClick={() => setActiveTab('customers')}
          className={`flex flex-col items-center justify-center py-1 px-2 rounded-xl transition ${
            activeTab === 'customers' ? 'text-[#173FA8] font-bold scale-105' : 'text-gray-600'
          }`}
        >
          <Users className="w-5 h-5" strokeWidth={activeTab === 'customers' ? 2.8 : 2} />
          <span className="text-[10px] font-heading mt-0.5">Udhaar</span>
        </button>

        {/* Reports */}
        <button
          onClick={() => setActiveTab('reports')}
          className={`flex flex-col items-center justify-center py-1 px-2 rounded-xl transition ${
            activeTab === 'reports' ? 'text-[#173FA8] font-bold scale-105' : 'text-gray-600'
          }`}
        >
          <BarChart3 className="w-5 h-5" strokeWidth={activeTab === 'reports' ? 2.8 : 2} />
          <span className="text-[10px] font-heading mt-0.5">Reports</span>
        </button>
      </nav>
    </>
  );
};
