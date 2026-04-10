import express from 'express';
import {
  getAllComplaints,
  getComplaintById,
  assignComplaint,
  updateComplaintStatus,
  addOfficerRemark,
  getAnalytics,
  getMyComplaints,
} from '../controllers/complaintController.js';
import { protectOfficer, adminOrSupervisor } from '../middleware/officerMiddleware.js';

const router = express.Router();

// All officer routes require authentication
router.use(protectOfficer);

// Analytics
router.get('/analytics/stats', getAnalytics);

// My complaints
router.get('/my-complaints', getMyComplaints);

// Get all complaints with filters
router.get('/', getAllComplaints);

// Get single complaint
router.get('/:id', getComplaintById);

// Assign complaint (admin/supervisor only)
router.put('/:id/assign', adminOrSupervisor, assignComplaint);

// Update status
router.put('/:id/status', updateComplaintStatus);

// Add remark/response
router.post('/:id/remarks', addOfficerRemark);

export default router;
