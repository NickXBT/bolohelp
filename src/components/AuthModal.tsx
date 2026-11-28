import React, { useState } from 'react';
import { User, BusinessCategory, SupportedLanguage } from '../types';
import { storageService } from '../services/storageService';
import { soundEffects } from '../utils/sound';
import { DoodleShopkeeperAvatar, DoodleStar, DoodleSparkle } from '../utils/doodles';
import { X, UserPlus, LogIn, Store, ShieldCheck, Check } from 'lucide-react';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAuthSuccess: (user: User) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose, onAuthSuccess }) => {
  const [isLoginMode, setIsLoginMode] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Login form state
  const [loginUsername, setLoginUsername] = useState('ramesh');
  const [loginPassword, setLoginPassword] = useState('password123');

  // Signup form state
  const [fullName, setFullName] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [businessType, setBusinessType] = useState<BusinessCategory>('kirana');
  const [mobileNumber, setMobileNumber] = useState('');
  const [email, setEmail] = useState('');
  const [regUsername, setRegUsername] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [preferredLanguage, setPreferredLanguage] = useState<SupportedLanguage>('hinglish');

  if (!isOpen) return null;

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const user = storageService.getUserByUsername(loginUsername);
    if (!user) {
      setError('Username not found. Please check your username or create a new account.');
      return;
    }

    if (user.password && user.password !== loginPassword) {
      setError('Incorrect password. Please enter the correct password.');
      return;
    }

    // Success! Set session
    storageService.setActiveUser(user.id);
    soundEffects.playSuccess();
    setSuccessMsg(`Welcome back, ${user.name}! Opening your dashboard...`);
    setTimeout(() => {
      onAuthSuccess(user);
      onClose();
    }, 600);
  };

  const handleSignup = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    // Validations
    if (!fullName.trim() || !businessName.trim() || !mobileNumber.trim() || !regUsername.trim() || !regPassword) {
      setError('Please fill in all required fields.');
      return;
    }

    if (regPassword !== confirmPassword) {
      setError('Passwords do not match. Please re-enter both passwords carefully.');
      return;
    }

    if (regPassword.length < 4) {
      setError('Password must be at least 4 characters.');
      return;
    }

    const existing = storageService.getUserByUsername(regUsername);
    if (existing) {
      setError(`Username "${regUsername}" is already registered. Please choose another username.`);
      return;
    }

    const newUser: User = {
      id: `usr_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`,
      name: fullName.trim(),
      businessName: businessName.trim(),
      businessType,
      phone: mobileNumber.trim(),
      email: email.trim() || undefined,
      username: regUsername.trim().toLowerCase(),
      password: regPassword,
      preferredLanguage,
      createdAt: new Date().toISOString()
    };

    storageService.saveUser(newUser);
    storageService.setActiveUser(newUser.id);
    soundEffects.triggerCelebration();
    soundEffects.playSuccess();
    setSuccessMsg('Welcome to BoloHelp! Your business journey starts here.');

    setTimeout(() => {
      onAuthSuccess(newUser);
      onClose();
    }, 800);
  };

  // Quick 1-click login helper for hackathon judges
  const quickLoginAs = (username: string) => {
    setError(null);
    const user = storageService.getUserByUsername(username);
    if (user) {
      storageService.setActiveUser(user.id);
      soundEffects.playSuccess();
      onAuthSuccess(user);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in overflow-y-auto">
      <div className="relative w-full max-w-md bg-[#FFF2CF] border-[3px] border-[#151515] rounded-3xl p-6 shadow-[8px_8px_0px_#151515] my-6">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 w-9 h-9 rounded-full bg-white border-2 border-[#151515] flex items-center justify-center shadow-[2px_2px_0px_#151515] hover:bg-[#FFD928] transition active:translate-y-0.5"
        >
          <X className="w-5 h-5 text-[#151515]" strokeWidth={2.5} />
        </button>

        {/* Header Illustration & Brand */}
        <div className="text-center mb-5">
          <div className="inline-block relative">
            <DoodleShopkeeperAvatar size={70} />
            <DoodleStar className="absolute -top-2 -right-3" size={24} color="#FFD928" />
          </div>
          <h2 className="text-2xl font-black font-heading text-[#173FA8] mt-2 tracking-tight">
            {isLoginMode ? 'Dukaan Mein Login Karein' : 'Naya Account Banayein'}
          </h2>
          <p className="text-xs font-kalam text-gray-700 font-bold">
            {isLoginMode ? 'Enter credentials to open your shop ledger' : 'Register your business in 30 seconds'}
          </p>
        </div>

        {/* Quick Demo Switch for Judges */}
        <div className="mb-5 p-3 bg-white rounded-2xl border-2 border-[#151515] shadow-[3px_3px_0px_#151515]">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-black uppercase tracking-wider text-[#173FA8] flex items-center gap-1">
              <Store className="w-3.5 h-3.5" />
              Quick Demo Accounts:
            </span>
            <span className="text-[10px] bg-[#B5F529] px-2 py-0.5 rounded-full border border-[#151515] font-bold">
              1-Click Test
            </span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => quickLoginAs('ramesh')}
              className="text-xs font-bold py-1.5 px-2 bg-[#FFF2CF] hover:bg-[#FFD928] border-2 border-[#151515] rounded-xl shadow-[2px_2px_0px_#151515] text-left truncate active:translate-y-0.5"
            >
              🏪 Ramesh Kirana
            </button>
            <button
              type="button"
              onClick={() => quickLoginAs('pooja')}
              className="text-xs font-bold py-1.5 px-2 bg-[#FFF2CF] hover:bg-[#20CFA0] border-2 border-[#151515] rounded-xl shadow-[2px_2px_0px_#151515] text-left truncate active:translate-y-0.5"
            >
              🥕 Pooja Veggies
            </button>
          </div>
        </div>

        {/* Error / Success Messages */}
        {error && (
          <div className="mb-4 p-2.5 bg-[#FFECEC] text-red-700 border-2 border-red-500 rounded-xl text-xs font-bold flex items-center gap-2">
            <span>⚠️ {error}</span>
          </div>
        )}

        {successMsg && (
          <div className="mb-4 p-2.5 bg-[#E8F8F3] text-green-800 border-2 border-[#20CFA0] rounded-xl text-xs font-bold flex items-center gap-2">
            <Check className="w-4 h-4 text-[#20CFA0]" />
            <span>{successMsg}</span>
          </div>
        )}

        {/* Tab switch between Login and Signup */}
        <div className="flex bg-white rounded-xl border-2 border-[#151515] p-1 mb-4 shadow-[2px_2px_0px_#151515]">
          <button
            type="button"
            onClick={() => { setIsLoginMode(true); setError(null); }}
            className={`flex-1 py-1.5 rounded-lg text-xs font-black font-heading transition ${
              isLoginMode ? 'bg-[#FFD928] text-[#151515] shadow-[2px_2px_0px_#151515]' : 'text-gray-600'
            }`}
          >
            Sign In (Login)
          </button>
          <button
            type="button"
            onClick={() => { setIsLoginMode(false); setError(null); }}
            className={`flex-1 py-1.5 rounded-lg text-xs font-black font-heading transition ${
              !isLoginMode ? 'bg-[#FFD928] text-[#151515] shadow-[2px_2px_0px_#151515]' : 'text-gray-600'
            }`}
          >
            Create New Account
          </button>
        </div>

        {/* LOGIN FORM */}
        {isLoginMode ? (
          <form onSubmit={handleLogin} className="space-y-3.5">
            <div>
              <label className="block text-xs font-black text-[#151515] mb-1">
                Username:
              </label>
              <input
                type="text"
                value={loginUsername}
                onChange={(e) => setLoginUsername(e.target.value)}
                placeholder="Enter username (e.g. ramesh)"
                required
                className="w-full px-3.5 py-2.5 bg-white border-2 border-[#151515] rounded-xl text-sm font-semibold outline-none focus:ring-2 focus:ring-[#173FA8] shadow-[2px_2px_0px_#151515]"
              />
            </div>

            <div>
              <label className="block text-xs font-black text-[#151515] mb-1">
                Password:
              </label>
              <input
                type="password"
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                placeholder="Enter password"
                required
                className="w-full px-3.5 py-2.5 bg-white border-2 border-[#151515] rounded-xl text-sm font-semibold outline-none focus:ring-2 focus:ring-[#173FA8] shadow-[2px_2px_0px_#151515]"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3 bg-[#173FA8] hover:bg-[#102D7A] text-white font-black font-heading text-sm rounded-xl border-2 border-[#151515] shadow-[4px_4px_0px_#151515] flex items-center justify-center gap-2 transition active:translate-y-0.5"
            >
              <LogIn className="w-4 h-4 text-[#FFD928]" />
              <span>Login to BoloHelp</span>
            </button>
          </form>
        ) : (
          /* SIGNUP FORM */
          <form onSubmit={handleSignup} className="space-y-3 max-h-[60vh] overflow-y-auto pr-1">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <label className="block text-xs font-black text-[#151515] mb-1">
                  Full Name: *
                </label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. Suresh Patel"
                  required
                  className="w-full px-3 py-2 bg-white border-2 border-[#151515] rounded-xl text-xs font-semibold outline-none shadow-[2px_2px_0px_#151515]"
                />
              </div>

              <div>
                <label className="block text-xs font-black text-[#151515] mb-1">
                  Business Name: *
                </label>
                <input
                  type="text"
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                  placeholder="e.g. Patel Kirana Store"
                  required
                  className="w-full px-3 py-2 bg-white border-2 border-[#151515] rounded-xl text-xs font-semibold outline-none shadow-[2px_2px_0px_#151515]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <label className="block text-xs font-black text-[#151515] mb-1">
                  Business Category:
                </label>
                <select
                  value={businessType}
                  onChange={(e) => setBusinessType(e.target.value as BusinessCategory)}
                  className="w-full px-3 py-2 bg-white border-2 border-[#151515] rounded-xl text-xs font-semibold outline-none shadow-[2px_2px_0px_#151515]"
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
                  Mobile Number: *
                </label>
                <input
                  type="tel"
                  value={mobileNumber}
                  onChange={(e) => setMobileNumber(e.target.value)}
                  placeholder="10-digit mobile"
                  required
                  className="w-full px-3 py-2 bg-white border-2 border-[#151515] rounded-xl text-xs font-semibold outline-none shadow-[2px_2px_0px_#151515]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <label className="block text-xs font-black text-[#151515] mb-1">
                  Preferred Language:
                </label>
                <select
                  value={preferredLanguage}
                  onChange={(e) => setPreferredLanguage(e.target.value as SupportedLanguage)}
                  className="w-full px-3 py-2 bg-white border-2 border-[#151515] rounded-xl text-xs font-semibold outline-none shadow-[2px_2px_0px_#151515]"
                >
                  <option value="hinglish">Hinglish</option>
                  <option value="hi">हिंदी (Hindi)</option>
                  <option value="en">English</option>
                  <option value="mr">मराठी (Marathi)</option>
                  <option value="ta">தமிழ் (Tamil)</option>
                  <option value="te">తెలుగు (Telugu)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-black text-[#151515] mb-1">
                  Email (Optional):
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="shop@example.com"
                  className="w-full px-3 py-2 bg-white border-2 border-[#151515] rounded-xl text-xs font-semibold outline-none shadow-[2px_2px_0px_#151515]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-black text-[#151515] mb-1">
                Choose Username: *
              </label>
              <input
                type="text"
                value={regUsername}
                onChange={(e) => setRegUsername(e.target.value)}
                placeholder="Unique username (e.g. suresh_shop)"
                required
                className="w-full px-3 py-2 bg-white border-2 border-[#151515] rounded-xl text-xs font-semibold outline-none shadow-[2px_2px_0px_#151515]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <label className="block text-xs font-black text-[#151515] mb-1">
                  Password: *
                </label>
                <input
                  type="password"
                  value={regPassword}
                  onChange={(e) => setRegPassword(e.target.value)}
                  placeholder="Create password"
                  required
                  className="w-full px-3 py-2 bg-white border-2 border-[#151515] rounded-xl text-xs font-semibold outline-none shadow-[2px_2px_0px_#151515]"
                />
              </div>
              <div>
                <label className="block text-xs font-black text-[#151515] mb-1">
                  Confirm Password: *
                </label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter password"
                  required
                  className="w-full px-3 py-2 bg-white border-2 border-[#151515] rounded-xl text-xs font-semibold outline-none shadow-[2px_2px_0px_#151515]"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3 mt-2 bg-[#20CFA0] hover:bg-[#1BB38A] text-[#151515] font-black font-heading text-sm rounded-xl border-2 border-[#151515] shadow-[4px_4px_0px_#151515] flex items-center justify-center gap-2 transition active:translate-y-0.5"
            >
              <UserPlus className="w-4 h-4" />
              <span>Create Account & Start</span>
              <DoodleSparkle size={18} color="#FFD928" />
            </button>
          </form>
        )}

        {/* Local storage privacy note */}
        <div className="mt-4 pt-3 border-t border-[#151515]/20 flex items-center justify-center gap-2 text-[10px] text-gray-600 font-semibold">
          <ShieldCheck className="w-4 h-4 text-[#173FA8]" />
          <span>Local Device Storage – 100% Private Offline Prototype</span>
        </div>
      </div>
    </div>
  );
};
