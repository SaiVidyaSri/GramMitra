import mongoose from 'mongoose';
import dotenv from 'dotenv';
import dns from 'dns';
import User from './src/models/User.js';
import Officer from './src/models/Officer.js';
import Grievance from './src/models/Grievance.js';
import Scheme from './src/models/Scheme.js';

dotenv.config();

// Set Google DNS servers
dns.setServers(['8.8.8.8', '8.8.4.4']);

// Connect to MongoDB
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI, {
      serverSelectionTimeoutMS: 10000,
      family: 4, // Force IPv4
    });
    console.log('MongoDB Connected');
  } catch (error) {
    console.error('MongoDB connection error:', error);
    process.exit(1);
  }
};

// Sample data
const seedData = async () => {
  try {
    console.log('🌱 Starting database seeding...\n');

    // Create Admin Officer
    let admin = await Officer.findOne({ email: 'admin@gov.in' });
    if (!admin) {
      admin = await Officer.create({
        name: 'System Administrator',
        email: 'admin@gov.in',
        password: 'admin123',
        role: 'admin',
        department: 'Administration',
        employeeId: 'ADM001',
        phone: '+91-9876543210',
        assignedAreas: ['All'],
        isActive: true,
      });
      console.log('✅ Admin officer created');
    } else {
      console.log('ℹ️  Admin officer already exists');
    }

    // Create Sample Officers
    const officers = [
      {
        name: 'Rajesh Kumar',
        email: 'rajesh@gov.in',
        password: 'officer123',
        role: 'officer',
        department: 'Infrastructure',
        employeeId: 'INF001',
        phone: '+91-9876543211',
        assignedAreas: ['Peddakakani', 'Pedanandipadu'],
        isActive: true,
      },
      {
        name: 'Lakshmi Devi',
        email: 'lakshmi@gov.in',
        password: 'officer123',
        role: 'supervisor',
        department: 'Water Supply',
        employeeId: 'WTR001',
        phone: '+91-9876543212',
        assignedAreas: ['Tadikonda', 'Mangalagiri'],
        isActive: true,
      },
    ];

    for (const officerData of officers) {
      const existing = await Officer.findOne({ email: officerData.email });
      if (!existing) {
        await Officer.create(officerData);
        console.log(`✅ Officer created: ${officerData.name}`);
      } else {
        console.log(`ℹ️  Officer exists: ${officerData.name}`);
      }
    }

    // Create Sample Citizen Users
    let citizen1 = await User.findOne({ email: 'ramesh@example.com' });
    if (!citizen1) {
      citizen1 = await User.create({
        name: 'Ramesh Reddy',
        email: 'ramesh@example.com',
        password: 'user123',
        village: 'Peddakakani',
        pincode: '522413',
      });
      console.log('✅ Citizen user created: Ramesh Reddy');
    } else {
      console.log('ℹ️  Citizen exists: Ramesh Reddy');
    }

    let citizen2 = await User.findOne({ email: 'sita@example.com' });
    if (!citizen2) {
      citizen2 = await User.create({
        name: 'Sita Devi',
        email: 'sita@example.com',
        password: 'user123',
        village: 'Tadikonda',
        pincode: '522236',
      });
      console.log('✅ Citizen user created: Sita Devi');
    } else {
      console.log('ℹ️  Citizen exists: Sita Devi');
    }

    // Create Sample Schemes
    const schemes = [
      {
        title: 'Pradhan Mantri Kisan Samman Nidhi (PM-KISAN)',
        titleInTelugu: 'ప్రధాన మంత్రి కిసాన్ సమ్మాన్ నిధి',
        description: 'Financial benefit of ₹6,000 per year to all landholding farmers\' families payable in three equal installments of ₹2,000 each every four months.',
        descriptionInTelugu: 'భూమి కలిగిన రైతుల కుటుంబాలకు సంవత్సరానికి ₹6,000 ఆర్థిక సహాయం మూడు సమాన విడతలలో ప్రతి నాలుగు నెలలకు ₹2,000 చొప్పున చెల్లించబడుతుంది.',
        category: 'agriculture',
        eligibilityCriteria: 'All landholding farmers irrespective of size of land holdings.',
        eligibilityCriteriaInTelugu: 'భూమి హోల్డింగ్ పరిమాణంతో సంబంధం లేకుండా అన్ని భూమి హోల్డింగ్ రైతులు అర్హులు.',
        benefits: '₹6,000 per year in three installments of ₹2,000 each',
        benefitsInTelugu: 'సంవత్సరానికి ₹6,000 మూడు విడతలలో ₹2,000 చొప్పున',
        howToApply: 'Visit nearest Common Service Centre (CSC) or apply online through PM-KISAN portal with land records.',
        howToApplyInTelugu: 'సమీప కామన్ సర్వీస్ సెంటర్ (CSC) సందర్శించండి లేదా భూమి రికార్డులతో PM-KISAN పోర్టల్ ద్వారా ఆన్‌లైన్‌లో దరఖాస్తు చేయండి.',
        documentsRequired: ['Aadhaar Card', 'Bank Account Details', 'Land Ownership Documents'],
        targetAudience: ['farmers'],
        governmentLevel: 'central',
        department: 'Agriculture & Farmers Welfare',
        contactDetails: {
          phone: '011-23382401',
          email: 'pmkisan-ict@gov.in',
          address: 'Ministry of Agriculture, Krishi Bhawan, New Delhi',
        },
        status: 'active',
        featured: true,
        addedBy: admin._id,
        addedByName: admin.name,
      },
      {
        title: 'YSR Rythu Bharosa',
        titleInTelugu: 'వైఎస్ఆర్ రైతు భరోసా',
        description: 'Investment support of ₹13,500 per year to farmers in Andhra Pradesh.',
        descriptionInTelugu: 'ఆంధ్రప్రదేశ్‌లోని రైతులకు సంవత్సరానికి ₹13,500 పెట్టుబడి మద్దతు.',
        category: 'agriculture',
        eligibilityCriteria: 'All farmers in Andhra Pradesh who own agricultural land.',
        eligibilityCriteriaInTelugu: 'వ్యయత భూమి కలిగిన ఆంధ్ర ప్రదేశ్ లోని అన్ని రైతులు.',
        benefits: '₹13,500 per year in annual installment',
        benefitsInTelugu: 'సంవత్సరానికి ₹13,500 వార్షిక విడతలో',
        howToApply: 'Register through village secretariat or online portal with land records.',
        howToApplyInTelugu: 'భూమి రికార్డులతో విలేజ్ సెక్రటేరియట్ లేదా ఆన్‌లైన్ పోర్టల్ ద్వారా నమోదు చేయండి.',
        documentsRequired: ['Aadhaar Card', 'Land Records', 'Bank Passbook'],
        targetAudience: ['farmers'],
        governmentLevel: 'state',
        department: 'Agriculture Department, AP',
        contactDetails: {
          phone: '0863-2340151',
          email: 'rythubharosa@ap.gov.in',
          address: 'Agriculture Department, Guntur District',
        },
        status: 'active',
        featured: true,
        addedBy: admin._id,
        addedByName: admin.name,
      },
      {
        title: 'Pradhan Mantri Awas Yojana - Gramin (PMAY-G)',
        titleInTelugu: 'ప్రधాన మంత్రి ఆవాస్ యోజన - గ్రామీణ',
        description: 'Financial assistance to construct pucca houses for rural homeless and those living in kutcha houses.',
        descriptionInTelugu: 'గ్రామీణ నిరాశ్రయులకు మరియు కుచ్చా ఇళ్లలో నివసించే వారికి పక్కా ఇళ్లు నిర్మించడానికి ఆర్థిక సహాయం.',
        category: 'housing',
        eligibilityCriteria: 'Families with no pucca house in the name of any family member. Income should be below poverty line.',
        eligibilityCriteriaInTelugu: 'కుటుంబ సభ్యుల పేరున పక్కా ఇల్లు లేని కుటుంబాలు. ఆదాయం పేదరిక రేఖ క్రింద ఉండాలి.',
        benefits: '₹1,20,000 for plain areas and ₹1,30,000 for hilly/difficult areas',
        benefitsInTelugu: 'మైదాన ప్రాంతాలకు ₹1,20,000 మరియు కొండ/కష్టమైన ప్రాంతాలకు ₹1,30,000',
        howToApply: 'Apply through Gram Panchayat. Beneficiaries are selected through SECC 2011 data.',
        howToApplyInTelugu: 'గ్రామ పంచాయతీ ద్వారా దరఖాస్తు చేయండి. SECC 2011 డేటా ద్వారా లబ్ధిదారులు ఎంపిక చేయబడతారు.',
        documentsRequired: ['Aadhaar Card', 'SECC 2011 Data', 'Bank Account', 'Job Card (MGNREGA)'],
        targetAudience: ['bpl-families', 'general'],
        governmentLevel: 'central',
        department: 'Ministry of Rural Development',
        contactDetails: {
          phone: '1800-11-6446',
          email: 'pmayg.helpdesk@gov.in',
          address: 'Ministry of Rural Development, New Delhi',
        },
        status: 'active',
        featured: true,
        addedBy: admin._id,
        addedByName: admin.name,
      },
      {
        title: 'Amma Vodi Scheme',
        titleInTelugu: 'అమ్మ ఒడి పథకం',
        description: 'Financial assistance of ₹15,000 per year to mothers who send their children to school.',
        descriptionInTelugu: 'పిల్లలను పాఠశాలకు పంపించే తల్లులకు సంవత్సరానికి ₹15,000 ఆర్థిక సహాయం.',
        category: 'education',
        eligibilityCriteria: 'Mothers with children studying in Classes 1 to 12 in government schools.',
        eligibilityCriteriaInTelugu: 'ప్రభుత్వ పాఠశాలలలో 1 నుండి 12 తరగతుల్లో చదువుతున్న పిల్లలు ఉన్న తల్లులు.',
        benefits: '₹15,000 annual assistance directly credited to mother\'s bank account',
        benefitsInTelugu: 'తల్లి బ్యాంక్ ఖాతాకు నేరుగా జమ చేయబడే ₹15,000 వార్షిక సహాయం',
        howToApply: 'Enroll through village secretariat with school attendance certificate.',
        howToApplyInTelugu: 'పాఠశాల హాజరు సర్టిఫికెట్‌తో విలేజ్ సెక్రటేరియట్ ద్వారా నమోదు చేయండి.',
        documentsRequired: ['Aadhaar Card', 'School Bonafide Certificate', 'Bank Account Details'],
        targetAudience: ['women', 'general'],
        governmentLevel: 'state',
        department: 'Education Department, AP',
        contactDetails: {
          phone: '0863-2225678',
          email: 'ammavodi@ap.gov.in',
          address: 'Education Department, Guntur District',
        },
        status: 'active',
        featured: false,
        addedBy: admin._id,
        addedByName: admin.name,
      },
      {
        title: 'Ayushman Bharat - PMJAY',
        titleInTelugu: 'ఆయుష్మాన్ భారత్ - PMJAY',
        description: 'Health insurance coverage of ₹5 lakh per family per year for secondary and tertiary care hospitalization.',
        descriptionInTelugu: 'ద్వితీయ మరియు తృతీయ సంరక్షణ ఆసుపత్రిలో చేరడం కోసం కుటుంబానికి సంవత్సరానికి ₹5 లక్షల ఆరోగ్య బీమా కవరేజీ.',
        category: 'health',
        eligibilityCriteria: 'Families identified in SECC 2011 database as per deprivation criteria.',
        eligibilityCriteriaInTelugu: 'లేమి ప్రమాణాల ప్రకారం SECC 2011 డేటాబేస్‌లో గుర్తించబడిన కుటుంబాలు.',
        benefits: 'Up to ₹5 lakh health cover per family per year',
        benefitsInTelugu: 'కుటుంబానికి సంవత్సరానికి ₹5 లక్షల వరకు ఆరోగ్య రక్షణ',
        howToApply: 'Visit nearest Ayushman Bharat - Health and Wellness Centre or empanelled hospital with Aadhaar.',
        howToApplyInTelugu: 'ఆధార్‌తో సమీప ఆయుష్మాన్ భారత్ - ఆరోగ్య మరియు సంక్షేమ కేంద్రం లేదా ఎంపానల్డ్ హాస్పిటల్ సందర్శించండి.',
        documentsRequired: ['Aadhaar Card', 'Ration Card', 'SECC Certificate'],
        targetAudience: ['bpl-families', 'general'],
        governmentLevel: 'central',
        department: 'Ministry of Health & Family Welfare',
        contactDetails: {
          phone: '14555',
          email: 'pmjay@nha.gov.in',
          address: 'National Health Authority, New Delhi',
        },
        status: 'active',
        featured: true,
        addedBy: admin._id,
        addedByName: admin.name,
      },
    ];

    for (const schemeData of schemes) {
      const existing = await Scheme.findOne({ title: schemeData.title });
      if (!existing) {
        await Scheme.create(schemeData);
        console.log(`✅ Scheme created: ${schemeData.title}`);
      } else {
        console.log(`ℹ️  Scheme exists: ${schemeData.title}`);
      }
    }

    // Get created officer for assignment
    const officer = await Officer.findOne({ email: 'rajesh@gov.in' });

    // Create Sample Grievances/Complaints
    const grievances = [
      {
        userId: citizen1._id,
        name: 'Ramesh Reddy',
        streetAddress: 'Main Road, Near Temple',
        addressLine: 'House No. 12-34',
        village: 'Peddakakani',
        pincode: '522413',
        category: 'water',
        description: 'No water supply in our area for the past 3 days. The main pipeline seems to be damaged near the village temple. Around 50 families are affected. We need urgent attention to this matter.',
        descriptionInTelugu: 'గత 3 రోజులుగా మా ప్రాంతంలో నీటి సరఫరా లేదు. గ్రామ దేవాలయం దగ్గర ప్రధాన పైప్‌లైన్ పాడైపోయినట్లు కనిపిస్తోంది. దాదాపు 50 కుటుంబాలు ప్రభావితమయ్యాయి.',
        location: {
          type: 'Point',
          coordinates: [80.5211, 16.4434],
        },
        status: 'in-progress',
        priority: 'high',
        photos: [],
        assignedOfficer: officer._id,
        assignedOfficerName: 'Rajesh Kumar',
        officerRemarks: [
          {
            officerId: officer._id,
            officerName: 'Rajesh Kumar',
            message: 'Inspection conducted. Pipeline repair work has been initiated. Expected resolution in 2 days.',
            timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24), // 1 day ago
          },
        ],
      },
      {
        userId: citizen1._id,
        name: 'Ramesh Reddy',
        streetAddress: 'Gandhi Nagar',
        addressLine: 'Near Community Hall',
        village: 'Peddakakani',
        pincode: '522413',
        category: 'infrastructure',
        description: 'The road between Gandhi Nagar and Community Hall is completely damaged with large potholes. It becomes very difficult during rainy season. Many two-wheeler accidents have occurred.',
        descriptionInTelugu: 'గాంధీనగర్ మరియు కమ్యూనిటీ హాల్ మధ్య రోడ్డు పెద్ద గుంతలతో పూర్తిగా పాడైపోయింది. వర్షాకాలంలో చాలా కష్టమవుతుంది.',
        location: {
          type: 'Point',
          coordinates: [80.5198, 16.4421],
        },
        status: 'pending',
        priority: 'medium',
        photos: [],
      },
      {
        userId: citizen2._id,
        name: 'Sita Devi',
        streetAddress: 'Nehru Street',
        addressLine: 'Beside Govt School',
        village: 'Tadikonda',
        pincode: '522236',
        category: 'electricity',
        description: 'Frequent power cuts in our locality for the past week. Power goes off 4-5 times daily. Local transformer seems to have some issue. Children are unable to study properly.',
        descriptionInTelugu: 'గత వారంనుండి మా ప్రాంతంలో తరచుగా విద్యుత్ కోతలు. రోజుకు 4-5 సార్లు విద్యుత్ తగ్గుతుంది. స్థానిక ట్రాన్స్‌ఫార్మర్‌కు ఏదో సమస్య ఉందనిపిస్తుంది.',
        location: {
          type: 'Point',
          coordinates: [80.4398, 16.3289],
        },
        status: 'pending',
        priority: 'high',
        photos: [],
      },
      {
        userId: citizen2._id,
        name: 'Sita Devi',
        streetAddress: 'Market Road',
        village: 'Tadikonda',
        pincode: '522236',
        category: 'sanitation',
        description: 'Garbage not being collected regularly in Market Road area. It has been 10 days since last collection. This is causing health hazards and bad smell in the area.',
        descriptionInTelugu: 'మార్కెట్ రోడ్ ప్రాంతంలో చెత్త క్రమం తప్పకుండా సేకరించడం లేదు. చివరి సేకరణకు 10 రోజులు అయింది. ఇది ఆరోగ్య ప్రమాదాలు మరియు చెడు వాసనను కలిగిస్తోంది.',
        location: {
          type: 'Point',
          coordinates: [80.4412, 16.3301],
        },
        status: 'resolved',
        priority: 'medium',
        photos: [],
        assignedOfficer: officer._id,
        assignedOfficerName: 'Rajesh Kumar',
        officerRemarks: [
          {
            officerId: officer._id,
            officerName: 'Rajesh Kumar',
            message: 'Garbage collection team has been notified. Regular collection schedule has been resumed.',
            timestamp: new Date(Date.now() - 1000 * 60 * 60 * 48), // 2 days ago
          },
        ],
        resolvedAt: new Date(Date.now() - 1000 * 60 * 60 * 24), // 1 day ago
      },
      {
        userId: citizen1._id,
        name: 'Ramesh Reddy',
        streetAddress: 'Temple Street',
        village: 'Peddakakani',
        pincode: '522413',
        category: 'other',
        description: 'Street lights not working in Temple Street for the past month. This is causing safety issues especially for women and elderly people during night time.',
        descriptionInTelugu: 'గత నెలనుండి టెంపుల్ స్ట్రీట్‌లో వీధి దీపాలు పనిచేయడం లేదు. ఇది ప్రత్యేకించి రాత్రి సమయంలో మహిళలు మరియు వృద్ధులకు భద్రతా సమస్యలను కలిగిస్తోంది.',
        location: {
          type: 'Point',
          coordinates: [80.5205, 16.4428],
        },
        status: 'pending',
        priority: 'low',
        photos: [],
      },
    ];

    for (const grievanceData of grievances) {
      const existing = await Grievance.findOne({
        userId: grievanceData.userId,
        description: grievanceData.description,
      });
      if (!existing) {
        await Grievance.create(grievanceData);
        console.log(`✅ Grievance created for ${grievanceData.village}`);
      } else {
        console.log(`ℹ️  Grievance exists for ${grievanceData.village}`);
      }
    }

    console.log('\n✅ Database seeding completed successfully!');
    console.log('\n📋 Login Credentials:');
    console.log('==========================================');
    console.log('👨‍💼 Admin Officer:');
    console.log('   Email: admin@gov.in');
    console.log('   Password: admin123');
    console.log('\n👮 Officers:');
    console.log('   Email: rajesh@gov.in');
    console.log('   Email: lakshmi@gov.in');
    console.log('   Password: officer123');
    console.log('\n👤 Citizens:');
    console.log('   Email: ramesh@example.com');
    console.log('   Email: sita@example.com');
    console.log('   Password: user123');
    console.log('==========================================\n');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding data:', error);
    process.exit(1);
  }
};

// Run the script
const init = async () => {
  await connectDB();
  await seedData();
};

init();
