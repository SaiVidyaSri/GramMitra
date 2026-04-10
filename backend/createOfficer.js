import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import Officer from './src/models/Officer.js';

dotenv.config();

const connectDB = async () => {
  try {
    const uri = process.env.MONGODB_URI || process.env.MONGO_URI || 'mongodb://localhost:27017/grammithra';
    await mongoose.connect(uri);
    console.log('✅ MongoDB Connected');
  } catch (error) {
    console.error('❌ MongoDB connection error:', error);
    process.exit(1);
  }
};

const createOfficer = async () => {
  try {
    await connectDB();

    // Check if officer already exists
    const existingOfficer = await Officer.findOne({ email: 'officer@grammithra.com' });
    
    if (existingOfficer) {
      console.log('ℹ️  Officer already exists');
      console.log('📧 Email:', existingOfficer.email);
      console.log('👤 Name:', existingOfficer.name);
      console.log('🆔 Employee ID:', existingOfficer.employeeId);
      console.log('🏛️  Department:', existingOfficer.department);
      console.log('📋 Role:', existingOfficer.role);
      console.log('\n💡 Use these credentials to login:');
      console.log('   Email: officer@grammithra.com');
      console.log('   Password: officer123');
      process.exit(0);
    }

    // Create new officer
    const officer = new Officer({
      name: 'Test Officer',
      email: 'officer@grammithra.com',
      password: 'officer123', // Will be hashed by pre-save hook
      role: 'officer',
      department: 'General Administration',
      employeeId: 'OFF001',
      phone: '9876543210',
      assignedAreas: ['Tenali', 'Guntur', 'Vijayawada'],
      isActive: true,
    });

    await officer.save();

    console.log('✅ Officer created successfully!');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('👤 Name:', officer.name);
    console.log('📧 Email:', officer.email);
    console.log('🆔 Employee ID:', officer.employeeId);
    console.log('🏛️  Department:', officer.department);
    console.log('📋 Role:', officer.role);
    console.log('🌍 Assigned Areas:', officer.assignedAreas.join(', '));
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('\n🔐 Login Credentials:');
    console.log('   Email: officer@grammithra.com');
    console.log('   Password: officer123');
    console.log('\n💡 Use these credentials in the Officer Login screen');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error creating officer:', error);
    process.exit(1);
  }
};

createOfficer();
