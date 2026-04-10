import Grievance from '../models/Grievance.js';
import User from '../models/User.js';

// @desc    Get all complaints with filters
// @route   GET /api/complaints
// @access  Private/Officer
export const getAllComplaints = async (req, res) => {
  try {
    const { category, status, village, startDate, endDate, search } = req.query;

    // Build query
    let query = {};

    if (category && category !== 'all') {
      query.category = category;
    }

    if (status && status !== 'all') {
      query.status = status;
    }

    if (village) {
      query.village = { $regex: village, $options: 'i' };
    }

    if (startDate || endDate) {
      query.createdAt = {};
      if (startDate) {
        query.createdAt.$gte = new Date(startDate);
      }
      if (endDate) {
        query.createdAt.$lte = new Date(endDate);
      }
    }

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { streetAddress: { $regex: search, $options: 'i' } },
      ];
    }

    // If officer is not admin, show only assigned complaints or unassigned ones
    if (req.officer.role === 'officer') {
      query.$or = [
        { assignedOfficer: req.officer._id },
        { assignedOfficer: null },
      ];
    }

    const complaints = await Grievance.find(query)
      .populate('userId', 'name email village')
      .populate('assignedOfficer', 'name email department')
      .sort({ createdAt: -1 });

    res.json(complaints);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get complaint by ID
// @route   GET /api/complaints/:id
// @access  Private/Officer
export const getComplaintById = async (req, res) => {
  try {
    const complaint = await Grievance.findById(req.params.id)
      .populate('userId', 'name email village phone')
      .populate('assignedOfficer', 'name email department phone')
      .populate('officerRemarks.officerId', 'name department');

    if (!complaint) {
      return res.status(404).json({ message: 'Complaint not found' });
    }

    res.json(complaint);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Assign complaint to officer
// @route   PUT /api/complaints/:id/assign
// @access  Private/Admin or Supervisor
export const assignComplaint = async (req, res) => {
  try {
    const { officerId } = req.body;

    const complaint = await Grievance.findById(req.params.id);

    if (!complaint) {
      return res.status(404).json({ message: 'Complaint not found' });
    }

    complaint.assignedOfficer = officerId;
    if (complaint.status === 'pending') {
      complaint.status = 'in-progress';
    }

    await complaint.save();

    const updatedComplaint = await Grievance.findById(complaint._id)
      .populate('assignedOfficer', 'name email department');

    res.json(updatedComplaint);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update complaint status
// @route   PUT /api/complaints/:id/status
// @access  Private/Officer
export const updateComplaintStatus = async (req, res) => {
  try {
    const { status } = req.body;

    const complaint = await Grievance.findById(req.params.id);

    if (!complaint) {
      return res.status(404).json({ message: 'Complaint not found' });
    }

    // Check if officer is assigned or is admin
    if (
      req.officer.role !== 'admin' &&
      req.officer.role !== 'supervisor' &&
      complaint.assignedOfficer?.toString() !== req.officer._id.toString()
    ) {
      return res.status(403).json({ message: 'Not authorized to update this complaint' });
    }

    complaint.status = status;

    if (status === 'resolved') {
      complaint.resolvedAt = Date.now();
    }

    await complaint.save();

    res.json(complaint);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Add officer remark/response
// @route   POST /api/complaints/:id/remarks
// @access  Private/Officer
export const addOfficerRemark = async (req, res) => {
  try {
    const { message, voiceNote, proofPhotos } = req.body;

    const complaint = await Grievance.findById(req.params.id);

    if (!complaint) {
      return res.status(404).json({ message: 'Complaint not found' });
    }

    // Check if officer is assigned or is admin
    if (
      req.officer.role !== 'admin' &&
      req.officer.role !== 'supervisor' &&
      complaint.assignedOfficer?.toString() !== req.officer._id.toString()
    ) {
      return res.status(403).json({ message: 'Not authorized to add remarks to this complaint' });
    }

    const remark = {
      officerId: req.officer._id,
      officerName: req.officer.name,
      message: message || '',
      voiceNote: voiceNote || null,
      proofPhotos: proofPhotos || [],
      timestamp: Date.now(),
    };

    complaint.officerRemarks.push(remark);
    await complaint.save();

    const updatedComplaint = await Grievance.findById(complaint._id)
      .populate('officerRemarks.officerId', 'name department');

    res.json(updatedComplaint);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get analytics data
// @route   GET /api/complaints/analytics/stats
// @access  Private/Officer
export const getAnalytics = async (req, res) => {
  try {
    // Total complaints
    const totalComplaints = await Grievance.countDocuments();

    // Complaints by status
    const statusStats = await Grievance.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
        },
      },
    ]);

    // Complaints by category
    const categoryStats = await Grievance.aggregate([
      {
        $group: {
          _id: '$category',
          count: { $sum: 1 },
        },
      },
    ]);

    // Average resolution time (for resolved complaints)
    const avgResolutionTime = await Grievance.aggregate([
      {
        $match: {
          status: 'resolved',
          resolvedAt: { $ne: null },
        },
      },
      {
        $project: {
          resolutionTime: {
            $subtract: ['$resolvedAt', '$createdAt'],
          },
        },
      },
      {
        $group: {
          _id: null,
          avgTime: { $avg: '$resolutionTime' },
        },
      },
    ]);

    // Recent complaints (last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const recentComplaints = await Grievance.countDocuments({
      createdAt: { $gte: thirtyDaysAgo },
    });

    // Complaints by village (top 10)
    const villageStats = await Grievance.aggregate([
      {
        $group: {
          _id: '$village',
          count: { $sum: 1 },
        },
      },
      {
        $sort: { count: -1 },
      },
      {
        $limit: 10,
      },
    ]);

    // Feedback ratings
    const feedbackStats = await Grievance.aggregate([
      {
        $match: {
          'feedback.rating': { $ne: null },
        },
      },
      {
        $group: {
          _id: null,
          avgRating: { $avg: '$feedback.rating' },
          totalRatings: { $sum: 1 },
        },
      },
    ]);

    res.json({
      totalComplaints,
      statusStats,
      categoryStats,
      avgResolutionTime: avgResolutionTime[0]?.avgTime || 0,
      recentComplaints,
      villageStats,
      feedbackStats: feedbackStats[0] || { avgRating: 0, totalRatings: 0 },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get officer's assigned complaints
// @route   GET /api/complaints/my-complaints
// @access  Private/Officer
export const getMyComplaints = async (req, res) => {
  try {
    const complaints = await Grievance.find({ assignedOfficer: req.officer._id })
      .populate('userId', 'name email village')
      .sort({ createdAt: -1 });

    res.json(complaints);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
