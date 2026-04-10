import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Officer from './src/models/Officer.js';

dotenv.config();

// Connect to MongoDB
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('MongoDB Connected');
  } catch (error) {
    console.error('MongoDB connection error:', error);
    process.exit(1);
  }
};

// Create initial admin account
const createAdmin = async () => {
  try {
    // Check if admin already exists
    const existingAdmin = await Officer.findOne({ email: 'admin@gov.in' });
    
    if (existingAdmin) {
      console.log('Admin account already exists!');
      console.log('Email: admin@gov.in');
      process.exit(0);
    }

    // Create admin
    const admin = await Officer.create({
      name: 'System Administrator',
      email: 'admin@gov.in',
      password: 'admin123',
      role: 'admin',
      department: 'Administration',
      employeeId: 'ADM001',
      phone: '+91-1234567890',
      assignedAreas: ['All'],
      isActive: true,
    });

    console.log('✅ Admin account created successfully!');
    console.log('================================');
    console.log('Email: admin@gov.in');
    console.log('Password: admin123');
    console.log('Role: admin');
    console.log('Employee ID: ADM001');
    console.log('================================');
    console.log('⚠️  Please change the password after first login!');
    
    process.exit(0);
  } catch (error) {
    console.error('Error creating admin:', error);
    process.exit(1);
  }
};

// Run the script
const init = async () => {
  await connectDB();
  await createAdmin();
};

init();
