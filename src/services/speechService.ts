// Web Speech API & Professional Indian Male Voice Synthesis Service
import { SupportedLanguage } from '../types';

interface SpeechRecognitionEvent {
  results: {
    [index: number]: {
      [index: number]: {
        transcript: string;
      };
    };
  };
}

interface SpeechRecognitionInstance {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onstart: (() => void) | null;
  onresult: ((event: SpeechRecognitionEvent) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
}

export const LANGUAGE_LOCALES: Record<SupportedLanguage, string> = {
  hi: 'hi-IN',
  mr: 'mr-IN',
  te: 'te-IN',
  ta: 'ta-IN',
  en: 'en-IN',
  hinglish: 'hi-IN'
};

class SpeechService {
  private recognition: SpeechRecognitionInstance | null = null;
  public isRecognitionSupported: boolean = false;
  public isSynthesisSupported: boolean = false;
  private cachedVoices: SpeechSynthesisVoice[] = [];

  constructor() {
    if (typeof window !== 'undefined') {
      const SpeechRec = (window as unknown as { SpeechRecognition?: new () => SpeechRecognitionInstance; webkitSpeechRecognition?: new () => SpeechRecognitionInstance }).SpeechRecognition ||
                        (window as unknown as { webkitSpeechRecognition?: new () => SpeechRecognitionInstance }).webkitSpeechRecognition;

      if (SpeechRec) {
        this.isRecognitionSupported = true;
        try {
          this.recognition = new SpeechRec();
          this.recognition.continuous = false;
          this.recognition.interimResults = true;
        } catch (e) {
          console.warn('SpeechRecognition initialization error', e);
          this.isRecognitionSupported = false;
        }
      }

      if ('speechSynthesis' in window) {
        this.isSynthesisSupported = true;
        this.loadVoices();
        if (window.speechSynthesis.onvoiceschanged !== undefined) {
          window.speechSynthesis.onvoiceschanged = () => {
            this.loadVoices();
          };
        }
      }
    }
  }

  private loadVoices(): void {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      this.cachedVoices = window.speechSynthesis.getVoices();
    }
  }

  public getAvailableVoices(): SpeechSynthesisVoice[] {
    if (this.cachedVoices.length === 0 && typeof window !== 'undefined' && 'speechSynthesis' in window) {
      this.cachedVoices = window.speechSynthesis.getVoices();
    }
    return this.cachedVoices;
  }

  /**
   * Find the best professional Indian male voice for the target language.
   * Prioritizes Indian male voice names (Ravi, Hemant, Mohan, Valluvar, Madhav, Rishi, etc.)
   * and falls back to language matching with professional baritone male pitch calibration.
   */
  public getBestMaleVoice(langCode: string): SpeechSynthesisVoice | null {
    const voices = this.getAvailableVoices();
    if (voices.length === 0) return null;

    const baseLang = langCode.split('-')[0].toLowerCase();

    // 1. Check known Indian Male Voice signatures
    const maleIndianSignatures = [
      'ravi', 'hemant', 'mohan', 'valluvar', 'madhav', 'rishi', 'pradeep', 
      'george', 'david', 'male', 'india - male', 'in-male'
    ];

    // Priority 1: Match language locale + known male signature
    const langMale = voices.find(v => {
      const vLang = v.lang.toLowerCase();
      const vName = v.name.toLowerCase();
      const matchesLang = vLang.includes(baseLang) || vLang.includes('in');
      const matchesMale = maleIndianSignatures.some(sig => vName.includes(sig));
      return matchesLang && matchesMale;
    });
    if (langMale) return langMale;

    // Priority 2: Match exact language locale (e.g. hi-IN, mr-IN, te-IN, ta-IN, en-IN)
    const exactLang = voices.find(v => v.lang.toLowerCase().replace('_', '-') === langCode.toLowerCase());
    if (exactLang) return exactLang;

    // Priority 3: Match base language (e.g. 'hi', 'mr', 'te', 'ta', 'en')
    const baseMatch = voices.find(v => v.lang.toLowerCase().startsWith(baseLang));
    if (baseMatch) return baseMatch;

    // Priority 4: Any Indian English / Hindi voice
    const anyIndian = voices.find(v => v.lang.includes('IN') || v.name.toLowerCase().includes('india'));
    if (anyIndian) return anyIndian;

    // Default fallback to first voice
    return voices[0] || null;
  }

  public startListening(
    onResult: (transcript: string, isFinal: boolean) => void,
    onError: (errorMsg: string) => void,
    onEnd: () => void,
    langCode: string = 'hi-IN'
  ): void {
    if (!this.recognition) {
      onError('Browser speech recognition is not supported in this browser. Please use the text entry fallback or interactive demo buttons.');
      return;
    }

    try {
      this.recognition.lang = langCode;

      this.recognition.onresult = (event: SpeechRecognitionEvent) => {
        let transcript = '';
        const isFinal = true;
        for (let i = 0; i < 1; i++) {
          if (event.results[i] && event.results[i][0]) {
            transcript += event.results[i][0].transcript;
          }
        }
        onResult(transcript, isFinal);
      };

      this.recognition.onerror = (event: { error: string }) => {
        let errorMsg = 'Microphone notice: ' + event.error;
        if (event.error === 'not-allowed') {
          errorMsg = 'Microphone permission was denied. Please allow microphone access or use the manual text fallback.';
        } else if (event.error === 'no-speech') {
          errorMsg = 'No speech detected. Please speak closer to your microphone or use the manual text input.';
        } else if (event.error === 'network') {
          errorMsg = 'Speech network error. You can still test all features smoothly using the text input or 1-click test chips.';
        }
        onError(errorMsg);
      };

      this.recognition.onend = () => {
        onEnd();
      };

      this.recognition.start();
    } catch (e: unknown) {
      onError((e as Error).message || 'Failed to start speech recognition');
    }
  }

  public stopListening(): void {
    if (this.recognition) {
      try {
        this.recognition.stop();
      } catch {
        // ignore
      }
    }
  }

  /**
   * Spoken audio output using a professional Indian male voice profile.
   * Sets rate to 0.96 and pitch to 0.90 for a calm, mature, resonant baritone.
   */
  public speak(text: string, lang: SupportedLanguage = 'hinglish', enabled: boolean = true): void {
    if (!enabled || !this.isSynthesisSupported || typeof window === 'undefined') return;

    try {
      window.speechSynthesis.cancel(); // Clear any queued speech
      const utterance = new SpeechSynthesisUtterance(text);
      
      const locale = LANGUAGE_LOCALES[lang] || 'hi-IN';
      utterance.lang = locale;

      // Professional Indian male voice tuning
      utterance.rate = 0.96;  // Calm, clear, steady cadence
      utterance.pitch = 0.90; // Mature baritone male resonance

      const maleVoice = this.getBestMaleVoice(locale);
      if (maleVoice) {
        utterance.voice = maleVoice;
      }

      window.speechSynthesis.speak(utterance);
    } catch (e) {
      console.warn('Speech synthesis error', e);
    }
  }

  public cancelSpeech(): void {
    if (this.isSynthesisSupported && typeof window !== 'undefined') {
      window.speechSynthesis.cancel();
    }
  }
}

export const speechService = new SpeechService();
