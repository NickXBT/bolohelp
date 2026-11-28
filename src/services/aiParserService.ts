import { InterpretedTransaction, SupportedLanguage } from '../types';
import { storageService } from './storageService';

// Detect language from text or fall back to user's setting
export function detectLanguage(text: string, fallback: SupportedLanguage = 'hinglish'): SupportedLanguage {
  const clean = text.trim();
  const lower = clean.toLowerCase();

  // 1. Script checks
  if (/[\u0C00-\u0C7F]/.test(clean)) return 'te'; // Telugu script
  if (/[\u0B80-\u0BFF]/.test(clean)) return 'ta'; // Tamil script
  if (/[\u0900-\u097F]/.test(clean)) {
    // Check for Marathi markers in Devanagari
    if (clean.includes('विक्री') || clean.includes('झाली') || clean.includes('झाला') || clean.includes('घेतले') || clean.includes('परत') || clean.includes('किती')) {
      return 'mr';
    }
    return fallback === 'mr' ? 'mr' : 'hi';
  }

  // 2. Romanized keywords check
  // Telugu romanized
  if (lower.includes('ammakam') || lower.includes('aindi') || lower.includes('appu') || lower.includes('kharchu') || lower.includes('eeroju') || lower.includes('tirigi') || lower.includes('rupayalu') || lower.includes('chesanu') || lower.includes('enta')) {
    return 'te';
  }

  // Tamil romanized
  if (lower.includes('virpanai') || lower.includes('nadanthathu') || lower.includes('kadan') || lower.includes('selavu') || lower.includes('thiruppi') || lower.includes('inru') || lower.includes('roobai') || lower.includes('evvalavu')) {
    return 'ta';
  }

  // Marathi romanized
  if (lower.includes('vikri') || lower.includes('zali') || lower.includes('jhali') || lower.includes('ghetle') || lower.includes('parat') || lower.includes('kiti') || lower.includes('dukanasathi')) {
    return 'mr';
  }

  // Pure English sentences
  if (/^(today|yesterday|what|how much|sale|expense|credit|paid|received|spent)\b/i.test(lower) && !lower.includes('rupaye') && !lower.includes('udhaar') && !lower.includes('kharch')) {
    return 'en';
  }

  // Hindi / Hinglish keywords
  if (lower.includes('rupaye') || lower.includes('udhaar') || lower.includes('kharcha') || lower.includes('bikri') || lower.includes('biki') || lower.includes('wapas')) {
    return fallback === 'hi' ? 'hi' : 'hinglish';
  }

  return fallback;
}

