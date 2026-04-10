import express from 'express';
import { signup, login, getProfile, getAllUsers, updateUser, deleteUser } from '../controllers/authController.js';
import { protect } from '../middleware/authMiddleware.js';
import { protectOfficer } from '../middleware/officerMiddleware.js';

const router = express.Router();

router.post('/signup', signup);
router.post('/login', login);
router.get('/profile', protect, getProfile);

// User management routes (officer only)
router.get('/users', protectOfficer, getAllUsers);
router.put('/users/:id', protectOfficer, updateUser);
router.delete('/users/:id', protectOfficer, deleteUser);

export default router;
