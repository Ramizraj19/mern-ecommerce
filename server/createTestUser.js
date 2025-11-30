import dotenv from 'dotenv'
import mongoose from 'mongoose'
import bcrypt from 'bcryptjs'
import User from './models/User.js'
import connectDB from './config/db.js'

// Load environment variables
dotenv.config()

const createTestUser = async () => {
  try {
    await connectDB()
    
    // Delete existing test user
    await User.deleteOne({ email: 'test@example.com' })
    
    // Create test user
    const hashedPassword = await bcrypt.hash('password123', 10)
    
    const testUser = new User({
      name: 'Test User',
      email: 'test@example.com',
      password: hashedPassword,
      role: 'user',
      gender: 'male',
      isVerified: true
    })
    
    await testUser.save()
    console.log('Test user created successfully')
    console.log('Email: test@example.com')
    console.log('Password: password123')
    
    // Create test seller
    const testSeller = new User({
      name: 'Test Seller',
      email: 'seller@example.com',
      password: hashedPassword,
      role: 'seller',
      gender: 'female',
      isVerified: true
    })
    
    await testSeller.save()
    console.log('Test seller created successfully')
    console.log('Email: seller@example.com')
    console.log('Password: password123')
    
    process.exit(0)
  } catch (error) {
    console.error('Error:', error)
    process.exit(1)
  }
}

createTestUser()