// Number word converter for Indian vernacular speech expressions (Hindi, Marathi, Telugu, Tamil, English)
function parseNumberFromSpeech(text: string): number | null {
  const clean = text.toLowerCase().replace(/,/g, '');
  
  // Look for direct digits first (e.g. 1500, 500, 300.50, १५००)
  // Convert Devanagari numerals if present
  const devanagariDigits = ['०','१','२','३','४','५','६','७','८','९'];
  let normalized = clean;
  devanagariDigits.forEach((d, idx) => {
    normalized = normalized.replaceAll(d, idx.toString());
  });

  const digitMatch = normalized.match(/(\d+(?:\.\d+)?)/);
  if (digitMatch) {
    return parseFloat(digitMatch[1]);
  }

  // Hindi / Hinglish / Marathi number words
  if (clean.includes('pandra sau') || clean.includes('pandrah sau') || clean.includes('pandrasho') || clean.includes('pandrashe')) return 1500;
  if (clean.includes('gyarah sau') || clean.includes('gyarahso')) return 1100;
  if (clean.includes('barah sau') || clean.includes('barahso') || clean.includes('barashe')) return 1200;
  if (clean.includes('terah sau') || clean.includes('terahso')) return 1300;
  if (clean.includes('chaudah sau') || clean.includes('chaudahso')) return 1400;
  if (clean.includes('solah sau') || clean.includes('solahso')) return 1600;
  if (clean.includes('satrah sau') || clean.includes('satrahso')) return 1700;
  if (clean.includes('atharah sau') || clean.includes('atharahso')) return 1800;
  if (clean.includes('unnis sau') || clean.includes('unnisso')) return 1900;
  if (clean.includes('dedh hazaar') || clean.includes('dedh hazar') || clean.includes('dedh hajar')) return 1500;
  if (clean.includes('dhai hazaar') || clean.includes('dhai hazar') || clean.includes('dich hajar')) return 2500;
  if (clean.includes('pachshe') || clean.includes('paanch sau') || clean.includes('panch sau')) return 500;
  if (clean.includes('teenshe') || clean.includes('teen sau')) return 300;
  if (clean.includes('donshe') || clean.includes('do sau')) return 200;

  // Telugu number words
  if (clean.includes('padiheenu vandalu') || clean.includes('padhein vandalu')) return 1500;
  if (clean.includes('aidu vandalu') || clean.includes('idu vandalu')) return 500;
  if (clean.includes('moodu vandalu')) return 300;
  if (clean.includes('rendu vandalu')) return 200;
  if (clean.includes('veyyi')) return 1000;

  // Tamil number words
  if (clean.includes('aayirathu ainnooru') || clean.includes('aayirathi ainnooru')) return 1500;
  if (clean.includes('ainnooru') || clean.includes('anooru')) return 500;
  if (clean.includes('munnooru')) return 300;
  if (clean.includes('irunnooru')) return 200;
  if (clean.includes('aayiram')) return 1000;

  const numberMap: Record<string, number> = {
    'ek': 1, 'do': 2, 'teen': 3, 'char': 4, 'paanch': 5, 'panch': 5, 'paach': 5,
    'che': 6, 'saha': 6, 'saat': 7, 'aath': 8, 'nau': 9, 'das': 10, 'daha': 10,
    'sau': 100, 'so': 100, 'she': 100, 'vanda': 100, 'nooru': 100,
    'hazaar': 1000, 'hazar': 1000, 'hajar': 1000, 'veyyi': 1000, 'aayiram': 1000,
    'lakh': 100000, 'lac': 100000, 'laksha': 100000, 'latcham': 100000
  };

  let total = 0;
  let hasNumber = false;
  for (const [word, val] of Object.entries(numberMap)) {
    if (clean.includes(word)) {
      hasNumber = true;
      if (val === 100 || val === 1000 || val === 100000) {
        total = total === 0 ? val : total * val;
      } else {
        total += val;
      }
    }
  }

  return hasNumber ? total : null;
}

// Extract customer name from spoken sentences across languages
function extractCustomerName(text: string, knownCustomerNames: string[]): string | undefined {
  const clean = text.trim();

  // 1. Direct match with existing registered customer
  for (const name of knownCustomerNames) {
    const reg = new RegExp(`\\b${name}\\b`, 'i');
    if (reg.test(clean)) {
      return name;
    }
  }

  // 2. Multilingual postposition patterns
  const patterns = [
    // Hindi/Marathi/Hinglish: "Ramesh ne ...", "Ramesh ko ...", "Ramesh ne 500..."
    /^([A-Z][a-z]+(?:\s+[A-Z][a-z]+)?)\s+(?:ne|ko|se|ka|ki|ke|che|ne|la)\b/i,
    // Telugu: "Ramesh 500...", "Ramesh ki..."
    /^([A-Z][a-z]+(?:\s+[A-Z][a-z]+)?)\s+(?:ki|ku|daggara|nundi)\b/i,
    // Tamil: "Ramesh 500...", "Ramesh-ukku..."
    /^([A-Z][a-z]+(?:\s+[A-Z][a-z]+)?)\s+(?:ukku|idam|kitta)\b/i,
    // English: "from Ramesh", "to Ramesh", "for Ramesh", "customer Ramesh"
    /(?:from|to|for|customer|grahak)\s+([A-Za-z]+(?:\s+[A-Za-z]+)?)/i,
    // First capitalized word followed by amount or action
    /^([A-Za-z]+)\s+(?:paid|took|gave|udhaar|appu|kadan|ne|500|200)/i
  ];

  for (const p of patterns) {
    const m = clean.match(p);
    if (m && m[1]) {
      const candidate = m[1].trim();
      const forbidden = [
        'aaj', 'kal', 'dukaan', 'shop', 'sale', 'kharcha', 'expense', 'rupaye', 'rupees', 'rs',
        'eeroju', 'inru', 'ammakam', 'virpanai', 'kadan', 'appu', 'today', 'record'
      ];
      if (!forbidden.includes(candidate.toLowerCase())) {
        return candidate.charAt(0).toUpperCase() + candidate.slice(1);
      }
    }
  }

  return undefined;
}

