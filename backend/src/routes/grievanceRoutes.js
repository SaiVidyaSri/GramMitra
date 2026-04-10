import express from 'express';
import { protect } from '../middleware/authMiddleware.js';
import { protectOfficer } from '../middleware/officerMiddleware.js';
import {
  submitGrievance,
  getUserGrievances,
  getGrievanceById,
  getGrievancesByStatus,
  deleteGrievance,
  submitFeedback,
  getAllGrievancesForOfficer,
  updateGrievanceStatusByOfficer,
} from '../controllers/grievanceController.js';

const router = express.Router();

// Officer routes - Get all grievances (requires officer authentication) - MUST BE BEFORE /:id route
router.get('/all', protectOfficer, getAllGrievancesForOfficer);

// All routes require user authentication
router.use(protect);

// Submit a new grievance
router.post('/', submitGrievance);

// Get all grievances for the logged-in user
router.get('/', getUserGrievances);

// Get grievances by status (pending, in-progress, resolved, rejected)
router.get('/status/:status', getGrievancesByStatus);

// Get a single grievance by ID (with audio data)
router.get('/:id', getGrievanceById);

// Submit feedback for resolved grievance
router.post('/:id/feedback', submitFeedback);

// Delete a grievance (only if pending)
router.delete('/:id', deleteGrievance);

// Officer routes - Update grievance status and add response
router.patch('/:id/status', protectOfficer, updateGrievanceStatusByOfficer);

export default router;
