const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const asyncHandler = require('../middleware/asyncHandler');

// Generate JWT
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'mobiloitte_secret', {
    expiresIn: '30d',
  });
};

// @desc    Authenticate user & get token
// @route   POST /api/auth/login
// @access  Public
const authUser = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  // Validation
  if (!email || !password) {
    return res.status(400).json({ 
      message: !email ? 'Please enter your email.' : 'Please enter your password.' 
    });
  }

  // Check if user exists
  const user = await User.findOne({ email });

  if (user && (await user.comparePassword(password))) {
    // Ensure admin user has admin role
    if (user.email === 'mobiloitte@gmail.com') {
      user.role = 'admin';
      await user.save(); // Save the updated role
    }
    
    res.json({
      _id: user._id,
      email: user.email,
      name: user.name,
      role: user.role,
      token: generateToken(user._id),
    });
  } else {
    res.status(401).json({ message: 'Please you are not valid.' });
  }
});

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
const registerUser = asyncHandler(async (req, res) => {
  const { email, password, name, mobile, role } = req.body;

  // Validation
  if (!email || !password || !name || !mobile) {
    return res.status(400).json({ 
      message: 'Please fill all required fields.' 
    });
  }

  // Check if user exists
  const userExists = await User.findOne({ email });

  if (userExists) {
    return res.status(400).json({ message: 'User already exists' });
  }

  // Create user
  const user = await User.create({
    email,
    password,
    name,
    mobile,
    role: role || 'employee' // Default to employee if not specified
  });

  if (user) {
    res.status(201).json({
      _id: user._id,
      email: user.email,
      name: user.name,
      role: user.role,
      token: generateToken(user._id),
    });
  } else {
    res.status(400).json({ message: 'Invalid user data' });
  }
});

// @desc    Change user password
// @route   POST /api/auth/change-password
// @access  Public/Admin
const changePassword = asyncHandler(async (req, res) => {
  const { email, newPassword } = req.body;

  // Validation
  if (!email || !newPassword) {
    return res.status(400).json({ 
      message: !email ? 'Please enter your email.' : 'Please enter a new password.'
    });
  }

  // Check if user exists
  const user = await User.findOne({ email });

  if (!user) {
    return res.status(404).json({ message: 'User not found.' });
  }

  // Validate new password length
  if (newPassword.length < 5 || newPassword.length > 50) {
    return res.status(400).json({ 
      message: 'Password must be between 5 and 50 characters.' 
    });
  }

  // Hash and update new password using findByIdAndUpdate to avoid double hashing
  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash(newPassword, salt);
  
  await User.findByIdAndUpdate(user._id, { password: hashedPassword });

  // Emit socket event for real-time update
  const io = req.app.get('socketio');
  if (io) {
    io.emit('update', { type: 'passwordChange', userId: user._id });
  }

  res.json({ message: 'Password updated successfully.' });
});

// @desc    Check if user is admin
// @route   POST /api/auth/check-admin
// @access  Public
const checkAdmin = asyncHandler(async (req, res) => {
  const { email } = req.body;

  // Validation
  if (!email) {
    return res.status(400).json({ message: 'Please enter your email.' });
  }

  // Check if user exists and is admin
  const user = await User.findOne({ email });
  
  console.log('Checking user:', email, user); // Debug log

  if (user) {
    console.log('User found, role:', user.role); // Debug log
    if (user.role === 'admin' || user.email === 'mobiloitte@gmail.com') {
      return res.json({ isAdmin: true });
    } else {
      return res.status(401).json({ message: 'You are not valid.' });
    }
  } else {
    // If user doesn't exist in database, check if it's the default admin email
    if (email === 'mobiloitte@gmail.com') {
      return res.json({ isAdmin: true });
    }
    return res.status(401).json({ message: 'You are not valid.' });
  }
});

// @desc    Check if email is valid (any valid user can reset password)
// @route   POST /api/auth/check-email
// @access  Public
const checkEmail = asyncHandler(async (req, res) => {
  const { email } = req.body;

  // Validation
  if (!email) {
    return res.status(400).json({ message: 'Please enter your email.' });
  }

  // Basic email format validation
  if (!/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/.test(email)) {
    return res.status(400).json({ message: 'Please include an \'@\' and \'.com\' in the email address.' });
  }

  // Check if user exists
  const user = await User.findOne({ email });
  
  console.log('Checking user:', email, user); // Debug log

  if (user) {
    // Any valid user can reset their password
    return res.json({ isValid: true });
  } else {
    // User doesn't exist
    return res.status(404).json({ message: 'User not found.' });
  }
});

module.exports = {
  authUser,
  registerUser,
  changePassword,
  checkEmail,
  generateToken,
};