export class AiTransactionParser {
  /**
   * Parse natural voice or text input across 6 supported languages:
   * Hindi, Marathi, Telugu, Tamil, English, and Hinglish.
   * Generates response in the user's matching language using professional male tone.
   */
  public parseInput(
    rawInput: string, 
    userId: string, 
    userPreferredLang: SupportedLanguage = 'hinglish'
  ): InterpretedTransaction {
    const text = rawInput.trim();
    const lower = text.toLowerCase();
    
    // Detect conversation language
    const lang = detectLanguage(text, userPreferredLang);

    // Fetch live user customers for name matching
    const customers = storageService.getCustomers(userId);
    const knownNames = customers.map(c => c.name);

    // 1. BUSINESS QUERY / QUESTIONS CHECK
    const isQuery = 
      lower.includes('kitni') || lower.includes('kitna') || lower.includes('kiske') || lower.includes('kiska') ||
      lower.includes('kiti') || lower.includes('koniche') ||
      lower.includes('enta') || lower.includes('evaru') || lower.includes('evari') ||
      lower.includes('evvalavu') || lower.includes('yaaru') ||
      lower.includes('how much') || lower.includes('what is') || lower.includes('who owes') || 
      lower.includes('baaki') || lower.includes('balance') || lower.endsWith('?');

    if (isQuery) {
      return this.handleBusinessQuery(text, lower, userId, knownNames, lang);
    }

    // 2. TRANSACTION AMOUNT & CUSTOMER EXTRACTION
    const amount = parseNumberFromSpeech(text);
    const customer = extractCustomerName(text, knownNames);

    // D. REPAYMENT / PAYMENT RECEIVED
    const isRepayment = 
      // Hindi / Hinglish: wapas, lautaye, chuka, received
      lower.includes('wapas') || lower.includes('lautaye') || lower.includes('chuka') || lower.includes('vasool') ||
      // Marathi: परत, parat dile, wapas
      lower.includes('परत') || lower.includes('parat') ||
      // Telugu: తిరిగి ఇచ్చాడు, tirigi, wapas ichadu
      lower.includes('తిరిగి') || lower.includes('tirigi') || lower.includes('ichadu') ||
      // Tamil: திருப்பிக் கொடுத்தார், thiruppi koduthaar
      lower.includes('திருப்பிக்') || lower.includes('thiruppi') ||
      // English: paid back, repaid, received payment
      lower.includes('paid back') || lower.includes('repaid') || lower.includes('received from') || lower.includes('repayment');

    if (isRepayment && amount) {
      const custName = customer || 'Customer';
      return {
        type: 'payment_received',
        amount,
        customerName: customer,
        description: `${custName} repayment received`,
        confidence: 0.96,
        spokenResponse: this.formatRepaymentPrompt(custName, amount, lang)
      };
    }

    // B. CREDIT GIVEN (UDHAAR)
    const isCredit = 
      // Hindi/Hinglish/Marathi: udhaar, udhar, khata, baaki
      lower.includes('udhaar') || lower.includes('udhar') || lower.includes('credit') || lower.includes('khate') || lower.includes('ghetle') ||
      // Telugu: అప్పు, appu, baaki
      lower.includes('అప్పు') || lower.includes('appu') || lower.includes('teesukunnadu') ||
      // Tamil: கடன், kadan, vaanginaar
      lower.includes('கடன்') || lower.includes('kadan') || lower.includes('vaanginaar') ||
      // English: on credit, borrowed
      lower.includes('took credit') || lower.includes('borrowed') || lower.includes('on credit');

    if (isCredit && amount) {
      const custName = customer || 'Customer';
      return {
        type: 'credit_given',
        amount,
        customerName: customer,
        description: `${custName} udhaar credit given`,
        confidence: 0.95,
        spokenResponse: this.formatCreditPrompt(custName, amount, lang)
      };
    }

    // C. EXPENSE
    const isExpense = 
      // Hindi/Hinglish: kharcha, kharch, samaan kharida, bill
      lower.includes('kharcha') || lower.includes('kharch') || lower.includes('samaan kharida') || lower.includes('dukaan ke liye') ||
      // Marathi: खर्च केला, dukanasathi kharch
      lower.includes('खर्च') || lower.includes('dukanasathi') ||
      // Telugu: ఖర్చు, kharchu chesamu
      lower.includes('ఖర్చు') || lower.includes('kharchu') ||
      // Tamil: செலவு, selavu seithen
      lower.includes('செலவு') || lower.includes('selavu') ||
      // English: expense, spent, bought for shop
      lower.includes('expense') || lower.includes('spent') || lower.includes('bill paid') || lower.includes('bought for shop');

    if (isExpense && amount) {
      return {
        type: 'expense',
        amount,
        description: text.length > 5 ? text : 'Shop Expense',
        confidence: 0.93,
        spokenResponse: this.formatExpensePrompt(amount, lang)
      };
    }

    // A. SALE (Default if sale / sold / vikri / ammakam / virpanai or plain amount)
    const isSale = 
      lower.includes('sale') || lower.includes('biki') || lower.includes('vikri') || lower.includes('विक्री') ||
      lower.includes('అమ్మకాలు') || lower.includes('ammakam') ||
      lower.includes('விற்பனை') || lower.includes('virpanai') ||
      lower.includes('sold') || lower.includes('gullak') ||
      (amount && !isCredit && !isExpense && !isRepayment);

    if (amount) {
      return {
        type: 'sale',
        amount,
        description: text.length > 5 ? text : 'Daily Sales',
        confidence: isSale ? 0.96 : 0.88,
        spokenResponse: this.formatSalePrompt(amount, lang)
      };
    }

    // Unknown or Missing Amount
    return {
      type: 'unknown',
      description: text,
      confidence: 0.2,
      spokenResponse: this.formatUnknownPrompt(lang)
    };
  }

