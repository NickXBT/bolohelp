import React, { useState, useEffect } from 'react';
import { User, SupportedLanguage } from './types';
import { storageService } from './services/storageService';
import { Navbar } from './components/Navbar';
import { Dashboard } from './components/Dashboard';
import { CustomersView } from './components/CustomersView';
import { TransactionsView } from './components/TransactionsView';
import { InventoryView } from './components/InventoryView';
import { ReportsView } from './components/ReportsView';
import { SettingsView } from './components/SettingsView';
import { VoiceAssistantModal } from './components/VoiceAssistantModal';
import { HackathonDemoModal } from './components/HackathonDemoModal';
import { PitchDeckModal } from './components/PitchDeckModal';
import { AuthModal } from './components/AuthModal';
import { OnboardingView } from './components/OnboardingView';
import { soundEffects } from './utils/sound';

export function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(() => storageService.getActiveUser());
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [currentLang, setCurrentLang] = useState<SupportedLanguage>('hinglish');

  // Modals state
  const [isVoiceModalOpen, setIsVoiceModalOpen] = useState(false);
  const [isDemoModalOpen, setIsDemoModalOpen] = useState(false);
  const [isPitchDeckOpen, setIsPitchDeckOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [voiceInitialTranscript, setVoiceInitialTranscript] = useState('');

  // Global data refresh counter to trigger re-renders across views
  const [refreshKey, setRefreshKey] = useState(0);

  const handleRefreshData = () => {
    setRefreshKey(prev => prev + 1);
  };

  useEffect(() => {
    if (currentUser?.preferredLanguage) {
      setCurrentLang(currentUser.preferredLanguage);
    }
  }, [currentUser]);

  // Handle Logout
  const handleLogout = () => {
    if (window.confirm("Are you sure you want to log out? Your shop data remains saved locally.")) {
      storageService.setActiveUser(null);
      setCurrentUser(null);
      soundEffects.playMicStop();
    }
  };

  // Handle Auth / Signup Success
  const handleAuthSuccess = (user: User) => {
    setCurrentUser(user);
    if (user.preferredLanguage) {
      setCurrentLang(user.preferredLanguage);
    }
    setActiveTab('dashboard');
    handleRefreshData();
  };

  // Change and persist language
  const handleChangeLanguage = (newLang: SupportedLanguage) => {
    setCurrentLang(newLang);
    if (currentUser) {
      const updatedUser: User = { ...currentUser, preferredLanguage: newLang };
      storageService.saveUser(updatedUser);
      setCurrentUser(updatedUser);
    }
  };

  // Open Voice Assistant
  const handleOpenVoice = (initialPhrase?: string) => {
    setVoiceInitialTranscript(initialPhrase || '');
    setIsVoiceModalOpen(true);
  };

  // If no user is logged in, show the Onboarding / Welcome screen
  if (!currentUser) {
    return (
      <div className="font-sans antialiased text-[#151515]">
        <OnboardingView
          onComplete={handleAuthSuccess}
          onOpenLogin={() => setIsAuthModalOpen(true)}
          onOpenPitchDeck={() => setIsPitchDeckOpen(true)}
        />
        <AuthModal
          isOpen={isAuthModalOpen}
          onClose={() => setIsAuthModalOpen(false)}
          onAuthSuccess={handleAuthSuccess}
        />
        <PitchDeckModal
          isOpen={isPitchDeckOpen}
          onClose={() => setIsPitchDeckOpen(false)}
          onLaunchLiveDemo={() => {
            const ramesh = storageService.getUserByUsername('ramesh');
            if (ramesh) handleAuthSuccess(ramesh);
          }}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FFF2CF] text-[#151515] flex flex-col lg:flex-row pb-20 lg:pb-0 font-sans antialiased selection:bg-[#FFD928] selection:text-[#102D7A]">
      
      {/* Sidebar & Navigation */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        currentUser={currentUser}
        onOpenVoiceModal={() => handleOpenVoice()}
        onOpenDemoModal={() => setIsDemoModalOpen(true)}
        onOpenPitchDeck={() => setIsPitchDeckOpen(true)}
        onLogout={handleLogout}
        onOpenAuthModal={() => setIsAuthModalOpen(true)}
        currentLang={currentLang}
        onChangeLang={handleChangeLanguage}
      />

      {/* Main Content Area */}
      <main className="flex-1 overflow-x-hidden min-h-screen">
        {activeTab === 'dashboard' && (
          <Dashboard
            key={`dash_${refreshKey}`}
            currentUser={currentUser}
            onOpenVoiceModal={() => handleOpenVoice()}
            onNavigateTab={setActiveTab}
            currentLang={currentLang}
            onOpenDemoModal={() => setIsDemoModalOpen(true)}
          />
        )}

        {activeTab === 'transactions' && (
          <TransactionsView
            key={`tx_${refreshKey}`}
            currentUser={currentUser}
            onRefresh={handleRefreshData}
          />
        )}

        {activeTab === 'customers' && (
          <CustomersView
            key={`cust_${refreshKey}`}
            currentUser={currentUser}
            onRefresh={handleRefreshData}
          />
        )}

        {activeTab === 'inventory' && (
          <InventoryView
            key={`inv_${refreshKey}`}
            currentUser={currentUser}
            onRefresh={handleRefreshData}
          />
        )}

        {activeTab === 'reports' && (
          <ReportsView
            key={`rep_${refreshKey}`}
            currentUser={currentUser}
            currentLang={currentLang}
          />
        )}

        {activeTab === 'settings' && (
          <SettingsView
            key={`set_${refreshKey}`}
            currentUser={currentUser}
            onUpdateUser={setCurrentUser}
            onLogout={handleLogout}
            onRefreshData={handleRefreshData}
            currentLang={currentLang}
            onChangeLang={handleChangeLanguage}
          />
        )}
      </main>

      {/* ================= MODALS ================= */}

      {/* Voice Assistant Modal (The Heart of BoloHelp) */}
      <VoiceAssistantModal
        isOpen={isVoiceModalOpen}
        onClose={() => setIsVoiceModalOpen(false)}
        currentUser={currentUser}
        onTransactionSaved={handleRefreshData}
        initialTranscript={voiceInitialTranscript}
      />

      {/* Guided Hackathon 7-Step Demo Modal */}
      <HackathonDemoModal
        isOpen={isDemoModalOpen}
        onClose={() => setIsDemoModalOpen(false)}
        currentUser={currentUser}
        onRefreshData={handleRefreshData}
        onNavigateTab={setActiveTab}
      />

      {/* Interactive 12-Slide Pitch Deck Modal */}
      <PitchDeckModal
        isOpen={isPitchDeckOpen}
        onClose={() => setIsPitchDeckOpen(false)}
        onLaunchLiveDemo={() => setIsDemoModalOpen(true)}
      />

      {/* Login & Signup Modal */}
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        onAuthSuccess={handleAuthSuccess}
      />

    </div>
  );
}

export default App;
