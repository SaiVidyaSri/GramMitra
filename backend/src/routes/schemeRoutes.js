import express from 'express';
import {
  getAllSchemes,
  getSchemeById,
  getSchemesByCategory,
  createScheme,
  updateScheme,
  deleteScheme,
  getSchemeStats,
} from '../controllers/schemeController.js';
import { protectOfficer } from '../middleware/officerMiddleware.js';

const router = express.Router();

// Public routes (visible to all users)
router.get('/', getAllSchemes);
router.get('/category/:category', getSchemesByCategory);
router.get('/:id', getSchemeById);

// Officer protected routes
router.post('/', protectOfficer, createScheme);
router.put('/:id', protectOfficer, updateScheme);
router.delete('/:id', protectOfficer, deleteScheme);
router.get('/stats/overview', protectOfficer, getSchemeStats);

export default router;
