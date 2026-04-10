// GRAMMITRA INTELLIGENT AI - Knowledge Base & Context-Aware Response System

export interface ResponseContext {
  question: string;
  topics: string[];
  patterns: string[];
  language: 'en' | 'te';
}

// Keywords mapping to topics
export const gramMitraKnowledge = {
  keywords: {
    greetings: ['hello', 'hi', 'hey', 'namaste', 'హలో', 'నమస్కారం', 'హాయ్'],
    identity: ['who', 'what are you', 'your name', 'ఎవరు', 'పేరు', 'నువ్వు'],
    capabilities: ['can you', 'what can', 'help', 'do', 'చేయగలవు', 'సహాయం'],
    grammitra: ['grammitra', 'gram mitra', 'this app', 'గ్రామ్‌మిత్ర', 'యాప్'],
    navigation: ['how to go', 'where is', 'find', 'ఎలా వెళ్ళాలి', 'ఎక్కడ'],
    pmkisan: ['pm-kisan', 'pmkisan', 'కిసాన్', 'రైతుల', '6000'],
    awas: ['awas', 'house', 'housing', 'ఆవాస్', 'ఇల్లు'],
    jandhan: ['jan dhan', 'bank', 'జన్ ధన్', 'బ్యాంక్'],
    betipadhao: ['beti', 'girl', 'బేటీ', 'బాలిక'],
    schemes: ['scheme', 'yojana', 'పథకం', 'యోజన'],
    health: ['health', 'fever', 'doctor', 'ఆరోగ్యం', 'జ్వరం'],
    emergency: ['emergency', '108', 'ambulance', 'అత్యవసర'],
    education: ['education', 'school', 'విద్య', 'పాఠశాల'],
    scholarship: ['scholarship', 'స్కాలర్షిప్'],
    grievance: ['grievance', 'complaint', 'ఫిర్యాదు'],
    dashboard: ['dashboard', 'statistics', 'డాష్బోర్డ్'],
    voice: ['voice', 'speak', 'వాయిస్'],
  },
  
  patterns: {
    howTo: ['how to', 'how do', 'ఎలా'],
    where: ['where', 'which', 'ఎక్కడ'],
    what: ['what', 'ఏమిటి'],
    eligibility: ['eligible', 'అర్హత'],
  }
};

