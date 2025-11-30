import mongoose from 'mongoose';
import colors from 'colors';
import logger from './logger.js';

// MongoDB connection options with enhanced configuration
const mongoOptions = {
  // Connection pool settings
  maxPoolSize: 10,
  serverSelectionTimeoutMS: 30000, // 30 seconds
  socketTimeoutMS: 45000, // 45 seconds
  bufferCommands: false,
  
  // Retry settings
  retryWrites: true,
  w: 'majority',
  
  // Additional settings for better reliability
  connectTimeoutMS: 30000,
  heartbeatFrequencyMS: 10000,
  maxIdleTimeMS: 30000,
};

// Connection retry configuration
const MAX_RETRIES = 5;
const RETRY_DELAY = 5000; // 5 seconds

const connectDB = async (retryCount = 0) => {
  try {
    // Validate MONGO_URI
    if (!process.env.MONGO_URI) {
      throw new Error('MONGO_URI environment variable is not defined');
    }

    // Log connection attempt
    if (retryCount > 0) {
      logger.info(`MongoDB connection attempt ${retryCount + 1}/${MAX_RETRIES}`);
    } else {
      logger.info('Connecting to MongoDB...');
    }

    const conn = await mongoose.connect(process.env.MONGO_URI, mongoOptions);
    
    console.log(`MongoDB Connected: ${conn.connection.host}`.cyan.underline.bold);
    logger.info(`MongoDB Connected successfully to: ${conn.connection.host}`);
    
    // Handle connection events
    mongoose.connection.on('error', (error) => {
      logger.error(`MongoDB connection error: ${error.message}`);
      console.error(`MongoDB Error: ${error.message}`.red.bold);
    });

    mongoose.connection.on('disconnected', () => {
      logger.warn('MongoDB disconnected');
      console.log('MongoDB disconnected'.yellow.bold);
    });

    mongoose.connection.on('reconnected', () => {
      logger.info('MongoDB reconnected');
      console.log('MongoDB reconnected'.green.bold);
    });

    return conn;
    
  } catch (error) {
    const errorMessage = error.message || 'Unknown MongoDB connection error';
    
    logger.error(`MongoDB connection failed: ${errorMessage}`);
    console.error(`MongoDB Connection Error: ${errorMessage}`.red.underline.bold);
    
    // Handle specific MongoDB errors
    if (error.name === 'MongoServerSelectionError') {
      console.error('MongoDB Server Selection Error - Possible causes:'.red.bold);
      console.error('1. Check your internet connection'.red);
      console.error('2. Verify MongoDB URI is correct'.red);
      console.error('3. Ensure MongoDB Atlas cluster is running'.red);
      console.error('4. Check IP whitelist in MongoDB Atlas'.red);
      console.error('5. Verify username and password are correct'.red);
    }
    
    if (error.name === 'MongoNetworkError') {
      console.error('MongoDB Network Error - Check your network connection and MongoDB service'.red.bold);
    }

    // Retry logic
    if (retryCount < MAX_RETRIES - 1) {
      console.log(`Retrying MongoDB connection in ${RETRY_DELAY / 1000} seconds...`.yellow.bold);
      logger.info(`Retrying MongoDB connection in ${RETRY_DELAY / 1000} seconds (attempt ${retryCount + 2}/${MAX_RETRIES})`);
      
      await new Promise(resolve => setTimeout(resolve, RETRY_DELAY));
      return connectDB(retryCount + 1);
    } else {
      console.error('Maximum MongoDB connection retries exceeded'.red.bold);
      logger.error('Maximum MongoDB connection retries exceeded');
      
      // For development, don't exit the process to allow for manual reconnection
      if (process.env.NODE_ENV === 'development') {
        console.log('Development mode: Server will continue without database connection'.yellow.bold);
        console.log('Please check your MongoDB connection and restart the server'.yellow.bold);
        return null;
      } else {
        process.exit(1);
      }
    }
  }
};

// Graceful shutdown handling
process.on('SIGINT', async () => {
  try {
    await mongoose.connection.close();
    logger.info('MongoDB connection closed due to app termination');
    console.log('MongoDB connection closed due to app termination'.cyan.bold);
    process.exit(0);
  } catch (error) {
    logger.error(`Error during MongoDB shutdown: ${error.message}`);
    process.exit(1);
  }
});

export default connectDB;