  // Multilingual Response Builders (Professional Male Tone)
  private formatSalePrompt(amount: number, lang: SupportedLanguage): string {
    const formatted = amount.toLocaleString('en-IN');
    switch (lang) {
      case 'hi':
        return `आपकी ₹${formatted} की बिक्री रिकॉर्ड कर रहा हूँ। क्या यह सही है?`;
      case 'mr':
        return `तुमची ₹${formatted} ची विक्री नोंदवत आहे. सेव्ह करू का?`;
      case 'te':
        return `మీ ₹${formatted} అమ్మకం నమోదు చేస్తున్నాను. నిర్ధారించాలా?`;
      case 'ta':
        return `உங்கள் ₹${formatted} விற்பனையை பதிவு செய்கிறேன். சேமிக்கவா?`;
      case 'en':
        return `Recording your sale of ₹${formatted}. Shall I confirm?`;
      case 'hinglish':
      default:
        return `Aapki ₹${formatted} ki sale record kar raha hoon. Confirm karein?`;
    }
  }

  private formatCreditPrompt(customer: string, amount: number, lang: SupportedLanguage): string {
    const formatted = amount.toLocaleString('en-IN');
    switch (lang) {
      case 'hi':
        return `${customer} के खाते में ₹${formatted} उधार जोड़ दूँ?`;
      case 'mr':
        return `${customer} च्या खात्यात ₹${formatted} उधार जोडू का?`;
      case 'te':
        return `${customer} ఖాతాలో ₹${formatted} అప్పు జోడించాలా?`;
      case 'ta':
        return `${customer} கணக்கில் ₹${formatted} கடன் சேர்க்கவா?`;
      case 'en':
        return `Shall I add ₹${formatted} credit to ${customer}'s account?`;
      case 'hinglish':
      default:
        return `${customer} ke account mein ₹${formatted} udhaar add kar doon?`;
    }
  }

