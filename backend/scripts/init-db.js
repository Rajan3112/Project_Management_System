const mongoose = require('mongoose');
const User = require('../models/User');
require('dotenv').config();

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/mobiloitte', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(async () => {
  console.log('Connected to MongoDB');
  
  // Check if admin user exists
  const adminExists = await User.findOne({ email: 'mobiloitte@gmail.com' });
  
  if (!adminExists) {
    // Create admin user
    const adminUser = new User({
      name: 'Admin User',
      email: 'mobiloitte@gmail.com',
      password: 'Mobiloitte@123',
      mobile: '+1234567890',
      role: 'admin'
    });
    
    await adminUser.save();
    console.log('Admin user created successfully');
  } else {
    console.log('Admin user already exists');
  }
  
  // Close connection
  mongoose.connection.close();
  console.log('Database connection closed');
})
.catch((err) => {
  console.error('MongoDB connection error:', err);
  process.exit(1);
});