import jwt from 'jsonwebtoken';
import Officer from '../models/Officer.js';

export const protectOfficer = async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      // Get token from header
      token = req.headers.authorization.split(' ')[1];

      // Verify token
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // Check if token is for officer
      if (decoded.type !== 'officer') {
        return res.status(401).json({ message: 'Not authorized as officer' });
      }

      // Get officer from token
      req.officer = await Officer.findById(decoded.id).select('-password');

      if (!req.officer) {
        return res.status(401).json({ message: 'Officer not found' });
      }

      if (!req.officer.isActive) {
        return res.status(401).json({ message: 'Account is deactivated' });
      }

      next();
    } catch (error) {
      res.status(401).json({ message: 'Not authorized, token failed' });
    }
  }

  if (!token) {
    res.status(401).json({ message: 'Not authorized, no token' });
  }
};

// Admin only middleware
export const adminOnly = (req, res, next) => {
  if (req.officer && req.officer.role === 'admin') {
    next();
  } else {
    res.status(403).json({ message: 'Access denied. Admin only.' });
  }
};

// Admin or supervisor middleware
export const adminOrSupervisor = (req, res, next) => {
  if (req.officer && (req.officer.role === 'admin' || req.officer.role === 'supervisor')) {
    next();
  } else {
    res.status(403).json({ message: 'Access denied. Admin or Supervisor only.' });
  }
};