  private formatExpensePrompt(amount: number, lang: SupportedLanguage): string {
    const formatted = amount.toLocaleString('en-IN');
    switch (lang) {
      case 'hi':
        return `दुकान का ₹${formatted} खर्चा रिकॉर्ड कर दूँ?`;
      case 'mr':
        return `दुकानाचा ₹${formatted} खर्च नोंदवू का?`;
      case 'te':
        return `దుకాణం ఖర్చు ₹${formatted} నమోదు చేయాలా?`;
      case 'ta':
        return `கடை செலவு ₹${formatted} பதிவு செய்யவா?`;
      case 'en':
        return `Shall I record shop expense of ₹${formatted}?`;
      case 'hinglish':
      default:
        return `Dukaan ka ₹${formatted} expense record kar doon?`;
    }
  }

  private formatRepaymentPrompt(customer: string, amount: number, lang: SupportedLanguage): string {
    const formatted = amount.toLocaleString('en-IN');
    switch (lang) {
      case 'hi':
        return `${customer} से ₹${formatted} वापस मिले, यह पेमेंट रिकॉर्ड कर दूँ?`;
      case 'mr':
        return `${customer} कडून ₹${formatted} परत मिळाले, ही नोंद सेव्ह करू का?`;
      case 'te':
        return `${customer} నుండి ₹${formatted} తిరిగి వచ్చాయి, రికార్డ్ చేయాలా?`;
      case 'ta':
        return `${customer} ₹${formatted} திருப்பிக் கொடுத்தார், பதிவு செய்யவா?`;
      case 'en':
        return `Shall I record ₹${formatted} repayment from ${customer}?`;
      case 'hinglish':
      default:
        return `${customer} ka ₹${formatted} payment received record kar doon?`;
    }
  }

  private formatUnknownPrompt(lang: SupportedLanguage): string {
    switch (lang) {
      case 'hi':
        return `मुझे राशि समझ नहीं आई। कृपया दोबारा बोलें, जैसे "आज 1500 रुपये की बिक्री हुई"।`;
      case 'mr':
        return `मला रक्कम समजली नाही. कृपया पुन्हा सांगा, उदा. "आज 1500 रुपयांची विक्री झाली".`;
      case 'te':
        return `నాకు మొత్తం అర్థం కాలేదు. దయచేసి మళ్లీ చెప్పండి, ఉదాహరణకు "ఈరోజు 1500 రూపాయల సేల్ అయింది".`;
      case 'ta':
        return `தொகை புரியவில்லை. தயவுசெய்து மீண்டும் சொல்லுங்கள், உதாரணம் "இன்று 1500 ரூபாய் விற்பனை ஆனது".`;
      case 'en':
        return `I could not recognize the amount. Please say again, for example "Today's sales were 1500 rupees".`;
      case 'hinglish':
      default:
        return `Mujhe amount samajh nahi aaya. Kripya doobara bolein, jaise "Aaj 1500 rupaye ki sale hui".`;
    }
  }

  // Handle Live Business Queries calculated dynamically from stored data
  private handleBusinessQuery(
    _raw: string, 
    lower: string, 
    userId: string, 
    knownNames: string[],
    lang: SupportedLanguage
  ): InterpretedTransaction {
    const transactions = storageService.getTransactions(userId);
    const summaries = storageService.getCustomerSummaries(userId);

    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();

    const todayTxs = transactions.filter(t => new Date(t.timestamp).getTime() >= todayStart);
    const todaySales = todayTxs
      .filter(t => t.type === 'sale')
      .reduce((sum, t) => sum + t.amount, 0);
    const todayExpenses = todayTxs
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);

    const fmtSales = todaySales.toLocaleString('en-IN');
    const fmtExp = todayExpenses.toLocaleString('en-IN');

    // Query 1: Today's sales AND expenses
    if ((lower.includes('sale') || lower.includes('vikri') || lower.includes('विक्री') || lower.includes('ammakam') || lower.includes('virpanai') || lower.includes('biki')) && 
        (lower.includes('kharch') || lower.includes('expense') || lower.includes('selavu'))) {
      
      let answer = `Aaj kul ₹${fmtSales} ki sale hui hai, aur dukaan ka kharcha ₹${fmtExp} hua hai.`;
      if (lang === 'hi') answer = `आज कुल ₹${fmtSales} की बिक्री हुई है, और दूकान का खर्चा ₹${fmtExp} हुआ है।`;
      if (lang === 'mr') answer = `आज एकूण ₹${fmtSales} ची विक्री झाली आहे, आणि दुकानाचा खर्च ₹${fmtExp} झाला आहे.`;
      if (lang === 'te') answer = `ఈరోజు మొత్తం అమ్మకాలు ₹${fmtSales}, మరియు దుకాణం ఖర్చులు ₹${fmtExp} అయ్యాయి.`;
      if (lang === 'ta') answer = `இன்று மொத்த விற்பனை ₹${fmtSales}, மற்றும் கடை செலவு ₹${fmtExp} ஆனது.`;
      if (lang === 'en') answer = `Today's total sales are ₹${fmtSales}, and shop expenses are ₹${fmtExp}.`;

      return {
        type: 'query',
        description: 'Query: Today sales & expenses',
        confidence: 0.99,
        spokenResponse: answer,
        queryAnswer: answer
      };
    }

