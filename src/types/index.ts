// BoloHelp TypeScript Type Definitions

export type BusinessCategory = 
  | 'kirana' 
  | 'vegetable' 
  | 'fruit' 
  | 'general_retail' 
  | 'tea_stall' 
  | 'dairy' 
  | 'other';

export type SupportedLanguage = 
  | 'hi'      // Hindi
  | 'mr'      // Marathi
  | 'en'      // English
  | 'hinglish'// Hinglish
  | 'ta'      // Tamil
  | 'te';     // Telugu

export type TransactionType = 
  | 'sale' 
  | 'expense' 
  | 'credit_given' 
  | 'payment_received';

export interface User {
  id: string;
  name: string;
  businessName: string;
  businessType: BusinessCategory;
  phone: string;
  email?: string;
  username: string;
  password?: string; // prototype only
  preferredLanguage: SupportedLanguage;
  createdAt: string;
}

export interface Customer {
  id: string;
  userId: string;
  name: string;
  phone?: string;
  notes?: string;
  createdAt: string;
}

export interface Transaction {
  id: string;
  userId: string;
  type: TransactionType;
  amount: number;
  description: string;
  customerId?: string;
  customerName?: string;
  timestamp: string; // ISO string
  source: 'voice' | 'manual' | 'demo';
  confirmationStatus: 'confirmed';
}

export interface Product {
  id: string;
  userId: string;
  name: string;
  quantity: number;
  unit: 'kg' | 'packet' | 'liter' | 'piece' | 'dozen';
  purchasePrice: number;
  sellingPrice: number;
  lowStockThreshold: number;
}

export interface InterpretedTransaction {
  type: TransactionType | 'query' | 'unknown';
  amount?: number;
  customerName?: string;
  description: string;
  confidence: number;
  spokenResponse: string;
  queryAnswer?: string;
}

export type VoiceEngineType = 'wisprflow' | 'webspeech';

export interface WisprFlowApiRequest {
  audio: string;
  language?: string[];
  context?: {
    app?: {
      name?: string;
      type?: string;
    };
    dictionary_context?: string[];
    textbox_contents?: {
      before_text?: string;
      selected_text?: string;
      after_text?: string;
    };
  };
}

export interface WisprFlowApiResponse {
  id: string;
  text: string;
  detected_language: string;
  total_time: number;
  generated_tokens: number;
}

export interface WisprFlowResult {
  id?: string;
  rawTranscript: string;
  cleanedTranscript: string;
  removedFillers: string[];
  numbersConverted: number;
  engineUsed: 'wisprflow_official_api' | 'wisprflow_whisper_cloud' | 'wisprflow_hybrid';
  latencyMs: number;
  generatedTokens?: number;
  detectedLanguage?: string;
  lastRequestPayload?: WisprFlowApiRequest;
}

export interface ApplicationSettings {
  voiceResponseEnabled: boolean;
  soundEffectsEnabled: boolean;
  currency: string;
  demoMode: boolean;
  voiceEngine?: VoiceEngineType;
  wisprFlowApiKey?: string;
  wisprFlowApiUrl?: string;
  whisperApiKey?: string;
  whisperApiProvider?: 'openai' | 'groq';
  whisperModel?: string;
}

export interface CustomerLedgerSummary {
  customer: Customer;
  totalCredit: number;
  totalPaid: number;
  pendingBalance: number;
  lastTransactionDate?: string;
}
