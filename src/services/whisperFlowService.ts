// Official Wispr Flow Voice Interface Client for Scaler × Wispr Hackathon
// ("India Runs on Voice: Talk to your tools and ship something real")
//
// Implements the exact Wispr Flow API Request & Response Schema:
// Request: { audio: "<BASE64_16KHZ_WAV>", language: ["en"|"hi"|...], context: { app, dictionary_context, textbox_contents } }
// Response: { id: "...", text: "...", detected_language: "...", total_time: 432, generated_tokens: 9 }

import { 
  SupportedLanguage, 
  WisprFlowResult, 
  WisprFlowApiRequest, 
  WisprFlowApiResponse 
} from '../types';

export const WISPR_FLOW_API_ENDPOINT = 'https://platform-api.wisprflow.ai/api/v1/dash/api';

// Domain-specific Indian Kirana vocabulary for Wispr Flow's dictionary_context
export const BOLOHELP_DICTIONARY_CONTEXT = [
  "BoloHelp",
  "Kirana",
  "Ramesh Kumar",
  "Pooja Fresh",
  "udhaar",
  "jama",
  "kharcha",
  "bikri",
  "vikri",
  "rupaye",
  "pandra sau",
  "dhai sau",
  "dedh sau",
  "dedh hazaar",
  "dhai hazaar",
  "paanch sau",
  "atta",
  "dal",
  "oil",
  "ration",
  "khata",
  "bahi khata"
];

// Common Indian & English conversational fillers and hesitation markers
const FILLER_PATTERNS = [
  /\b(arre bhai|arre re|arre yaar|arre|bhaiya|bhai|yaar)\b/gi,
  /\b(suno na|suno|dekho na|dekho)\b/gi,
  /\b(matlab ki|matlab|mhanje)\b/gi,
  /\b(haan toh|aur kya|toh fir|toh)\b/gi,
  /\b(theek hai na|theek hai|acha ji|acha)\b/gi,
  /\b(uh|umm|um|er|ah)\b/gi,
  /\b(you know|like|actually|basically|literally)\b/gi,
];

// Spoken numerals in Indian vernacular to digital numbers
const SPOKEN_NUMERALS: Array<[RegExp, string]> = [
  [/\bpandra[h]? sau\b/gi, '1500'],
  [/\bpandrasho\b/gi, '1500'],
  [/\bgyarah sau\b/gi, '1100'],
  [/\bbarah sau\b/gi, '1200'],
  [/\bterah sau\b/gi, '1300'],
  [/\bchaudah sau\b/gi, '1400'],
  [/\bsolah sau\b/gi, '1600'],
  [/\bsatrah sau\b/gi, '1700'],
  [/\batharah sau\b/gi, '1800'],
  [/\bunnis sau\b/gi, '1900'],
  [/\bdedh hazaar\b/gi, '1500'],
  [/\bdhai hazaar\b/gi, '2500'],
  [/\bpaanch sau\b/gi, '500'],
  [/\bpanch sau\b/gi, '500'],
  [/\bchar sau\b/gi, '400'],
  [/\bteen sau\b/gi, '300'],
  [/\bdo sau\b/gi, '200'],
  [/\bek hazaar\b/gi, '1000'],
  [/\bdo hazaar\b/gi, '2000'],
  [/\bteen hazaar\b/gi, '3000'],
  [/\bpaanch hazaar\b/gi, '5000'],
  [/\bdas hazaar\b/gi, '10000'],
  [/\bdhai sau\b/gi, '250'],
  [/\bdedh sau\b/gi, '150'],
];

/**
 * Encodes Float32 audio samples into standard 16kHz 16-bit mono PCM WAV
 * and returns a Base64-encoded string compatible with Wispr Flow API requirements.
 */
function encodeWav16kBase64(samples: Float32Array, inputSampleRate: number): string {
  // Resample to 16,000 Hz if necessary
  const targetSampleRate = 16000;
  let resampled: Float32Array;

  if (inputSampleRate === targetSampleRate) {
    resampled = samples;
  } else {
    const ratio = inputSampleRate / targetSampleRate;
    const newLength = Math.round(samples.length / ratio);
    resampled = new Float32Array(newLength);
    for (let i = 0; i < newLength; i++) {
      const originIndex = Math.min(Math.floor(i * ratio), samples.length - 1);
      resampled[i] = samples[originIndex];
    }
  }

  // Create 16-bit PCM Buffer
  const buffer = new ArrayBuffer(44 + resampled.length * 2);
  const view = new DataView(buffer);

  // Helper to write ASCII strings into DataView
  const writeString = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  // RIFF Chunk Descriptor
  writeString(0, 'RIFF');
  view.setUint32(4, 36 + resampled.length * 2, true);
  writeString(8, 'WAVE');

  // "fmt " sub-chunk
  writeString(12, 'fmt ');
  view.setUint32(16, 16, true);             // Subchunk1Size (16 for PCM)
  view.setUint16(20, 1, true);              // AudioFormat (1 for PCM)
  view.setUint16(22, 1, true);              // NumChannels (1 = Mono)
  view.setUint32(24, targetSampleRate, true); // SampleRate (16000)
  view.setUint32(28, targetSampleRate * 2, true); // ByteRate (16000 * 1 * 2)
  view.setUint16(32, 2, true);              // BlockAlign (1 * 16 / 8 = 2)
  view.setUint16(34, 16, true);             // BitsPerSample (16-bit)

  // "data" sub-chunk
  writeString(36, 'data');
  view.setUint32(40, resampled.length * 2, true);

  // Write PCM samples (clamped to 16-bit signed int)
  let offset = 44;
  for (let i = 0; i < resampled.length; i++) {
    const s = Math.max(-1, Math.min(1, resampled[i]));
    view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7FFF, true);
    offset += 2;
  }

  // Convert ArrayBuffer to binary string and base64
  let binary = '';
  const bytes = new Uint8Array(buffer);
  const len = bytes.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(bytes[i]);
  }

  return btoa(binary);
}

