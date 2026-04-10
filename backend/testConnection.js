import mongoose from 'mongoose';
import dotenv from 'dotenv';
import dns from 'dns';
import { promisify } from 'util';

dotenv.config();

const resolveSrv = promisify(dns.resolveSrv);

async function testConnection() {
  console.log('🔍 Testing MongoDB Atlas Connection...\n');
  
  const uri = process.env.MONGODB_URI;
  console.log('Connection URI:', uri.replace(/:([^:@]+)@/, ':****@'));
  
  // Extract hostname from URI
  const hostname = uri.match(/@([^/]+)/)[1].split('?')[0];
  console.log('\n📡 Testing DNS Resolution for:', hostname);
  
  try {
    // Try DNS resolution with different DNS servers
    dns.setServers(['8.8.8.8', '8.8.4.4']); // Use Google DNS
    
    const srvHostname =  `_mongodb._tcp.${hostname}`;
    console.log('Resolving SRV:', srvHostname);
    
    const records = await resolveSrv(srvHostname);
    console.log('✅ DNS Resolution successful!');
    console.log('SRV Records:', records);
    
  } catch (error) {
    console.log('❌ DNS Resolution failed:', error.message);
    console. log('\n💡 Trying alternate connection method...');
  }
  
  // Try connecting to MongoDB
  console.log('\n🔌 Attempting MongoDB connection...');
  try {
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 10000,
      family: 4, // Force IPv4
    });
    console.log('✅ MongoDB Connected Successfully!');
    console.log('Connected to:', mongoose.connection.host);
    
    // Test database operations
    const collections = await mongoose.connection.db.listCollections().toArray();
    console.log('\n📚 Available collections:', collections.map(c => c.name).join(', ') || 'None');
    
    await mongoose.connection.close();
    console.log('\n✅ Connection test completed successfully!');
    process.exit(0);
    
  } catch (error) {
    console.error('\n❌ MongoDB Connection failed:');
    console.error('Error:', error.message);
    console.error('\n🔧 Troubleshooting steps:');
    console.error('1. Check if your IP is whitelisted in MongoDB Atlas');
    console.error('2. Verify your username and password are correct');
    console.error('3. Ensure the cluster is not paused');
    console.error('4. Check your internet connection');
    console.error('5. Try adding 0.0.0.0/0 to IP whitelist for testing');
    process.exit(1);
  }
}

testConnection();