    // Query 2: Only Today's sales
    if (lower.includes('sale') || lower.includes('vikri') || lower.includes('विक्री') || lower.includes('ammakam') || lower.includes('virpanai') || lower.includes('biki')) {
      let answer = `Aaj aapki kul sale ₹${fmtSales} hui hai.`;
      if (lang === 'hi') answer = `आज आपकी कुल बिक्री ₹${fmtSales} हुई है।`;
      if (lang === 'mr') answer = `आज तुमची एकूण विक्री ₹${fmtSales} झाली आहे.`;
      if (lang === 'te') answer = `ఈరోజు మీ మొత్తం అమ్మకాలు ₹${fmtSales} జరిగాయి.`;
      if (lang === 'ta') answer = `இன்று உங்கள் மொத்த விற்பனை ₹${fmtSales} நடந்தது.`;
      if (lang === 'en') answer = `Today's total sales are ₹${fmtSales}.`;

      return {
        type: 'query',
        description: 'Query: Today sales',
        confidence: 0.98,
        spokenResponse: answer,
        queryAnswer: answer
      };
    }

    // Query 3: Only expenses
    if (lower.includes('kharcha') || lower.includes('kharch') || lower.includes('expense') || lower.includes('selavu')) {
      let answer = `Aaj dukaan ka kul kharcha ₹${fmtExp} hua hai.`;
      if (lang === 'hi') answer = `आज दूकान का कुल खर्चा ₹${fmtExp} हुआ है।`;
      if (lang === 'mr') answer = `आज दुकानाचा एकूण खर्च ₹${fmtExp} झाला आहे.`;
      if (lang === 'te') answer = `ఈరోజు దుకాణం మొత్తం ఖర్చు ₹${fmtExp} అయింది.`;
      if (lang === 'ta') answer = `இன்று கடை மொத்த செலவு ₹${fmtExp} ஆனது.`;
      if (lang === 'en') answer = `Today's total shop expenses are ₹${fmtExp}.`;

      return {
        type: 'query',
        description: 'Query: Today expenses',
        confidence: 0.98,
        spokenResponse: answer,
        queryAnswer: answer
      };
    }

    // Query 4: Customer Specific Credit Check (e.g. "Ramesh ka kitna udhaar hai?")
    for (const name of knownNames) {
      if (lower.includes(name.toLowerCase())) {
        const custSummary = summaries.find(s => s.customer.name.toLowerCase() === name.toLowerCase());
        const balance = custSummary ? custSummary.pendingBalance : 0;
        const fmtBal = balance.toLocaleString('en-IN');

        let answer = `${name} ka abhi kul ₹${fmtBal} udhaar baaki hai.`;
        if (lang === 'hi') answer = `${name} का अभी कुल ₹${fmtBal} उधार बाकी है।`;
        if (lang === 'mr') answer = `${name} चे सध्या एकूण ₹${fmtBal} उधार बाकी आहे.`;
        if (lang === 'te') answer = `${name} ఇంకా ₹${fmtBal} అప్పు బాకీ ఉన్నాడు.`;
        if (lang === 'ta') answer = `${name} இன்னும் ₹${fmtBal} கடன் பாக்கி வைத்துள்ளார்.`;
        if (lang === 'en') answer = `${name} currently has an outstanding credit balance of ₹${fmtBal}.`;

        return {
          type: 'query',
          description: `Query: ${name} udhaar balance`,
          confidence: 0.99,
          spokenResponse: answer,
          queryAnswer: answer
        };
      }
    }

