import mongoose from 'mongoose';
import dotenv from 'dotenv';
import dns from 'dns';
import Scheme from './src/models/Scheme.js';

dotenv.config();

// Set Google DNS servers
dns.setServers(['8.8.8.8', '8.8.4.4']);

const connectDB = async () => {
  try {
    const uri = process.env.MONGODB_URI || process.env.MONGO_URI || 'mongodb://localhost:27017/grammithra';
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 10000,
      family: 4, // Force IPv4
    });
    console.log('✅ MongoDB Connected');
  } catch (error) {
    console.error('❌ MongoDB connection error:', error);
    process.exit(1);
  }
};

const defaultSchemes = [
  {
    name: 'PM Kisan Samman Nidhi',
    nameInTelugu: 'PM కిసాన్ సమ్మాన్ నిధి',
    category: 'agriculture',
    description: 'Direct income support of ₹6000 per year to all farmer families across India in three equal installments.',
    descriptionInTelugu: 'భారతదేశంలోని అన్ని రైతు కుటుంబాలకు సంవత్సరానికి ₹6000 ప్రత్యక్ష ఆదాయ మద్దతు మూడు సమాన విడతలలో.',
    benefit: '₹6000 per year in 3 installments',
    benefitInTelugu: 'సంవత్సరానికి ₹6000 3 విడతలలో',
    eligibility: 'All farmer families who own cultivable land',
    eligibilityInTelugu: 'సాగు భూమి ఉన్న అన్ని రైతు కుటుంబాలు',
    howToApply: 'Visit Common Service Centre or apply online through PM-Kisan portal',
    howToApplyInTelugu: 'కామన్ సర్వీస్ సెంటర్‌ను సందర్శించండి లేదా PM-Kisan పోర్టల్ ద్వారా ఆన్‌లైన్‌లో దరఖాస్తు చేయండి',
    documents: 'Aadhaar card, Land ownership documents, Bank account details',
    documentsInTelugu: 'ఆధార్ కార్డ్, భూ యాజమాన్య పత్రాలు, బ్యాంక్ ఖాతా వివరాలు',
    isActive: true,
  },
  {
    name: 'Ayushman Bharat - PMJAY',
    nameInTelugu: 'ఆయుష్మాన్ భారత్ - PMJAY',
    category: 'health',
    description: 'Free health insurance coverage of up to ₹5 lakhs per family per year for secondary and tertiary care hospitalization.',
    descriptionInTelugu: 'ద్వితీయ మరియు తృతీయ స్థాయి ఆసుపత్రిలో చేరడం కోసం కుటుంబానికి సంవత్సరానికి ₹5 లక్షల వరకు ఉచిత ఆరోగ్య బీమా కవరేజీ.',
    benefit: 'Up to ₹5 lakhs health insurance per family per year',
    benefitInTelugu: 'కుటుంబానికి సంవత్సరానికి ₹5 లక్షల వరకు ఆరోగ్య బీమా',
    eligibility: 'Families from socio-economic caste census',
    eligibilityInTelugu: 'సామాజిక-ఆర్థిక కుల జనాభా లెక్కల నుండి కుటుంబాలు',
    howToApply: 'Visit nearest Ayushman Mitra or empanelled hospital',
    howToApplyInTelugu: 'సమీప ఆయుష్మాన్ మిత్ర లేదా ఎంపనల్డ్ ఆసుపత్రిని సందర్శించండి',
    documents: 'Aadhaar card, Ration card, SECC data verification',
    documentsInTelugu: 'ఆధార్ కార్డ్, రేషన్ కార్డ్, SECC డేటా విరిఫికేషన్',
    isActive: true,
  },
  {
    name: 'Pradhan Mantri Awas Yojana - Gramin',
    nameInTelugu: 'ప్రధాన మంత్రి ఆవాస్ యోజన - గ్రామీణ్',
    category: 'housing',
    description: 'Financial assistance for construction of pucca house with basic amenities to homeless and households living in kutcha houses.',
    descriptionInTelugu: 'నిరాశ్రయులు మరియు కచ్చా ఇళ్లలో నివసించే కుటుంబాలకు ప్రాథమిక సౌకర్యాలతో పక్కా ఇల్లు నిర్మాణానికి ఆర్థిక సహాయం.',
    benefit: '₹1.20 lakhs for plain areas, ₹1.30 lakhs for hilly areas',
    benefitInTelugu: 'మైదాన ప్రాంతాలకు ₹1.20 లక్షలు, కొండ ప్రాంతాలకు ₹1.30 లక్షలు',
    eligibility: 'Homeless or living in kutcha/dilapidated house',
    eligibilityInTelugu: 'నిరాశ్రయులు లేదా కచ్చా/శిథిలమైన ఇంటిలో నివసించేవారు',
    howToApply: 'Apply through Gram Panchayat or Block office',
    howToApplyInTelugu: 'గ్రామ పంచాయితీ లేదా బ్లాక్ కార్యాలయం ద్వారా దరఖాస్తు చేయండి',
    documents: 'Aadhaar, Income certificate, Caste certificate (if applicable)',
    documentsInTelugu: 'ఆధార్, ఆదాయ ధృవీకరణ పత్రం, కుల ధృవీకరణ పత్రం (వర్తించినట్లయితే)',
    isActive: true,
  },
  {
    name: 'Mahatma Gandhi NREGA',
    nameInTelugu: 'మహాత్మా గాంధీ NREGA',
    category: 'employment',
    description: '100 days of guaranteed wage employment in a financial year to rural households whose adult members volunteer to do unskilled manual work.',
    descriptionInTelugu: 'నైపుణ్యం లేని మాన్యువల్ పని చేయడానికి స్వచ్ఛందంగా ముందుకు వచ్చే వయోజన సభ్యులు ఉన్న గ్రామీణ కుటుంబాలకు ఆర్థిక సంవత్సరంలో 100 రోజుల హామీ వేతన ఉపాధి.',
    benefit: '100 days guaranteed employment with minimum wages',
    benefitInTelugu: 'కనీస వేతనంతో 100 రోజుల హామీ ఉపాధి',
    eligibility: 'Rural household willing to do unskilled manual work',
    eligibilityInTelugu: 'నైపుణ్యం లేని మాన్యువల్ పని చేయడానికి సిద్ధంగా ఉన్న గ్రామీణ కుటుంబం',
    howToApply: 'Apply at Gram Panchayat with photographs and proof of residence',
    howToApplyInTelugu: 'గ్రామ పంచాయితీలో ఫోటోలు మరియు నివాస రుజువుతో దరఖాస్తు చేయండి',
    documents: 'Aadhaar, Voter ID, Bank passbook, Photographs',
    documentsInTelugu: 'ఆధార్, ఓటర్ ID, బ్యాంక్ పాస్‌బుక్, ఫోటోలు',
    isActive: true,
  },
  {
    name: 'Pradhan Mantri Ujjwala Yojana',
    nameInTelugu: 'ప్రధాన మంత్రి ఉజ్జ్వల యోజన',
    category: 'welfare',
    description: 'Free LPG connection to women from BPL families to ensure universal coverage of cooking gas',
    descriptionInTelugu: 'వంట గ్యాస్ యొక్క సార్వత్రిక కవరేజీని నిర్ధారించడానికి BPL కుటుంబాల మహిళలకు ఉచిత LPG కనెక్షన్',
    benefit: 'Free LPG connection worth ₹1600',
    benefitInTelugu: '₹1600 విలువైన ఉచిత LPG కనెక్షన్',
    eligibility: 'Women belonging to BPL families',
    eligibilityInTelugu: 'BPL కుటుంబాలకు చెందిన మహిళలు',
    howToApply: 'Visit nearest LPG distributor with required documents',
    howToApplyInTelugu: 'అవసరమైన పత్రాలతో సమీప LPG పంపిణీదారుని సందర్శించండి',
    documents: 'BPL ration card, Aadhaar card, Bank account details, Photograph',
    documentsInTelugu: 'BPL రేషన్ కార్డ్, ఆధార్ కార్డ్, బ్యాంక్ ఖాతా వివరాలు, ఫోటో',
    isActive: true,
  },
  {
    name: 'Beti Bachao Beti Padhao',
    nameInTelugu: 'బేటీ బచావో బేటీ పఢావో',
    category: 'education',
    description: 'Campaign to address declining Child Sex Ratio and empower girls through education',
    descriptionInTelugu: 'క్షీణిస్తున్న బాల లింగ నిష్పత్తిని పరిష్కరించడానికి మరియు విద్య ద్వారా బాలికలను శక్తివంతం చేయడానికి ప్రచారం',
    benefit: 'Education support and awareness programs',
    benefitInTelugu: 'విద్యా మద్దతు మరియు అవగాహన కార్యక్రమాలు',
    eligibility: 'Girl child from any family',
    eligibilityInTelugu: 'ఏ కుటుంబం నుండి అయినా బాలిక',
    howToApply: 'Contact District Women and Child Development office',
    howToApplyInTelugu: 'జిల్లా మహిళా మరియు బాలల అభివృద్ధి కార్యాలయాన్ని సంప్రదించండి',
    documents: 'Birth certificate, Aadhaar card',
    documentsInTelugu: 'జనన ధృవీకరణ పత్రం, ఆధార్ కార్డ్',
    isActive: true,
  },
];

const seedSchemes = async () => {
  try {
    await connectDB();

    // Check if schemes already exist
    const count = await Scheme.countDocuments();
    
    if (count > 0) {
      console.log(`ℹ️  ${count} schemes already exist in database`);
      console.log('💡 Skipping seed. Delete existing schemes first if you want to reseed.');
      process.exit(0);
    }

    // Insert default schemes
    const inserted = await Scheme.insertMany(defaultSchemes);

    console.log('✅ Default schemes seeded successfully!');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log(`📊 Total schemes created: ${inserted.length}`);
    console.log('');
    inserted.forEach((scheme, index) => {
      console.log(`${index + 1}. ${scheme.name} (${scheme.category})`);
    });
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('💡 These schemes are now visible to all users!');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding schemes:', error);
    process.exit(1);
  }
};

seedSchemes();
