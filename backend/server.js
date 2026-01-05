const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const http = require('http');
const { Server } = require('socket.io');

// Load environment variables
dotenv.config();

// Import routes
const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/users');
const projectRoutes = require('./routes/projects');
const taskRoutes = require('./routes/tasks');

// Initialize app
const app = express();
const server = http.createServer(app);

// Initialize Socket.IO
const io = new Server(server, {
  cors: {
    origin: "http://localhost:3000",
    methods: ["GET", "POST"]
  }
});

// Middleware
app.use(cors());
app.use(express.json());

// Socket.IO connection
io.on('connection', (socket) => {
  console.log('A user connected:', socket.id);
  
  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
  });
});

// Store io instance for use in routes
app.set('socketio', io);

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/tasks', taskRoutes);

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/mobiloitte', {})
.then(() => {
  console.log('Connected to MongoDB');
  // Create admin user now that we have a connection
  createAdminUser();
})
.catch((err) => {
  console.error('MongoDB connection error:', err);
  console.log('Please make sure MongoDB is running on your system');
  console.log('You can install MongoDB locally or use MongoDB Atlas');
});

// Create admin user if it doesn't exist
const createAdminUser = async () => {
  const User = require('./models/User');
  
  try {
    const adminExists = await User.findOne({ email: 'mobiloitte@gmail.com' });
    
    if (!adminExists) {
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
      // Ensure existing admin user has correct role
      if (adminExists.role !== 'admin') {
        adminExists.role = 'admin';
        await adminExists.save();
        console.log('Admin user role updated');
      } else {
        console.log('Admin user already exists');
      }
    }
  } catch (error) {
    console.error('Error creating admin user:', error);
  }
};

// Basic route
app.get('/', (req, res) => {
  res.json({ message: 'Welcome to Mobiloitte Project Management API' });
});



// Start server regardless of MongoDB connection status
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});