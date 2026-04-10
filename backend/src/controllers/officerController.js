import jwt from 'jsonwebtoken';
import Officer from '../models/Officer.js';

// Generate JWT Token
const generateToken = (id) => {
  return jwt.sign({ id, type: 'officer' }, process.env.JWT_SECRET, {
    expiresIn: '30d',
  });
};

// @desc    Register new officer (admin only)
// @route   POST /api/officers/register
// @access  Private/Admin
export const registerOfficer = async (req, res) => {
  try {
    const { name, email, password, role, department, employeeId, phone, assignedAreas } = req.body;

    // Check if officer exists
    const officerExists = await Officer.findOne({ email });

    if (officerExists) {
      return res.status(400).json({ message: 'Officer already exists' });
    }

    // Check if employee ID exists
    const employeeExists = await Officer.findOne({ employeeId });

    if (employeeExists) {
      return res.status(400).json({ message: 'Employee ID already exists' });
    }

    // Create officer
    const officer = await Officer.create({
      name,
      email,
      password,
      role,
      department,
      employeeId,
      phone,
      assignedAreas,
    });

    if (officer) {
      res.status(201).json({
        _id: officer._id,
        name: officer.name,
        email: officer.email,
        role: officer.role,
        department: officer.department,
        employeeId: officer.employeeId,
        token: generateToken(officer._id),
      });
    } else {
      res.status(400).json({ message: 'Invalid officer data' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Login officer
// @route   POST /api/officers/login
// @access  Public
export const loginOfficer = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Check for officer email
    const officer = await Officer.findOne({ email }).select('+password');

    if (!officer) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    // Check if officer is active
    if (!officer.isActive) {
      return res.status(401).json({ message: 'Account is deactivated. Please contact admin.' });
    }

    // Check password
    const isMatch = await officer.matchPassword(password);

    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    // Update last login
    officer.lastLogin = Date.now();
    await officer.save();

    res.json({
      _id: officer._id,
      name: officer.name,
      email: officer.email,
      role: officer.role,
      department: officer.department,
      employeeId: officer.employeeId,
      assignedAreas: officer.assignedAreas,
      token: generateToken(officer._id),
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get officer profile
// @route   GET /api/officers/profile
// @access  Private
export const getOfficerProfile = async (req, res) => {
  try {
    const officer = await Officer.findById(req.officer._id);

    if (officer) {
      res.json({
        _id: officer._id,
        name: officer.name,
        email: officer.email,
        role: officer.role,
        department: officer.department,
        employeeId: officer.employeeId,
        phone: officer.phone,
        assignedAreas: officer.assignedAreas,
        isActive: officer.isActive,
        lastLogin: officer.lastLogin,
      });
    } else {
      res.status(404).json({ message: 'Officer not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all officers (admin only)
// @route   GET /api/officers
// @access  Private/Admin
export const getAllOfficers = async (req, res) => {
  try {
    const officers = await Officer.find({}).select('-password');
    res.json(officers);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update officer
// @route   PUT /api/officers/:id
// @access  Private/Admin
export const updateOfficer = async (req, res) => {
  try {
    const officer = await Officer.findById(req.params.id);

    if (!officer) {
      return res.status(404).json({ message: 'Officer not found' });
    }

    const { name, email, role, department, phone, assignedAreas, isActive } = req.body;

    officer.name = name || officer.name;
    officer.email = email || officer.email;
    officer.role = role || officer.role;
    officer.department = department || officer.department;
    officer.phone = phone || officer.phone;
    officer.assignedAreas = assignedAreas || officer.assignedAreas;
    officer.isActive = isActive !== undefined ? isActive : officer.isActive;

    const updatedOfficer = await officer.save();

    res.json({
      _id: updatedOfficer._id,
      name: updatedOfficer.name,
      email: updatedOfficer.email,
      role: updatedOfficer.role,
      department: updatedOfficer.department,
      employeeId: updatedOfficer.employeeId,
      phone: updatedOfficer.phone,
      assignedAreas: updatedOfficer.assignedAreas,
      isActive: updatedOfficer.isActive,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete officer (admin only)
// @route   DELETE /api/officers/:id
// @access  Private/Admin
export const deleteOfficer = async (req, res) => {
  try {
    const officer = await Officer.findById(req.params.id);

    if (!officer) {
      return res.status(404).json({ message: 'Officer not found' });
    }

    await Officer.deleteOne({ _id: req.params.id });
    res.json({ message: 'Officer removed' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