class WhisperFlowService {
  private mediaStream: MediaStream | null = null;
  private audioContext: AudioContext | null = null;
  private analyser: AnalyserNode | null = null;
  private scriptProcessor: ScriptProcessorNode | null = null;
  private pcmChunks: Float32Array[] = [];
  private animationFrameId: number | null = null;

  public isRecording: boolean = false;
  public currentDecibels: number = -60;
  public lastRequestPayload: WisprFlowApiRequest | null = null;
  public lastApiResponse: WisprFlowApiResponse | null = null;

  /**
   * Check if microphone capture is supported in the current environment
   */
  public isMicrophoneSupported(): boolean {
    return typeof navigator !== 'undefined' && 
           !!navigator.mediaDevices && 
           typeof navigator.mediaDevices.getUserMedia === 'function';
  }

  /**
   * Start streaming audio input, real-time frequency analysis, and PCM capture for Wispr Flow
   */
  public async startAudioStream(
    onAudioMetrics?: (decibels: number, frequencies: number[]) => void
  ): Promise<boolean> {
    if (!this.isMicrophoneSupported()) {
      return false;
    }

    try {
      this.mediaStream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true
        }
      });

      // Initialize Web Audio context & analyzer
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.audioContext = new AudioCtx();
      
      const source = this.audioContext.createMediaStreamSource(this.mediaStream);
      this.analyser = this.audioContext.createAnalyser();
      this.analyser.fftSize = 64; // 32 frequency bins
      source.connect(this.analyser);

      // Collect raw PCM samples for Wispr Flow 16kHz WAV encoding
      this.pcmChunks = [];
      try {
        this.scriptProcessor = this.audioContext.createScriptProcessor(4096, 1, 1);
        this.scriptProcessor.onaudioprocess = (e) => {
          if (!this.isRecording) return;
          const input = e.inputBuffer.getChannelData(0);
          this.pcmChunks.push(new Float32Array(input));
        };
        source.connect(this.scriptProcessor);
        this.scriptProcessor.connect(this.audioContext.destination);
      } catch (err) {
        console.warn('ScriptProcessor fallback for PCM capture:', err);
      }

      this.isRecording = true;

      // Real-time audio spectrum & decibel loop
      if (onAudioMetrics && this.analyser) {
        const bufferLength = this.analyser.frequencyBinCount;
        const dataArray = new Uint8Array(bufferLength);

        const updateMetrics = () => {
          if (!this.isRecording || !this.analyser) return;

          this.analyser.getByteFrequencyData(dataArray);

          let sum = 0;
          const frequencies: number[] = [];
          for (let i = 0; i < bufferLength; i++) {
            sum += dataArray[i];
            if (i < 14) {
              frequencies.push(dataArray[i] / 255);
            }
          }

          const avg = sum / bufferLength;
          const db = Math.round((avg / 255) * 60 - 60);
          this.currentDecibels = db;

          onAudioMetrics(db, frequencies);
          this.animationFrameId = requestAnimationFrame(updateMetrics);
        };

        updateMetrics();
      }

      return true;
    } catch (err) {
      console.warn('Could not start WisprFlow audio stream:', err);
      return false;
    }
  }

  /**
   * Stop audio streaming and return captured base64-encoded 16kHz WAV
   */
  public async stopAudioStream(): Promise<string | null> {
    this.isRecording = false;

    if (this.animationFrameId !== null) {
      cancelAnimationFrame(this.animationFrameId);
      this.animationFrameId = null;
    }

    if (this.scriptProcessor) {
      try {
        this.scriptProcessor.disconnect();
      } catch {
        // ignore
      }
      this.scriptProcessor = null;
    }

    if (this.mediaStream) {
      this.mediaStream.getTracks().forEach(track => track.stop());
      this.mediaStream = null;
    }

    const sampleRate = this.audioContext?.sampleRate || 44100;

    if (this.audioContext && this.audioContext.state !== 'closed') {
      try {
        await this.audioContext.close();
      } catch {
        // ignore
      }
      this.audioContext = null;
    }

    // Merge PCM chunks and encode to 16kHz WAV Base64
    if (this.pcmChunks.length > 0) {
      const totalLen = this.pcmChunks.reduce((acc, chunk) => acc + chunk.length, 0);
      const merged = new Float32Array(totalLen);
      let offset = 0;
      for (const chunk of this.pcmChunks) {
        merged.set(chunk, offset);
        offset += chunk.length;
      }
      this.pcmChunks = [];
      return encodeWav16kBase64(merged, sampleRate);
    }

    return null;
  }

  /**
   * WisprFlow Linguistic Filter & Natural Scribe:
   * 1. Removes hesitation fillers ("arre bhai", "uh", "um", "matlab", "suno")
   * 2. Eliminates speech stutters / duplicate consecutive words
   * 3. Normalizes spoken Indic numerals ("pandra sau" -> "1500")
   * 4. Capitalizes and cleans punctuation
   */
  public cleanseTranscript(rawText: string, lang: SupportedLanguage = 'hinglish'): {
    cleanedText: string;
    removedFillers: string[];
    numbersConverted: number;
  } {
    if (!rawText || !rawText.trim()) {
      return { cleanedText: '', removedFillers: [], numbersConverted: 0 };
    }

    let processed = rawText.trim();
    const removedFillers: string[] = [];
    let numbersConverted = 0;

    // 1. Identify and strip verbal fillers
    FILLER_PATTERNS.forEach((pattern) => {
      const matches = processed.match(pattern);
      if (matches) {
        matches.forEach(m => removedFillers.push(m.trim()));
        processed = processed.replace(pattern, ' ');
      }
    });

    // 2. Convert spoken Indian numerals
    SPOKEN_NUMERALS.forEach(([pattern, numStr]) => {
      if (pattern.test(processed)) {
        processed = processed.replace(pattern, numStr);
        numbersConverted++;
      }
    });

    // 3. Remove duplicate words (stutters like "aaj aaj 1500")
    processed = processed.replace(/\b(\w+)\s+\1\b/gi, '$1');

    // 4. Clean lingering ellipses and orphaned punctuation from removed fillers
    processed = processed
      .replace(/(\s*[\.,]{2,}\s*)+/g, ' ')
      .replace(/\s*,\s*,+/g, ',')
      .replace(/\s{2,}/g, ' ')
      .replace(/^[\s,.\-]+/, '')
      .replace(/[\s,.\-]+$/, '')
      .trim();

    // 5. Ensure neat capitalization
    if (processed.length > 0) {
      processed = processed.charAt(0).toUpperCase() + processed.slice(1);
    }

    return {
      cleanedText: processed,
      removedFillers,
      numbersConverted
    };
  }

  /**
   * Calls the official Wispr Flow Voice Interface API (Scaler Hackathon)
   * Endpoint: https://platform-api.wisprflow.ai/api/v1/dash/api
   */
  public async callWisprFlowApi(
    base64WavAudio: string,
    apiKey: string,
    lang: SupportedLanguage = 'hinglish',
    customDictionary: string[] = BOLOHELP_DICTIONARY_CONTEXT
  ): Promise<WisprFlowApiResponse> {
    const langCodeMap: Record<SupportedLanguage, string> = {
      en: 'en',
      hi: 'hi',
      hinglish: 'hi',
      mr: 'mr',
      te: 'te',
      ta: 'ta'
    };

    const payload: WisprFlowApiRequest = {
      audio: base64WavAudio,
      language: [langCodeMap[lang] || 'en'],
      context: {
        app: {
          name: 'BoloHelp',
          type: 'finance'
        },
        dictionary_context: customDictionary,
        textbox_contents: {
          before_text: '',
          selected_text: '',
          after_text: ''
        }
      }
    };

    this.lastRequestPayload = payload;

    const res = await fetch(WISPR_FLOW_API_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey.trim()}`
      },
      body: JSON.stringify(payload)
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.message || `Wispr Flow API request failed with status ${res.status}`);
    }

    const data: WisprFlowApiResponse = await res.json();
    this.lastApiResponse = data;
    return data;
  }

  /**
   * Unified Wispr Flow Recognition Pipeline:
   * Handles official Wispr Flow API, Cloud Whisper, or high-fidelity hybrid fallback.
   */
  public processWisprFlow(
    rawText: string,
    startTime: number,
    lang: SupportedLanguage,
    engine: 'wisprflow_official_api' | 'wisprflow_whisper_cloud' | 'wisprflow_hybrid' = 'wisprflow_hybrid',
    apiResponse?: WisprFlowApiResponse
  ): WisprFlowResult {
    const latencyMs = apiResponse?.total_time || Math.max(90, Date.now() - startTime);
    const { cleanedText, removedFillers, numbersConverted } = this.cleanseTranscript(rawText, lang);

    return {
      id: apiResponse?.id || `wispr_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`,
      rawTranscript: rawText,
      cleanedTranscript: cleanedText || rawText,
      removedFillers,
      numbersConverted,
      engineUsed: engine,
      latencyMs,
      generatedTokens: apiResponse?.generated_tokens || Math.round(cleanedText.split(' ').length * 1.3),
      detectedLanguage: apiResponse?.detected_language || lang,
      lastRequestPayload: this.lastRequestPayload || undefined
    };
  }
}

export const whisperFlowService = new WhisperFlowService();
