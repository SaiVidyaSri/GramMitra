import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

type Language = 'en' | 'te';

interface LanguageContextType {
  language: Language;
  toggleLanguage: () => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

const translations = {
  en: {
    // Navbar
    home: 'Home',
    dashboard: 'Dashboard',
    schemes: 'Schemes',
    grievances: 'Grievances',
    contactUs: 'Contact Us',
    signIn: 'Sign In',
    logout: 'Logout',
    welcome: 'Welcome',
    
    // Home Page
    heroTitle: 'Empowering Rural India Through Digital Governance',
    heroDescription: 'GramMitra connects villages with government services, schemes, and development programs. Building stronger communities through technology and transparency.',
    getStarted: 'Get Started',
    learnMore: 'Learn More',
    keyFeatures: 'Key Features',
    keyFeaturesDesc: 'Comprehensive tools designed to streamline rural governance and improve community welfare',
    
    // Features
    villageManagement: 'Village Management',
    villageManagementDesc: 'Comprehensive dashboard for monitoring village activities and demographics',
    governmentSchemes: 'Government Schemes',
    governmentSchemesDesc: 'Easy access to all welfare programs and benefits for rural communities',
    grievancePortal: 'Grievance Portal',
    grievancePortalDesc: 'Quick resolution system for community issues and complaints',
    progressTracking: 'Progress Tracking',
    progressTrackingDesc: 'Real-time analytics and reports on development initiatives',
    
    // CTA
    ctaTitle: 'Ready to Transform Your Village?',
    ctaDescription: 'Join thousands of villages already using GramMitra for better governance and development',
    exploreDashboard: 'Explore Dashboard',
    
    // Schemes Page
    schemesTitle: 'Government Schemes',
    schemesDescription: 'Explore various welfare programs available for rural development',
    benefit: 'Benefit',
    listen: 'Listen',
    stop: 'Stop',
    learnMoreBtn: 'Learn More',
    active: 'Active',
    
    // Scheme Categories
    agriculture: 'Agriculture',
    housing: 'Housing',
    financial: 'Financial',
    education: 'Education',
    
    // Scheme Details
    pmKisan: 'PM-KISAN',
    pmKisanDesc: 'Direct income support to farmers with landholding',
    pmKisanBenefit: '₹6,000 per year',
    pmKisanFullDesc: 'PM-KISAN is a Central Sector Scheme that provides income support to all landholding farmers\' families in the country. The scheme aims to supplement the financial needs of farmers for procuring various inputs related to agriculture and allied activities.',
    pmKisanEligibility: 'All landholding farmers\' families having cultivable land are eligible. Institutional land holders, income tax payers, and government employees are excluded.',
    pmKisanHowToApply: 'Visit your nearest Common Service Center (CSC) or the official PM-KISAN website. Submit your Aadhaar card, bank account details, and land records. The amount will be directly transferred to your bank account in three equal installments of ₹2,000 each.',
    pmKisanDocuments: 'Aadhaar Card, Bank Account Passbook, Land Ownership Records (Khata/Khatauni)',
    
    pmAwas: 'Pradhan Mantri Awas Yojana',
    pmAwasDesc: 'Housing for all by providing financial assistance',
    pmAwasBenefit: '₹1.2 - 2.5 Lakh',
    pmAwasFullDesc: 'Pradhan Mantri Awas Yojana (PMAY) aims to provide affordable housing to all urban and rural poor. The scheme provides financial assistance for construction of pucca houses with basic amenities.',
    pmAwasEligibility: 'Economically Weaker Section (EWS) and Low Income Group (LIG) families. The beneficiary should not own a pucca house in their name anywhere in India. Annual household income should be below ₹3 lakh for EWS and below ₹6 lakh for LIG.',
    pmAwasHowToApply: 'Apply online through the PMAY portal or visit your local municipality office. Fill the application form with personal details, income proof, and property details. Submit required documents and await verification by authorities.',
    pmAwasDocuments: 'Aadhaar Card, Income Certificate, Property Documents, Bank Account Details, Caste Certificate (if applicable)',
    
    janDhan: 'Jan Dhan Yojana',
    janDhanDesc: 'Access to financial services and bank accounts',
    janDhanBenefit: 'Zero balance account',
    janDhanFullDesc: 'Pradhan Mantri Jan Dhan Yojana (PMJDY) is a financial inclusion program that ensures access to financial services like banking, savings, deposits, remittance, credit, insurance, and pension in an affordable manner.',
    janDhanEligibility: 'Any Indian citizen aged 10 years or above can open a Jan Dhan account. No minimum balance is required. Only one account per person is allowed.',
    janDhanHowToApply: 'Visit any bank branch with your Aadhaar card and proof of address. Fill the account opening form. No minimum deposit is required. You will receive a RuPay debit card and access to insurance benefits.',
    janDhanDocuments: 'Aadhaar Card (mandatory), Proof of Address (Aadhaar can be used), Passport-size photograph',
    
    betiPadhao: 'Beti Bachao Beti Padhao',
    betiPadhaoDesc: 'Support for girl child education and welfare',
    betiPadhaoBenefit: 'Various benefits',
    betiPadhaoFullDesc: 'Beti Bachao Beti Padhao is a social campaign aimed at generating awareness and improving the efficiency of welfare services for girls. It addresses declining Child Sex Ratio (CSR) and related issues of women empowerment.',
    betiPadhaoEligibility: 'The account must be opened in the name of a girl child from birth until she is 10 years old. Parents or legal guardians can open the account with a minimum deposit of ₹250.',
    betiPadhaoHowToApply: 'Open a Sukanya Samriddhi Account at any authorized bank or post office. Submit the birth certificate of the girl child along with parent\'s identity and address proof. Deposits can be made until the girl turns 14 years old.',
    betiPadhaoDocuments: 'Birth Certificate of Girl Child, Parent\'s Identity Proof (Aadhaar/PAN), Address Proof, Photographs',
    
    // Scheme Details Dialog
    schemeDetails: 'Scheme Details',
    aboutScheme: 'About the Scheme',
    eligibilityCriteria: 'Eligibility Criteria',
    howToApply: 'How to Apply',
    requiredDocuments: 'Required Documents',
    closeDialog: 'Close',
    listenToDetails: 'Listen to Details',
    stopListening: 'Stop',
    voiceSetupHelp: 'Voice Setup Help',
    teluguVoiceNotInstalled: 'Telugu voice is not available on your system',
    installTeluguVoice: 'Telugu Text-to-Speech is not supported on Windows Single Language edition.',
    voiceAlternative1: 'Option 1: Use English voice',
    voiceAlternative1Desc: 'Switch to English language to hear schemes in English - works perfectly!',
    voiceAlternative2: 'Option 2: Upgrade Windows Edition',
    voiceAlternative2Desc: 'Windows Home (regular) or Pro editions support Telugu TTS. Single Language edition has restrictions.',
    voiceAlternative3: 'Option 3: Read Telugu text',
    voiceAlternative3Desc: 'All scheme information is displayed clearly on screen in Telugu',
    voiceNote: 'Note: Windows Single Language edition does not support regional language speech. Consider using English voice or upgrading to Windows Home/Pro.',
    useEnglishVoice: 'Use English Voice Instead',
    
    // AI Chat
    aiChatTitle: 'GramMitra AI',
    aiChatSubtitle: 'Village Assistant',
    aiChatAlwaysHelp: 'Always here to help',
    chatPlaceholder: 'Type your message... (Telugu or English)',
    chatPlaceholderBilingual: 'Ask me anything...',
    sendMessage: 'Send',
    listening: 'Listening...',
    thinking: 'Thinking...',
    stopListeningBtn: 'Stop',
    listenBtn: 'Listen',
    clearBtn: 'Clear',
    editVoiceMessage: 'Edit your voice message:',
    recordingComplete: 'Recording complete! You can edit the text before sending.',
    voiceRecognitionError: 'Speech recognition error. Please try again.',
    microphoneError: 'Could not access microphone',
    ttsError: 'Text-to-speech error',
    notSupported: 'Not Supported',
    speechRecognitionNotSupported: 'Speech recognition is not supported in this browser',
    chatWelcome: 'Hello! I am GramMitra AI Assistant. I can help with health, education, government schemes, agriculture, and more. You can type or use voice input. What would you like to know?',
    chatBilingualNote: '🎤 Speak in Telugu or English - I\'ll respond in the same language!',
    chatHelpText: 'Ask about health, education, schemes, weather, and more!',
    
    // Auth Pages
    loginTitle: 'Welcome Back',
    loginDescription: 'Enter your credentials to access your account',
    signupTitle: 'Create Account',
    signupDescription: 'Join GramMitra to access government schemes and services',
    email: 'Email',
    password: 'Password',
    confirmPassword: 'Confirm Password',
    fullName: 'Full Name',
    village: 'Village',
    loginButton: 'Login',
    signupButton: 'Sign Up',
    loggingIn: 'Logging in...',
    creatingAccount: 'Creating account...',
    dontHaveAccount: "Don't have an account?",
    alreadyHaveAccount: 'Already have an account?',
    signupLink: 'Sign up',
    loginLink: 'Login',
    
    // Messages
    loginSuccess: 'Login successful!',
    signupSuccess: 'Account created successfully! Please login.',
    logoutSuccess: 'Logged out successfully',
    passwordMismatch: 'Passwords do not match',
    loginRequired: 'Please login to access this page',
    
    // Dashboard Page
    dashboardTitle: 'Village Dashboard',
    dashboardDescription: 'Overview of your village activities and statistics',
    totalPopulation: 'Total Population',
    activeSchemes: 'Active Schemes',
    pendingGrievances: 'Pending Grievances',
    completedProjects: 'Completed Projects',
    recentActivities: 'Recent Activities',
    schemeEnrollment: 'Scheme Enrollment',
    grievanceStatus: 'Grievance Status',
    viewAllSchemes: 'View All Schemes',
    viewAllGrievances: 'View All Grievances',
    totalVillages: 'Total Villages',
    activeUsers: 'Active Users',
    schemesActive: 'Schemes Active',
    grievancesResolved: 'Grievances Resolved',
    fromLastMonth: 'from last month',
    latestUpdates: 'Latest updates from villages across the region',
    
    // Grievances Page
    grievancePortalTitle: 'Grievance Portal',
    grievancePortalSubtitle: 'Submit and track your complaints and feedback',
    submitNewGrievance: 'Submit New Grievance',
    submitGrievanceDesc: 'Fill in the details to register your complaint',
    trackYourGrievances: 'Track Your Grievances',
    trackGrievancesDesc: 'View status of your submitted complaints',
    enterYourName: 'Enter your name',
    enterVillageName: 'Enter village name',
    streetAddress: 'Street Address',
    enterStreetAddress: 'Enter street address',
    addressLine: 'Address Line 2',
    enterAddressLine: 'Enter address line (optional)',
    pincode: 'Pincode',
    enterPincode: 'Enter pincode',
    selectCategory: 'Select category',
    infrastructure: 'Infrastructure',
    waterSupply: 'Water Supply',
    describeGrievance: 'Describe your grievance in detail',
    voiceRecording: 'Voice Recording (Optional)',
    recordInLocalLanguage: 'Record your grievance in your local language for better accessibility',
    audioRecorded: 'Audio recorded',
    submitGrievance: 'Submit Grievance',
    submitting: 'Submitting...',
    loading: 'Loading...',
    noGrievancesYet: 'No grievances submitted yet',
    pending: 'Pending',
    inProgress: 'In Progress',
    resolved: 'Resolved',
    noPendingGrievances: 'No pending grievances',
    noInProgressGrievances: 'No grievances in progress',
    noResolvedGrievances: 'No resolved grievances',
    playAudio: 'Play Audio',
    stopAudio: 'Stop Audio',
    recordingSaved: 'Recording saved',
    audioHasBeenRecorded: 'Your audio has been recorded',
    success: 'Success',
    voiceGrievanceSubmitted: 'Your voice grievance has been submitted',
    grievanceSubmitted: 'Your grievance has been submitted',
    error: 'Error',
    validationError: 'Validation Error',
    fillAllFields: 'Please fill all required fields',
    failedToLoadGrievances: 'Failed to load grievances',
    failedToSubmitGrievance: 'Failed to submit grievance',
    failedToLoadAudio: 'Failed to load audio',
    
    // Contact Us Page
    contactUsTitle: 'Contact Us',
    contactUsSubtitle: 'Get in touch with us for any queries or support',
    getInTouch: 'Get In Touch',
    getInTouchDesc: 'We\'re here to help and answer any question you might have',
    sendMessage: 'Send Message',
    sending: 'Sending...',
    yourName: 'Your Name',
    yourEmail: 'Your Email',
    phoneNumber: 'Phone Number',
    subject: 'Subject',
    message: 'Message',
    enterSubject: 'Enter subject',
    enterMessage: 'Enter your message',
    enterPhone: 'Enter phone number',
    messageSent: 'Message sent successfully!',
    failedToSendMessage: 'Failed to send message',
    officeAddress: 'Office Address',
    emailAddress: 'Email Address',
    phoneContact: 'Phone',
    workingHours: 'Working Hours',
    mondayToFriday: 'Monday - Friday: 9:00 AM - 6:00 PM',
    saturday: 'Saturday: 9:00 AM - 2:00 PM',
    sundayClosed: 'Sunday: Closed',
  },
  te: {
    // Navbar
    home: 'హోమ్',
    dashboard: 'డాష్‌బోర్డ్',
    schemes: 'పథకాలు',
    grievances: 'ఫిర్యాదులు',
    contactUs: 'సంప్రదించండి',
    signIn: 'సైన్ ఇన్',
    logout: 'లాగౌట్',
    welcome: 'స్వాగతం',
    
    // Home Page
    heroTitle: 'డిజిటల్ పాలనా ద్వారా గ్రామీణ భారతదేశాన్ని శక్తివంతం చేయడం',
    heroDescription: 'గ్రామ్‌మిత్ర గ్రామాలను ప్రభుత్వ సేవలు, పథకాలు మరియు అభివృద్ధి కార్యక్రమాలతో కలుపుతుంది. సాంకేతికత మరియు పారదర్శకత ద్వారా బలమైన సమాజాలను నిర్మిస్తుంది.',
    getStarted: 'ప్రారంభించండి',
    learnMore: 'మరింత తెలుసుకోండి',
    keyFeatures: 'ముఖ్య లక్షణాలు',
    keyFeaturesDesc: 'గ్రామీణ పాలనను సులభతరం చేయడానికి మరియు సమాజ సంక్షేమాన్ని మెరుగుపరచడానికి రూపొందించిన సమగ్ర సాధనాలు',
    
    // Features
    villageManagement: 'గ్రామ నిర్వహణ',
    villageManagementDesc: 'గ్రామ కార్యకలాపాలు మరియు జనాభాను పర్యవేక్షించడానికి సమగ్ర డాష్‌బోర్డ్',
    governmentSchemes: 'ప్రభుత్వ పథకాలు',
    governmentSchemesDesc: 'గ్రామీణ సమాజాల కోసం అన్ని సంక్షేమ కార్యక్రమాలు మరియు ప్రయోజనాలకు సులభ ప్రవేశం',
    grievancePortal: 'ఫిర్యాదు పోర్టల్',
    grievancePortalDesc: 'సమాజ సమస్యలు మరియు ఫిర్యాదులకు శీఘ్ర పరిష్కార వ్యవస్థ',
    progressTracking: 'పురోగతి ట్రాకింగ్',
    progressTrackingDesc: 'అభివృద్ధి కార్యక్రమాలపై నిజ సమయ విశ్లేషణలు మరియు నివేదికలు',
    
    // CTA
    ctaTitle: 'మీ గ్రామాన్ని మార్చడానికి సిద్ధంగా ఉన్నారా?',
    ctaDescription: 'మెరుగైన పాలన మరియు అభివృద్ధి కోసం ఇప్పటికే గ్రామ్‌మిత్రను ఉపయోగిస్తున్న వేల గ్రామాలలో చేరండి',
    exploreDashboard: 'డాష్‌బోర్డ్‌ను అన్వేషించండి',
    
    // Schemes Page
    schemesTitle: 'ప్రభుత్వ పథకాలు',
    schemesDescription: 'గ్రామీణ అభివృద్ధికి అందుబాటులో ఉన్న వివిధ సంక్షేమ కార్యక్రమాలను అన్వేషించండి',
    benefit: 'ప్రయోజనం',
    listen: 'వినండి',
    stop: 'ఆపండి',
    learnMoreBtn: 'మరింత తెలుసుకోండి',
    active: 'సక్రియం',
    
    // Scheme Categories
    agriculture: 'వ్యవసాయం',
    housing: 'గృహనిర్మాణం',
    financial: 'ఆర్థిక',
    education: 'విద్య',
    
    // Scheme Details
    pmKisan: 'పిఎం-కిసాన్',
    pmKisanDesc: 'భూమి కలిగి ఉన్న రైతులకు ప్రత్యక్ష ఆదాయ మద్దతు',
    pmKisanBenefit: 'సంవత్సరానికి ₹6,000',
    pmKisanFullDesc: 'పిఎం-కిసాన్ దేశంలోని అన్ని భూ యజమాని రైతు కుటుంబాలకు ఆదాయ మద్దతును అందించే కేంద్ర రంగ పథకం. ఈ పథకం వ్యవసాయం మరియు అనుబంధ కార్యకలాపాలకు సంబంధించిన వివిధ ఇన్‌పుట్‌లను సేకరించడానికి రైతుల ఆర్థిక అవసరాలను పూర్తి చేయడం లక్ష్యంగా పెట్టుకుంది.',
    pmKisanEligibility: 'సాగు భూమి కలిగి ఉన్న అన్ని రైతు కుటుంబాలు అర్హులు. సంస్థాగత భూ యజమానులు, ఆదాయపు పన్ను చెల్లింపుదారులు మరియు ప్రభుత్వ ఉద్యోగులు మినహాయించబడ్డారు.',
    pmKisanHowToApply: 'మీకు సమీపంలోని కామన్ సర్వీస్ సెంటర్ (సిఎస్‌సి) లేదా అధికారిక పిఎం-కిసాన్ వెబ్‌సైట్‌ను సందర్శించండి. మీ ఆధార్ కార్డ్, బ్యాంక్ ఖాతా వివరాలు మరియు భూ రికార్డులను సమర్పించండి. మొత్తం మీ బ్యాంక్ ఖాతాకు నేరుగా ₹2,000 చొప్పున మూడు సమాన వాయిదాలలో బదిలీ చేయబడుతుంది.',
    pmKisanDocuments: 'ఆధార్ కార్డ్, బ్యాంక్ ఖాతా పాస్‌బుక్, భూ యాజమాన్య రికార్డులు (ఖాతా/ఖతౌని)',
    
    pmAwas: 'ప్రధానమంత్రి ఆవాస్ యోజన',
    pmAwasDesc: 'ఆర్థిక సహాయం అందించడం ద్వారా అందరికీ గృహాలు',
    pmAwasBenefit: '₹1.2 - 2.5 లక్షలు',
    pmAwasFullDesc: 'ప్రధానమంత్రి ఆవాస్ యోజన (పిఎంఏవై) పట్టణ మరియు గ్రామీణ పేదలందరికీ సరసమైన గృహాలను అందించడం లక్ష్యంగా పెట్టుకుంది. ఈ పథకం ప్రాథమిక సౌకర్యాలతో పక్కా ఇళ్ల నిర్మాణానికి ఆర్థిక సహాయం అందిస్తుంది.',
    pmAwasEligibility: 'ఆర్థికంగా బలహీన వర్గం (ఇడబ్ల్యూఎస్) మరియు తక్కువ ఆదాయ వర్గం (ఎల్‌ఐజి) కుటుంబాలు. లబ్ధిదారు భారతదేశంలో ఎక్కడైనా తమ పేరుతో పక్కా ఇల్లు కలిగి ఉండకూడదు. ఇడబ్ల్యూఎస్ కోసం వార్షిక కుటుంబ ఆదాయం ₹3 లక్షల కంటే తక్కువ మరియు ఎల్‌ఐజి కోసం ₹6 లక్షల కంటే తక్కువ ఉండాలి.',
    pmAwasHowToApply: 'పిఎంఏవై పోర్టల్ ద్వారా ఆన్‌లైన్‌లో దరఖాస్తు చేసుకోండి లేదా మీ స్థానిక మునిసిపాలిటీ కార్యాలయాన్ని సందర్శించండి. వ్యక్తిగత వివరాలు, ఆదాయ రుజువు మరియు ఆస్తి వివరాలతో దరఖాస్తు ఫారమ్‌ను పూరించండి. అవసరమైన పత్రాలను సమర్పించండి మరియు అధికారుల ద్వారా ధృవీకరణ కోసం వేచి ఉండండి.',
    pmAwasDocuments: 'ఆధార్ కార్డ్, ఆదాయ ధృవపత్రం, ఆస్తి పత్రాలు, బ్యాంక్ ఖాతా వివరాలు, కుల ధృవపత్రం (వర్తించినట్లయితే)',
    
    janDhan: 'జన్ ధన్ యోజన',
    janDhanDesc: 'ఆర్థిక సేవలు మరియు బ్యాంక్ ఖాతాల యాక్సెస్',
    janDhanBenefit: 'జీరో బ్యాలెన్స్ ఖాతా',
    janDhanFullDesc: 'ప్రధానమంత్రి జన్ ధన్ యోజన (పిఎంజేడివై) బ్యాంకింగ్, పొదుపు, డిపాజిట్లు, రెమిటెన్స్, క్రెడిట్, బీమా మరియు పెన్షన్ వంటి ఆర్థిక సేవలకు సరసమైన పద్ధతిలో ప్రాప్యతను నిర్ధారించే ఆర్థిక చేరిక కార్యక్రమం.',
    janDhanEligibility: '10 సంవత్సరాలు లేదా అంతకంటే ఎక్కువ వయస్సు ఉన్న ఏదైనా భారతీయ పౌరుడు జన్ ధన్ ఖాతా తెరవవచ్చు. కనీస బ్యాలెన్స్ అవసరం లేదు. ఒక వ్యక్తికి ఒక ఖాతా మాత్రమే అనుమతించబడుతుంది.',
    janDhanHowToApply: 'మీ ఆధార్ కార్డ్ మరియు చిరునామా రుజువుతో ఏదైనా బ్యాంక్ శాఖను సందర్శించండి. ఖాతా తెరవడం ఫారమ్‌ను పూరించండి. కనీస డిపాజిట్ అవసరం లేదు. మీరు రూపే డెబిట్ కార్డ్ మరియు బీమా ప్రయోజనాలకు ప్రాప్యతను పొందుతారు.',
    janDhanDocuments: 'ఆధార్ కార్డ్ (తప్పనిసరి), చిరునామా రుజువు (ఆధార్ ఉపయోగించవచ్చు), పాస్‌పోర్ట్-సైజ్ ఫోటోగ్రాఫ్',
    
    betiPadhao: 'బేటీ బచావో బేటీ పఢావో',
    betiPadhaoDesc: 'బాలికల విద్య మరియు సంక్షేమానికి మద్దతు',
    betiPadhaoBenefit: 'వివిధ ప్రయోజనాలు',
    betiPadhaoFullDesc: 'బేటీ బచావో బేటీ పఢావో అనేది అవగాహన సృష్టించడం మరియు బాలికల కోసం సంక్షేమ సేవల సామర్థ్యాన్ని మెరుగుపరచడం లక్ష్యంగా పెట్టుకున్న సామాజిక ప్రచారం. ఇది క్షీణిస్తున్న బాల లింగ నిష్పత్తి (సిఎస్ఆర్) మరియు మహిళా సాధికారతతో సంబంధిత సమస్యలను పరిష్కరిస్తుంది.',
    betiPadhaoEligibility: 'బాలికకు జన్మించినప్పటి నుండి 10 సంవత్సరాల వయస్సు వరకు ఖాతా తెరవాలి. తల్లిదండ్రులు లేదా చట్టబద్ధ సంరక్షకులు కనీసం ₹250 డిపాజిట్‌తో ఖాతా తెరవవచ్చు.',
    betiPadhaoHowToApply: 'ఏదైనా అధికార బ్యాంక్ లేదా పోస్ట్ ఆఫీస్‌లో సుకన్య సమృద్ధి ఖాతాను తెరవండి. తల్లిదండ్రుల గుర్తింపు మరియు చిరునామా రుజువుతో పాటు బాలిక యొక్క జననం ధృవపత్రాన్ని సమర్పించండి. బాలిక 14 సంవత్సరాల వయస్సు వరకు డిపాజిట్లు చేయవచ్చు.',
    betiPadhaoDocuments: 'బాలికా పుట్టిన ధృవపత్రం, తల్లిదండ్రుల గుర్తింపు రుజువు (ఆధార్/పాన్), చిరునామా రుజువు, ఫోటోగ్రాఫ్‌లు',
    
    // Scheme Details Dialog
    schemeDetails: 'పథకం వివరాలు',
    aboutScheme: 'పథకం గురించి',
    eligibilityCriteria: 'అర్హత ప్రమాణాలు',
    howToApply: 'ఎలా దరఖాస్తు చేయాలి',
    requiredDocuments: 'అవసరమైన పత్రాలు',
    closeDialog: 'మూసివేయండి',
    listenToDetails: 'వివరాలు వినండి',
    stopListening: 'ఆపండి',
    voiceSetupHelp: 'వాయిస్ సెటప్ సహాయం',
    teluguVoiceNotInstalled: 'మీ సిస్టమ్‌లో తెలుగు వాయిస్ అందుబాటులో లేదు',
    installTeluguVoice: 'Windows Single Language ఎడిషన్‌లో తెలుగు టెక్స్ట్-టు-స్పీచ్ మద్దతు లేదు.',
    voiceAlternative1: 'ఎంపిక 1: ఇంగ్లీష్ వాయిస్ ఉపయోగించండి',
    voiceAlternative1Desc: 'పథకాలను ఇంగ్లీష్‌లో వినడానికి ఇంగ్లీష్ భాషకు మారండి - బాగా పనిచేస్తుంది!',
    voiceAlternative2: 'ఎంపిక 2: Windows ఎడిషన్ అప్‌గ్రేడ్ చేయండి',
    voiceAlternative2Desc: 'Windows Home (సాధారణ) లేదా Pro ఎడిషన్లు తెలుగు TTS మద్దతు ఇస్తాయి. Single Language ఎడిషన్‌కు పరిమితులు ఉన్నాయి.',
    voiceAlternative3: 'ఎంపిక 3: తెలుగు టెక్స్ట్ చదవండి',
    voiceAlternative3Desc: 'అన్ని పథకం సమాచారం తెలుగులో స్పష్టంగా స్క్రీన్‌పై ప్రదర్శించబడుతుంది',
    voiceNote: 'గమనిక: Windows Single Language ఎడిషన్ ప్రాంతీయ భాషా స్పీచ్‌కు మద్దతు ఇవ్వదు. ఇంగ్లీష్ వాయిస్ ఉపయోగించండి లేదా Windows Home/Pro కి అప్‌గ్రేడ్ చేయండి.',
    useEnglishVoice: 'బదులుగా ఇంగ్లీష్ వాయిస్ ఉపయోగించండి',
    
    // AI Chat
    aiChatTitle: 'గ్రామ్‌మిత్ర AI',
    aiChatSubtitle: 'గ్రామ సహాయకుడు',
    aiChatAlwaysHelp: 'ఎల్లప్పుడూ సహాయం',
    chatPlaceholder: 'మీ సందేశం టైప్ చేయండి... (తెలుగు లేదా ఇంగ్లీష్)',
    chatPlaceholderBilingual: 'ఏదైనా అడగండి...',
    sendMessage: 'పంపండి',
    listening: 'వింటున్నాను...',
    thinking: 'ఆలోచిస్తోంది...',
    stopListeningBtn: 'ఆపండి',
    listenBtn: 'వినండి',
    clearBtn: 'తొలగించు',
    editVoiceMessage: 'మీ వాయిస్ సందేశాన్ని సవరించండి:',
    recordingComplete: 'రికార్డింగ్ పూర్తయింది! పంపే ముందు టెక్స్ట్ సవరించవచ్చు.',
    voiceRecognitionError: 'స్పీచ్ రికగ్నిషన్ లోపం. దయచేసి మళ్లీ ప్రయత్నించండి.',
    microphoneError: 'మైక్రోఫోన్ యాక్సెస్ చేయలేకపోయింది',
    ttsError: 'టెక్స్ట్-టు-స్పీచ్ లోపం',
    notSupported: 'మద్దతు లేదు',
    speechRecognitionNotSupported: 'ఈ బ్రౌజర్‌లో స్పీచ్ రికగ్నిషన్ మద్దతు లేదు',
    chatWelcome: 'నమస్కారం! నేను గ్రామ్‌మిత్ర AI సహాయకుడిని. నేను ఆరోగ్యం, విద్య, ప్రభుత్వ పథకాలు, వ్యవసాయం మరియు మరిన్నింటి గురించి సహాయం చేయగలను. మీరు టైప్ చేయవచ్చు లేదా వాయిస్ ఇన్‌పుట్ ఉపయోగించవచ్చు. మీకు ఏమి తెలుసుకోవాలి?',
    chatBilingualNote: '🎤 తెలుగు లేదా ఇంగ్లీష్‌లో మాట్లాడండి - అదే భాషలో సమాధానం ఇస్తాను!',
    chatHelpText: 'ఆరోగ్యం, విద్య, పథకాలు, వాతావరణం మరియు మరిన్నింటి గురించి అడగండి!',
    
    // Auth Pages
    loginTitle: 'తిరిగి స్వాగతం',
    loginDescription: 'మీ ఖాతాను యాక్సెస్ చేయడానికి మీ క్రెడెన్షియల్స్ నమోదు చేయండి',
    signupTitle: 'ఖాతా సృష్టించండి',
    signupDescription: 'ప్రభుత్వ పథకాలు మరియు సేవలను యాక్సెస్ చేయడానికి గ్రామ్‌మిత్రలో చేరండి',
    email: 'ఇమెయిల్',
    password: 'పాస్‌వర్డ్',
    confirmPassword: 'పాస్‌వర్డ్ నిర్ధారించండి',
    fullName: 'పూర్తి పేరు',
    village: 'గ్రామం',
    loginButton: 'లాగిన్',
    signupButton: 'సైన్ అప్',
    loggingIn: 'లాగిన్ అవుతోంది...',
    creatingAccount: 'ఖాతా సృష్టించబడుతోంది...',
    dontHaveAccount: 'ఖాతా లేదా?',
    alreadyHaveAccount: 'ఇప్పటికే ఖాతా ఉందా?',
    signupLink: 'సైన్ అప్',
    loginLink: 'లాగిన్',
    
    // Messages
    loginSuccess: 'లాగిన్ విజయవంతమైంది!',
    signupSuccess: 'ఖాతా విజయవంతంగా సృష్టించబడింది! దయచేసి లాగిన్ అవ్వండి.',
    logoutSuccess: 'విజయవంతంగా లాగౌట్ అయ్యారు',
    passwordMismatch: 'పాస్‌వర్డ్‌లు సరిపోలలేదు',
    loginRequired: 'ఈ పేజీని యాక్సెస్ చేయడానికి దయచేసి లాగిన్ అవ్వండి',
    
    // Dashboard Page
    dashboardTitle: 'గ్రామ డాష్‌బోర్డ్',
    dashboardDescription: 'మీ గ్రామ కార్యకలాపాలు మరియు గణాంకాల అవలోకనం',
    totalPopulation: 'మొత్తం జనాభా',
    activeSchemes: 'క్రియాశీల పథకాలు',
    pendingGrievances: 'పెండింగ్ ఫిర్యాదులు',
    completedProjects: 'పూర్తయిన ప్రాజెక్టులు',
    recentActivities: 'ఇటీవలి కార్యకలాపాలు',
    schemeEnrollment: 'పథకం నమోదు',
    grievanceStatus: 'ఫిర్యాదు స్థితి',
    viewAllSchemes: 'అన్ని పథకాలను చూడండి',
    viewAllGrievances: 'అన్ని ఫిర్యాదులను చూడండి',
    totalVillages: 'మొత్తం గ్రామాలు',
    activeUsers: 'క్రియాశీల వినియోగదారులు',
    schemesActive: 'క్రియాశీల పథకాలు',
    grievancesResolved: 'పరిష్కరించబడిన ఫిర్యాదులు',
    fromLastMonth: 'గత నెల నుండి',
    latestUpdates: 'ప్రాంతం అంతటా గ్రామాల నుండి తాజా నవీకరణలు',
    
    // Grievances Page
    grievancePortalTitle: 'ఫిర్యాదు పోర్టల్',
    grievancePortalSubtitle: 'మీ ఫిర్యాదులు మరియు అభిప్రాయాలను సమర్పించండి మరియు ట్రాక్ చేయండి',
    submitNewGrievance: 'కొత్త ఫిర్యాదు సమర్పించండి',
    submitGrievanceDesc: 'మీ ఫిర్యాదును నమోదు చేయడానికి వివరాలను పూరించండి',
    trackYourGrievances: 'మీ ఫిర్యాదులను ట్రాక్ చేయండి',
    trackGrievancesDesc: 'మీరు సమర్పించిన ఫిర్యాదుల స్థితిని చూడండి',
    enterYourName: 'మీ పేరు నమోదు చేయండి',
    enterVillageName: 'గ్రామం పేరు నమోదు చేయండి',
    streetAddress: 'వీధి చిరునామా',
    enterStreetAddress: 'మీ వీధి చిరునామా నమోదు చేయండి',
    addressLine: 'చిరునామా లైన్ 2',
    enterAddressLine: 'అదనపు చిరునామా వివరాలు (ఐచ్ఛికం)',
    pincode: 'పిన్‌కోడ్',
    enterPincode: 'మీ ప్రాంత పిన్‌కోడ్ నమోదు చేయండి',
    selectCategory: 'వర్గాన్ని ఎంచుకోండి',
    infrastructure: 'మౌలిక సదుపాయాలు',
    waterSupply: 'నీటి సరఫరా',
    describeGrievance: 'మీ ఫిర్యాదును వివరంగా వివరించండి',
    voiceRecording: 'వాయిస్ రికార్డింగ్ (ఐచ్ఛికం)',
    recordInLocalLanguage: 'మెరుగైన ప్రాప్యత కోసం మీ స్థానిక భాషలో మీ ఫిర్యాదును రికార్డ్ చేయండి',
    audioRecorded: 'ఆడియో రికార్డ్ చేయబడింది',
    submitGrievance: 'ఫిర్యాదు సమర్పించండి',
    submitting: 'సమర్పిస్తోంది...',
    loading: 'లోడ్ అవుతోంది...',
    noGrievancesYet: 'ఇంకా ఫిర్యాదులు సమర్పించబడలేదు',
    pending: 'పెండింగ్',
    inProgress: 'ప్రగతిలో',
    resolved: 'పరిష్కరించబడింది',
    noPendingGrievances: 'పెండింగ్ ఫిర్యాదులు లేవు',
    noInProgressGrievances: 'ప్రగతిలో ఉన్న ఫిర్యాదులు లేవు',
    noResolvedGrievances: 'పరిష్కరించబడిన ఫిర్యాదులు లేవు',
    playAudio: 'ఆడియో ప్లే చేయండి',
    stopAudio: 'ఆడియో ఆపండి',
    recordingSaved: 'రికార్డింగ్ సేవ్ చేయబడింది',
    audioHasBeenRecorded: 'మీ ఆడియో రికార్డ్ చేయబడింది',
    success: 'విజయం',
    voiceGrievanceSubmitted: 'మీ వాయిస్ ఫిర్యాదు సమర్పించబడింది',
    grievanceSubmitted: 'మీ ఫిర్యాదు సమర్పించబడింది',
    error: 'లోపం',
    validationError: 'ధృవీకరణ లోపం',
    fillAllFields: 'దయచేసి అవసరమైన అన్ని ఫీల్డ్‌లను పూరించండి',
    failedToLoadGrievances: 'ఫిర్యాదులను లోడ్ చేయడం విఫలమైంది',
    failedToSubmitGrievance: 'ఫిర్యాదును సమర్పించడం విఫలమైంది',
    failedToLoadAudio: 'ఆడియో లోడ్ చేయడం విఫలమైంది',
    
    // Contact Us Page
    contactUsTitle: 'మమ్మల్ని సంప్రదించండి',
    contactUsSubtitle: 'ఏదైనా ప్రశ్నలు లేదా మద్దతు కోసం మమ్మల్ని సంప్రదించండి',
    getInTouch: 'మాతో సంప్రదించండి',
    getInTouchDesc: 'మేము సహాయం చేయడానికి మరియు మీకు ఉన్న ఏదైనా ప్రశ్నకు సమాధానం ఇవ్వడానికి ఇక్కడ ఉన్నాము',
    sendMessage: 'సందేశం పంపండి',
    sending: 'పంపుతోంది...',
    yourName: 'మీ పేరు',
    yourEmail: 'మీ ఇమెయిల్',
    phoneNumber: 'ఫోన్ నంబర్',
    subject: 'విషయం',
    message: 'సందేశం',
    enterSubject: 'విషయం నమోదు చేయండి',
    enterMessage: 'మీ సందేశం నమోదు చేయండి',
    enterPhone: 'ఫోన్ నంబర్ నమోదు చేయండి',
    messageSent: 'సందేశం విజయవంతంగా పంపబడింది!',
    failedToSendMessage: 'సందేశం పంపడం విఫలమైంది',
    officeAddress: 'కార్యాలయ చిరునామా',
    emailAddress: 'ఇమెయిల్ చిరునామా',
    phoneContact: 'ఫోన్',
    workingHours: 'పని గంటలు',
    mondayToFriday: 'సోమవారం - శుక్రవారం: 9:00 AM - 6:00 PM',
    saturday: 'శనివారం: 9:00 AM - 2:00 PM',
    sundayClosed: 'ఆదివారం: మూసివుంది',
  },
};

export const LanguageProvider = ({ children }: { children: ReactNode }) => {
  const [language, setLanguage] = useState<Language>('en');

  useEffect(() => {
    const savedLanguage = localStorage.getItem('language') as Language;
    if (savedLanguage) {
      setLanguage(savedLanguage);
    }
  }, []);

  const toggleLanguage = () => {
    const newLanguage = language === 'en' ? 'te' : 'en';
    setLanguage(newLanguage);
    localStorage.setItem('language', newLanguage);
  };

  const t = (key: string): string => {
    return translations[language][key as keyof typeof translations['en']] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, toggleLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
