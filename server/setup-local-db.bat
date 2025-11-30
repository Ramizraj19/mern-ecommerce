@echo off
echo 🚀 MERN E-commerce Development Setup
echo ====================================
echo.

REM Check if MongoDB is installed
where mongod >nul 2>nul
if %ERRORLEVEL% == 0 (
    echo ✅ MongoDB is installed locally
    echo 📍 Starting local MongoDB server...
    
    REM Create data directory if it doesn't exist
    if not exist "data\db" mkdir data\db
    
    REM Start MongoDB with local data directory
    echo 🔧 Starting MongoDB on port 27017...
    start "MongoDB Server" mongod --dbpath .\data\db --port 27017
    
    echo 💾 Data directory: %CD%\data\db
    echo.
    echo ✅ Local MongoDB is running!
    echo 🔗 Connection string: mongodb://localhost:27017/mern-ecommerce
    echo.
    echo 📋 To use local MongoDB:
    echo 1. Update your .env file:
    echo    MONGO_URI=mongodb://localhost:27017/mern-ecommerce
    echo 2. Restart your server: npm run dev
    echo.
    echo ⚠️  To stop MongoDB, close the MongoDB Server window
    
) else (
    echo ❌ MongoDB is not installed locally
    echo.
    echo 📦 Installation options:
    echo.
    echo 🖥️  Windows ^(using Chocolatey^):
    echo    choco install mongodb
    echo.
    echo 🖥️  Windows ^(manual download^):
    echo    1. Download from https://www.mongodb.com/try/download/community
    echo    2. Follow installation guide
    echo    3. Add MongoDB bin directory to PATH
    echo.
    echo 📋 Alternative: Use MongoDB Atlas ^(cloud^)
    echo    1. Sign up at https://www.mongodb.com/atlas
    echo    2. Create a free cluster
    echo    3. Get connection string
    echo    4. Update MONGO_URI in .env file
    echo.
    echo 🔧 Quick Atlas Setup:
    echo    1. Go to https://cloud.mongodb.com/
    echo    2. Create account and free cluster
    echo    3. Add IP 0.0.0.0/0 to network access
    echo    4. Create database user
    echo    5. Get connection string and update .env
)

pause