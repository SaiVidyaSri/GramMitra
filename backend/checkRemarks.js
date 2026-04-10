// Quick script to check officer remarks in database
import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

mongoose.connect(process.env.MONGODB_URI)
  .then(async () => {
    console.log('Connected to MongoDB');
    
    const Grievance = mongoose.model('Grievance', new mongoose.Schema({}, { strict: false }));
    
    const grievances = await Grievance.find({ 'officerRemarks.0': { $exists: true } })
      .select('title officerRemarks')
      .lean();
    
    console.log('\n=== Grievances with Officer Remarks ===\n');
    grievances.forEach((g, idx) => {
      console.log(`${idx + 1}. Grievance: ${g.title}`);
      console.log(`   ID: ${g._id}`);
      if (g.officerRemarks && g.officerRemarks.length > 0) {
        g.officerRemarks.forEach((remark, rIdx) => {
          console.log(`   Remark ${rIdx + 1}:`);
          console.log(`     - Officer: ${remark.officerName}`);
          console.log(`     - Message: ${remark.message}`);
          console.log(`     - Has voiceNote: ${!!remark.voiceNote}`);
          console.log(`     - Timestamp: ${remark.timestamp}`);
        });
      }
      console.log('');
    });
    
    await mongoose.connection.close();
    process.exit(0);
  })
  .catch(err => {
    console.error('Error:', err);
    process.exit(1);
  });
