import mongoose from 'mongoose';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

const testConnection = async () => {
  console.log('🔍 Testing MongoDB Connection...\n');
  
  // Display connection info (hide password)
  const uri = process.env.MONGO_URI;
  if (!uri) {
    console.error('❌ MONGO_URI not found in environment variables');
    process.exit(1);
  }
  
  const maskedUri = uri.replace(/:([^:@]{2})[^:@]*@/, ':$1***@');
  console.log(`📍 Connection URI: ${maskedUri}\n`);
  
  try {
    console.log('⏳ Connecting to MongoDB...');
    
    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 10000, // 10 seconds timeout
      socketTimeoutMS: 45000,
    });
    
    console.log('✅ MongoDB Connected Successfully!');
    console.log(`🏠 Host: ${conn.connection.host}`);
    console.log(`🏛️  Database: ${conn.connection.name}`);
    console.log(`🔌 Ready State: ${conn.connection.readyState}`);
    console.log(`📊 Collections: ${Object.keys(conn.connection.collections).length}`);
    
    // Test a simple operation
    const collections = await mongoose.connection.db.listCollections().toArray();
    console.log(`📋 Available Collections: ${collections.map(c => c.name).join(', ') || 'None'}`);
    
    await mongoose.connection.close();
    console.log('\n✅ Connection test completed successfully!');
    process.exit(0);
    
  } catch (error) {
    console.error('\n❌ MongoDB Connection Failed:');
    console.error(`Error: ${error.message}`);
    
    if (error.name === 'MongoServerSelectionError') {
      console.error('\n🔧 Troubleshooting Tips:');
      console.error('1. Check your internet connection');
      console.error('2. Verify the MongoDB URI is correct');
      console.error('3. Ensure MongoDB Atlas cluster is running');
      console.error('4. Check IP whitelist (0.0.0.0/0 for all IPs)');
      console.error('5. Verify username and password');
      console.error('6. Try using a different network connection');
    }
    
    if (error.name === 'MongoNetworkError') {
      console.error('\n🌐 Network Issue:');
      console.error('1. Check DNS resolution');
      console.error('2. Try using mobile hotspot');
      console.error('3. Check firewall settings');
    }
    
    process.exit(1);
  }
};

// Run the test
testConnection();