    // Query 5: Pending customers count
    if (lower.includes('kitne log') || lower.includes('pending') || (lower.includes('payment') && lower.includes('baaki'))) {
      const pendingCustomers = summaries.filter(s => s.pendingBalance > 0);
      const totalPending = pendingCustomers.reduce((acc, c) => acc + c.pendingBalance, 0);
      const fmtPending = totalPending.toLocaleString('en-IN');

      let answer = `Abhi kul ${pendingCustomers.length} grahakon ka ₹${fmtPending} udhaar baaki hai.`;
      if (lang === 'hi') answer = `अभी कुल ${pendingCustomers.length} ग्राहकों का ₹${fmtPending} उधार बाकी है।`;
      if (lang === 'mr') answer = `सध्या एकूण ${pendingCustomers.length} ग्राहकांचे ₹${fmtPending} उधार बाकी आहे.`;
      if (lang === 'te') answer = `ఇంకా ${pendingCustomers.length} మంది కస్టమర్లు మొత్తం ₹${fmtPending} బాకీ ఉన్నారు.`;
      if (lang === 'ta') answer = `தற்போது ${pendingCustomers.length} வாடிக்கையாளர்கள் மொத்தம் ₹${fmtPending} கடன் பாக்கி வைத்துள்ளனர்.`;
      if (lang === 'en') answer = `Currently ${pendingCustomers.length} customers owe a total of ₹${fmtPending} in pending credit.`;

      return {
        type: 'query',
        description: 'Query: Pending customers count',
        confidence: 0.97,
        spokenResponse: answer,
        queryAnswer: answer
      };
    }

    // Query 6: Highest pending credit customer
    if (lower.includes('sabse zyada') || lower.includes('highest') || lower.includes('maximum') || lower.includes('sarvat jasta') || lower.includes('ekkuva')) {
      const highest = summaries[0];
      if (highest && highest.pendingBalance > 0) {
        const fmtBal = highest.pendingBalance.toLocaleString('en-IN');
        let answer = `Sabse zyada udhaar ${highest.customer.name} ke paas hai: ₹${fmtBal}.`;
        if (lang === 'hi') answer = `सबसे ज्यादा उधार ${highest.customer.name} के पास है: ₹${fmtBal}।`;
        if (lang === 'mr') answer = `सर्वात जास्त उधार ${highest.customer.name} कडे आहे: ₹${fmtBal}.`;
        if (lang === 'te') answer = `అత్యధిక అప్పు ${highest.customer.name} వద్ద ఉంది: ₹${fmtBal}.`;
        if (lang === 'ta') answer = `அதிகபட்ச கடன் ${highest.customer.name} இடம் உள்ளது: ₹${fmtBal}.`;
        if (lang === 'en') answer = `The highest pending balance is with ${highest.customer.name} at ₹${fmtBal}.`;

        return {
          type: 'query',
          description: 'Query: Highest pending credit',
          confidence: 0.98,
          spokenResponse: answer,
          queryAnswer: answer
        };
      }
    }

    // Default general summary answer
    let answer = `Aapke account mein aaj ki sale ₹${fmtSales} aur expenses ₹${fmtExp} hain.`;
    if (lang === 'hi') answer = `आपके खाते में आज की बिक्री ₹${fmtSales} और खर्चा ₹${fmtExp} है।`;
    if (lang === 'mr') answer = `तुमच्या खात्यात आजची विक्री ₹${fmtSales} आणि खर्च ₹${fmtExp} आहे.`;
    if (lang === 'te') answer = `మీ ఖాతాలో ఈరోజు అమ్మకాలు ₹${fmtSales} మరియు ఖర్చులు ₹${fmtExp}.`;
    if (lang === 'ta') answer = `உங்கள் கணக்கில் இன்றைய விற்பனை ₹${fmtSales} மற்றும் செலவு ₹${fmtExp}.`;
    if (lang === 'en') answer = `In your shop records, today's sales are ₹${fmtSales} and expenses are ₹${fmtExp}.`;

    return {
      type: 'query',
      description: 'Query: General summary',
      confidence: 0.9,
      spokenResponse: answer,
      queryAnswer: answer
    };
  }
}

export const aiParserService = new AiTransactionParser();
