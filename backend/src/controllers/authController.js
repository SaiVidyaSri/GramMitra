import jwt from 'jsonwebtoken';
import User from '../models/User.js';

// Generate JWT Token
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'your-secret-key', {
    expiresIn: '30d',
  });
};

// @desc    Register a new user
// @route   POST /api/auth/signup
// @access  Public
export const signup = async (req, res) => {
  try {
    console.log('🚀 Signup request received');
    console.log('📦 Request body:', req.body);
    
    const { name, email, password, village } = req.body;

    // Check if user exists
    const userExists = await User.findOne({ email });

    if (userExists) {
      console.log('❌ User already exists:', email);
      return res.status(400).json({ success: false, message: 'User already exists' });
    }

    // Create user
    const user = await User.create({
      name,
      email,
      password,
      village,
    });

    if (user) {
      console.log('✅ User created successfully:', user.email);
      res.status(201).json({
        success: true,
        token: generateToken(user._id),
        user: {
          _id: user._id,
          name: user.name,
          email: user.email,
          village: user.village,
        },
      });
    } else {
      console.log('❌ Invalid user data');
      res.status(400).json({ success: false, message: 'Invalid user data' });
    }
  } catch (error) {
    console.log('❌ Signup error:', error.message);
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Authenticate user & get token
// @route   POST /api/auth/login
// @access  Public
export const login = async (req, res) => {
  try {
    console.log('🚀 Login request received');
    console.log('📦 Request body:', req.body);
    
    const { email, password } = req.body;

    // Check for user email
    const user = await User.findOne({ email }).select('+password');
    
    console.log('👤 User found:', user ? 'Yes' : 'No');
    
    if (user) {
      const isMatch = await user.matchPassword(password);
      console.log('🔐 Password match:', isMatch);
      
      if (isMatch) {
        console.log('✅ Login successful for:', email);
        res.json({
          success: true,
          token: generateToken(user._id),
          user: {
            _id: user._id,
            name: user.name,
            email: user.email,
            village: user.village,
          },
        });
      } else {
        console.log('❌ Invalid password for:', email);
        res.status(401).json({ success: false, message: 'Invalid email or password' });
      }
    } else {
      console.log('❌ User not found:', email);
      res.status(401).json({ success: false, message: 'Invalid email or password' });
    }
  } catch (error) {
    console.log('❌ Login error:', error.message);
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get user profile
// @route   GET /api/auth/profile
// @access  Private
export const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);

    if (user) {
      res.json({
        _id: user._id,
        name: user.name,
        email: user.email,
        village: user.village,
      });
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all users (officer only)
// @route   GET /api/auth/users
// @access  Private/Officer
export const getAllUsers = async (req, res) => {
  try {
    console.log('🚀 Fetching all users');
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    console.log(`✅ Found ${users.length} users`);
    res.json({ users });
  } catch (error) {
    console.error('❌ Get all users error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Update user (officer only)
// @route   PUT /api/auth/users/:id
// @access  Private/Officer
export const updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, village } = req.body;
    
    console.log(`🚀 Updating user ${id}`);
    
    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    if (name) user.name = name;
    if (village) user.village = village;
    
    await user.save();
    
    console.log(`✅ User ${id} updated successfully`);
    res.json({ message: 'User updated successfully', user: user });
  } catch (error) {
    console.error('❌ Update user error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Delete user (officer only)
// @route   DELETE /api/auth/users/:id
// @access  Private/Officer
export const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;
    
    console.log(`🚀 Deleting user ${id}`);
    
    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    await User.findByIdAndDelete(id);
    
    console.log(`✅ User ${id} deleted successfully`);
    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    console.error('❌ Delete user error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};
