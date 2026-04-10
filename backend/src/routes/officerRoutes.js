import express from 'express';
import {
  registerOfficer,
  loginOfficer,
  getOfficerProfile,
  getAllOfficers,
  updateOfficer,
  deleteOfficer,
} from '../controllers/officerController.js';
import { protectOfficer, adminOnly } from '../middleware/officerMiddleware.js';

const router = express.Router();

// Public routes
router.post('/login', loginOfficer);

// Protected routes
router.get('/profile', protectOfficer, getOfficerProfile);

// Admin only routes
router.post('/register', protectOfficer, adminOnly, registerOfficer);
router.get('/', protectOfficer, adminOnly, getAllOfficers);
router.put('/:id', protectOfficer, adminOnly, updateOfficer);
router.delete('/:id', protectOfficer, adminOnly, deleteOfficer);

export default router;
