import mongoose from 'mongoose';
import User from './src/models/User.js';
import dotenv from 'dotenv';
dotenv.config();

const resetPassword = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/grammithra');
    console.log('📦 Connected to MongoDB');

    const email = 'vidyadonthagani@gmail.com';
    const newPassword = '123456';

    const user = await User.findOne({ email });
    if (!user) {
      console.log('❌ User not found');
      process.exit(1);
    }

    console.log('👤 Found user:', email);
    console.log('🔄 Updating password...');
    
    user.password = newPassword;
    await user.save(); // This will trigger the pre-save hook to hash the password

    console.log('✅ Password updated successfully!');
    console.log('📝 You can now login with:');
    console.log('   Email:', email);
    console.log('   Password:', newPassword);

    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
};

resetPassword();