// Telugu responses with GramMitra context
export const teluguResponses = {
  greeting: 'నమస్కారం! 🙏 నేను గ్రామ్‌మిత్ర AI సహాయకుడిని. నేను ఈ ప్లాట్‌ఫారమ్, ప్రభుత్వ పథకాలు, ఆరోగ్యం, విద్య గురించి చెప్పగలను. మీకు ఏమి తెలుసుకోవాలి?',
  
  identity: 'నేను గ్రామ్‌మిత్ర AI అసిస్టెంట్. 🤖 నేను గ్రామీణ ప్రజలకు ప్రభుత్వ సేవలు, పథకాలు, ఆరోగ్య సలహా మరియు ఫిర్యాదులు సమర్పించడంలో సహాయం చేస్తాను.',
  
  capabilities: `నేను ఈ విషయాల్లో సహాయం చేయగలను:

📱 **గ్రామ్‌మిత్ర ఫీచర్లు:**
- డాష్‌బోర్డ్ ఎలా ఉపయోగించాలి
- పథకాల పేజీ నావిగేషన్
- ఫిర్యాదులు దాఖలు చేయడం
- వాయిస్ రికార్డింగ్

📋 **ప్రభుత్వ పథకాలు:**
- PM-KISAN, ఆవాస్, జన్ ధన్, బేటీ బచావో

🏥 **ఆరోగ్య సలహా** | 🎓 **విద్య సమాచారం**

మీకు ఏమి తెలుసుకోవాలి?`,
  
  grammitraAbout: `**గ్రామ్‌మిత్ర గురించి:** 🌾

గ్రామీణ ప్రజలను ప్రభుత్వ సేవలతో కలిపే డిజిటల్ ప్లాట్‌ఫారమ్.

🎯 **ప్రధాన పేజీలు:**
- **డాష్‌బోర్డ్**: గ్రామం గణాంకాలు
- **పథకాలు**: ప్రభుత్వ పథకాల వివరాలు  
- **ఫిర్యాదులు**: సమస్యలు దాఖలు చేయండి
- **సంప్రదించండి**: సహాయం

✨ **ప్రత్యేకతలు:**
- తెలుగు & ఇంగ్లీష్
- వాయిస్ రికార్డింగ్
- AI చాట్‌బాట్ (నేను!)
- రియల్-టైమ్ ట్రాకింగ్`,
  
  navigationSchemes: 'పథకాల పేజీకి వెళ్ళడానికి, మెనూలో "పథకాలు" క్లిక్ చేయండి. 4 ప్రధాన పథకాలు: PM-KISAN, ఆవాస్, జన్ ధన్, బేటీ బచావో. ప్రతి పథకంలో "Learn More" బటన్ పూర్తి వివరాలు మరియు వాయిస్ రీడింగ్ కోసం! 📋',
  
  navigationGrievances: `ఫిర్యాదు దాఖలు చేయడానికి:

1. మెనూలో "ఫిర్యాదులు" క్లిక్ చేయండి
2. పేరు, గ్రామం, చిరునామా నమోదు చేయండి
3. వర్గం ఎంచుకోండి (నీరు, రోడ్లు, విద్యుత్...)
4. సమస్య వివరంగా రాయండి
5. ఐచ్ఛికంగా: వాయిస్ రికార్డింగ్
6. "Submit" క్లిక్ చేయండి
7. మీరు ట్రాకింగ్ నంబర్ పొందుతారు 📝`,
  
  schemesOverview: `**ప్రధాన పథకాలు గ్రామ్‌మిత్రలో:**

1️⃣ **PM-KISAN** - రైతులకు ₹6,000/సంవత్సరం
2️⃣ **ఆవాస్ యోజన** - ఇల్లు నిర్మాణానికి ₹1.5-2.67 లక్షలు
3️⃣ **జన్ ధన్** - జీరో బ్యాలెన్స్ బ్యాంక్ ఖాతా
4️⃣ **బేటీ బచావో** - బాలికల విద్య మరియు సంక్షేమం

💡 వివరాలు చూడటానికి: గ్రామ్‌మిత్రలో "పథకాలు" పేజీకి వెళ్ళండి మరియు "Learn More" క్లిక్ చేయండి. మీరు చదవవచ్చు లేదా వినవచ్చు! 🔊`,
  
  voice: `**వాయిస్ ఫీచర్లు:** 🎤

1️⃣ **ఫిర్యాదులలో:** మైక్ బటన్ తో మీ సమస్య రికార్డ్ చేయండి
2️⃣ **పథకాలపై:** "Learn More" లో "Listen" బటన్ తో వినండి
3️⃣ **AI చాట్‌బాట్:** మైక్ తో తెలుగులో మాట్లాడండి, నేను అర్థం చేసుకుంటాను!

📱 మైక్రోఫోన్ అనుమతి ఇవ్వాలని గుర్తుంచుకోండి.`,
  
  default: (q: string) => `నేను "${q}" గురించి అర్థం చేసుకున్నాను.

గ్రామ్‌మిత్రలో నేను మీకు సహాయం చేయగలను:
- పథకాల సమాచారం (PM-KISAN, ఆవాస్...)
- ఫిర్యాదు దాఖలు మరియు ట్రాక్
- డాష్‌బోర్డ్ మరియు ఫీచర్ల గైడ్
- ఆరోగ్య మరియు విద్య సలహా

మరింత నిర్దిష్టంగా అడగండి!`,
};

