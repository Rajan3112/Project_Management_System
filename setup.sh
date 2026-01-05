#!/bin/bash

# Mobiloitte Project Management System Setup Script

echo "Setting up Mobiloitte Project Management System..."

# Check if Node.js is installed
if ! command -v node &> /dev/null
then
    echo "Node.js is not installed. Please install Node.js first."
    exit 1
fi

# Check if npm is installed
if ! command -v npm &> /dev/null
then
    echo "npm is not installed. Please install npm first."
    exit 1
fi

# Install backend dependencies
echo "Installing backend dependencies..."
cd backend
npm install
cd ..

# Install frontend dependencies
echo "Installing frontend dependencies..."
cd frontend
npm install
cd ..

# Create .env file if it doesn't exist
if [ ! -f backend/.env ]; then
    echo "Creating backend/.env file..."
    echo "MONGODB_URI=mongodb://localhost:27017/mobiloitte" > backend/.env
    echo "JWT_SECRET=mobiloitte_jwt_secret" >> backend/.env
    echo "PORT=5000" >> backend/.env
    echo "Backend environment file created. Please update MONGODB_URI if using MongoDB Atlas."
fi

echo "Initializing database..."
cd backend
npm run init-db
cd ..

echo "Setup complete!"
echo ""
echo "To run the application:"
echo "1. Make sure MongoDB is running on your system"
echo "2. Run 'npm run dev' from the project root directory"
echo "3. Visit http://localhost:3000 in your browser"
echo ""
echo "Preconfigured Admin Credentials:"
echo "Email: mobiloitte@gmail.com"
echo "Password: Mobiloitte@123"