const User = require('../models/User');
const asyncHandler = require('../middleware/asyncHandler');

// @desc    Get all users
// @route   GET /api/users
// @access  Private
const getUsers = asyncHandler(async (req, res) => {
  // Admins see all users, managers and employees see only non-admin users
  if (req.user.role === 'admin') {
    const users = await User.find({}).select('-password');
    res.json(users);
  } else {
    // Managers and employees can only see non-admin users
    const users = await User.find({ role: { $ne: 'admin' } }).select('-password');
    res.json(users);
  }
});

// @desc    Get user by ID
// @route   GET /api/users/:id
// @access  Private/Admin
const getUserById = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id).select('-password');

  if (user) {
    res.json(user);
  } else {
    res.status(404).json({ message: 'User not found' });
  }
});

// @desc    Create user
// @route   POST /api/users
// @access  Private/Admin
const createUser = asyncHandler(async (req, res) => {
  const { email, password, name, mobile, role } = req.body;

  // Validation
  if (!email || !password || !name || !mobile) {
    return res.status(400).json({ 
      message: 'Please fill all required fields.' 
    });
  }

  // Additional validation for character limits
  if (name.length > 150) {
    return res.status(400).json({ message: 'Name must be no more than 150 characters.' });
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
    role: role || 'employee'
  });

  if (user) {
    res.status(201).json({
      _id: user._id,
      email: user.email,
      name: user.name,
      role: user.role,
    });
  } else {
    res.status(400).json({ message: 'Invalid user data' });
  }
});

// @desc    Update user
// @route   PUT /api/users/:id
// @access  Private/Admin
const updateUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);

  if (user) {
    // Additional validation for character limits
    if (req.body.name && req.body.name.length > 150) {
      return res.status(400).json({ message: 'Name must be no more than 150 characters.' });
    }

    user.email = req.body.email || user.email;
    user.name = req.body.name || user.name;
    user.mobile = req.body.mobile || user.mobile;
    user.role = req.body.role || user.role;
    user.isActive = req.body.isActive !== undefined ? req.body.isActive : user.isActive;

    // Only update password if provided
    if (req.body.password) {
      user.password = req.body.password;
    }

    const updatedUser = await user.save();

    res.json({
      _id: updatedUser._id,
      email: updatedUser.email,
      name: updatedUser.name,
      role: updatedUser.role,
      isActive: updatedUser.isActive,
    });
  } else {
    res.status(404).json({ message: 'User not found' });
  }
});

// @desc    Delete user
// @route   DELETE /api/users/:id
// @access  Private/Admin
const deleteUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);

  if (user) {
    await user.remove();
    res.json({ message: 'User removed' });
  } else {
    res.status(404).json({ message: 'User not found' });
  }
});

module.exports = {
  getUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser,
};