// English responses with GramMitra context
export const englishResponses = {
  greeting: 'Hello! 🙏 I am GramMitra AI Assistant. I can help you understand this platform, government schemes, health, education and more. What would you like to know?',
  
  identity: 'I am GramMitra AI Assistant. 🤖 I help rural villagers access government services, schemes, health advice, and file grievances easily.',
  
  capabilities: `I can help you with:

📱 **GramMitra Features:**
- How to use Dashboard
- Navigate Schemes page
- File Grievances
- Use voice recording

📋 **Government Schemes:**
- PM-KISAN, Awas, Jan Dhan, Beti Bachao

🏥 **Health Advice** | 🎓 **Education Info**

What would you like to know?`,
  
  grammitraAbout: `**About GramMitra:** 🌾

A digital platform connecting rural India with government services.

🎯 **Main Pages:**
- **Dashboard**: Village statistics
- **Schemes**: Government scheme details
- **Grievances**: File and track issues
- **Contact**: Help and support

✨ **Special Features:**
- Telugu & English support
- Voice recording
- AI Chatbot (me!)
- Real-time tracking`,
  
  navigationSchemes: 'To visit Schemes page, click "Schemes" in the menu. You will find 4 major schemes: PM-KISAN, Awas Yojana, Jan Dhan, and Beti Bachao. Each scheme has a "Learn More" button with full details and voice reading! 📋',
  
  navigationGrievances: `To file a grievance:

1. Click "Grievances" in menu
2. Enter name, village, address  
3. Select category (Water, Roads, Electricity...)
4. Describe issue in detail
5. Optional: Add voice recording
6. Click "Submit"
7. You will receive tracking number 📝`,
  
  schemesOverview: `**Major Schemes on GramMitra:**

1️⃣ **PM-KISAN** - ₹6,000/year for farmers
2️⃣ **Awas Yojana** - ₹1.5-2.67 lakh for house  
3️⃣ **Jan Dhan** - Zero balance bank account
4️⃣ **Beti Bachao** - Girl child education & welfare

💡 To see details: Go to "Schemes" page and click "Learn More" on any scheme. You can read or listen! 🔊`,
  
  voice: `**Voice Features:** 🎤

1️⃣ **In Grievances:** Click mic button to record your issue
2️⃣ **On Schemes:** Click "Listen" button in "Learn More" 
3️⃣ **AI Chatbot:** Speak in English using mic, I'll understand!

📱 Remember to give microphone permission.`,
  
  default: (q: string) => `I understand you're asking about "${q}".

On GramMitra, I can help with:
- Scheme information (PM-KISAN, Awas...)
- Filing and tracking grievances
- Dashboard and features guide
- Health and education advice

Please ask me something more specific!`,
};

// Intelligent response generator
export function generateIntelligentResponse(context: ResponseContext): string {
  const { question, topics, patterns, language } = context;
  const responses = language === 'te' ? teluguResponses : englishResponses;
  const q = question.toLowerCase();
  
  // Greetings
  if (topics.includes('greetings')) return responses.greeting;
  
  // Identity
  if (topics.includes('identity')) return responses.identity;
  
  // GramMitra features/about
  if (topics.includes('grammitra') || topics.includes('capabilities')) {
    return topics.includes('capabilities') ? responses.capabilities : responses.grammitraAbout;
  }
  
  // Navigation
  if (topics.includes('navigation') || patterns.includes('where') || patterns.includes('howTo')) {
    if (topics.includes('schemes')) return responses.navigationSchemes;
    if (topics.includes('grievance')) return responses.navigationGrievances;
  }
  
  // Schemes
  if (topics.includes('schemes') || topics.includes('pmkisan') || topics.includes('awas') || 
      topics.includes('jandhan') || topics.includes('betipadhao')) {
    return responses.schemesOverview;
  }
  
  // Voice
  if (topics.includes('voice')) return responses.voice;
  
  // Default
  return responses.default(question);
}

// Match topics from question
export function matchTopics(question: string): string[] {
  const q = question.toLowerCase();
  const matched: string[] = [];
  
  for (const [topic, keywords] of Object.entries(gramMitraKnowledge.keywords)) {
    for (const keyword of keywords) {
      if (q.includes(keyword.toLowerCase())) {
        matched.push(topic);
        break;
      }
    }
  }
  
  return [...new Set(matched)];
}

// Match patterns from question
export function matchPatterns(question: string): string[] {
  const q = question.toLowerCase();
  const matched: string[] = [];
  
  for (const [pattern, keywords] of Object.entries(gramMitraKnowledge.patterns)) {
    for (const keyword of keywords) {
      if (q.includes(keyword.toLowerCase())) {
        matched.push(pattern);
        break;
      }
    }
  }
  
  return [...new Set(matched)];
}