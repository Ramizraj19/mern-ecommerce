#!/bin/bash
# Setup script for local MongoDB development

echo "🚀 MERN E-commerce Development Setup"
echo "===================================="
echo

# Check if MongoDB is installed locally
if command -v mongod &> /dev/null; then
    echo "✅ MongoDB is installed locally"
    echo "📍 Starting local MongoDB server..."
    
    # Create data directory if it doesn't exist
    mkdir -p ./data/db
    
    # Start MongoDB with local data directory
    echo "🔧 Starting MongoDB on port 27017..."
    mongod --dbpath ./data/db --port 27017 &
    MONGO_PID=$!
    
    echo "📝 MongoDB process ID: $MONGO_PID"
    echo "💾 Data directory: $(pwd)/data/db"
    echo
    echo "✅ Local MongoDB is running!"
    echo "🔗 Connection string: mongodb://localhost:27017/mern-ecommerce"
    echo
    echo "📋 To use local MongoDB:"
    echo "1. Update your .env file:"
    echo "   MONGO_URI=mongodb://localhost:27017/mern-ecommerce"
    echo "2. Restart your server: npm run dev"
    echo
    echo "⚠️  To stop MongoDB, run: kill $MONGO_PID"
    
else
    echo "❌ MongoDB is not installed locally"
    echo
    echo "📦 Installation options:"
    echo
    echo "🖥️  Windows (using Chocolatey):"
    echo "   choco install mongodb"
    echo
    echo "🖥️  Windows (manual download):"
    echo "   1. Download from https://www.mongodb.com/try/download/community"
    echo "   2. Follow installation guide"
    echo
    echo "🐧 Ubuntu/Debian:"
    echo "   wget -qO - https://www.mongodb.org/static/pgp/server-6.0.asc | sudo apt-key add -"
    echo "   echo 'deb https://repo.mongodb.org/apt/ubuntu focal/mongodb-org/6.0 multiverse' | sudo tee /etc/apt/sources.list.d/mongodb-org-6.0.list"
    echo "   sudo apt-get update"
    echo "   sudo apt-get install -y mongodb-org"
    echo
    echo "🍎 macOS (using Homebrew):"
    echo "   brew tap mongodb/brew"
    echo "   brew install mongodb-community"
    echo
    echo "📋 Alternative: Use MongoDB Atlas (cloud)"
    echo "   1. Sign up at https://www.mongodb.com/atlas"
    echo "   2. Create a free cluster"
    echo "   3. Get connection string"
    echo "   4. Update MONGO_URI in .env file"
fi