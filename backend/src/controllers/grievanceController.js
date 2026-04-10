import Grievance from '../models/Grievance.js';
import User from '../models/User.js';

// Submit a new grievance
export const submitGrievance = async (req, res) => {
  try {
    console.log('🚀 Grievance submission request received');
    console.log('👤 User ID:', req.user?.id);
    console.log('📦 Request body keys:', Object.keys(req.body));
    
    const { name, village, streetAddress, addressLine, pincode, category, description, audioData, audioMimeType, attachments, photos, videos, location } = req.body;

    // Validate required fields
    if (!name || !village || !streetAddress || !pincode || !category || !description) {
      console.log('❌ Validation failed - missing fields');
      return res.status(400).json({ 
        success: false,
        message: 'Please provide all required fields: name, village, streetAddress, pincode, category, and description' 
      });
    }

    // Validate pincode format
    if (!/^[0-9]{6}$/.test(pincode)) {
      return res.status(400).json({ 
        message: 'Pincode must be exactly 6 digits' 
      });
    }

    // Create new grievance
    const grievance = new Grievance({
      userId: req.user.id,
      name,
      village,
      streetAddress,
      addressLine: addressLine || '',
      pincode,
      category,
      description,
      audioData: audioData || null,
      audioMimeType: audioMimeType || null,
      attachments: attachments || [],
      photos: photos || [],
      videos: videos || [],
      location: location || {},
      status: 'pending',
    });

    await grievance.save();

    console.log('✅ Grievance created successfully:', grievance._id);
    
    res.status(201).json({
      success: true,
      message: 'Grievance submitted successfully',
      grievance: {
        id: grievance._id,
        name: grievance.name,
        village: grievance.village,
        streetAddress: grievance.streetAddress,
        addressLine: grievance.addressLine,
        pincode: grievance.pincode,
        category: grievance.category,
        description: grievance.description,
        status: grievance.status,
        hasAudio: !!grievance.audioData,
        hasPhotos: grievance.photos.length > 0,
        hasVideos: grievance.videos.length > 0,
        hasLocation: !!(grievance.location && grievance.location.latitude),
        createdAt: grievance.createdAt,
      },
    });
  } catch (error) {
    console.error('❌ Error submitting grievance:', error);
    res.status(500).json({ 
      success: false,
      message: 'Failed to submit grievance', 
      error: error.message 
    });
  }
};

// Get all grievances for the logged-in user
export const getUserGrievances = async (req, res) => {
  try {
    const grievances = await Grievance.find({ userId: req.user.id })
      .sort({ createdAt: -1 })
      .select('-audioData'); // Exclude audio data from list view for performance

    res.status(200).json({
      count: grievances.length,
      grievances: grievances.map(g => ({
        id: g._id,
        name: g.name,
        village: g.village,
        category: g.category,
        description: g.description,
        status: g.status,
        hasAudio: !!g.audioMimeType,
        createdAt: g.createdAt,
        updatedAt: g.updatedAt,
      })),
    });
  } catch (error) {
    console.error('Error fetching user grievances:', error);
    res.status(500).json({ message: 'Failed to fetch grievances', error: error.message });
  }
};

// Get a single grievance by ID (including audio and officer responses)
export const getGrievanceById = async (req, res) => {
  try {
    const grievance = await Grievance.findOne({ 
      _id: req.params.id,
      userId: req.user.id, // Ensure user can only access their own grievances
    })
      .populate('assignedOfficer', 'name email department phone')
      .populate('officerRemarks.officerId', 'name department');

    if (!grievance) {
      return res.status(404).json({ message: 'Grievance not found' });
    }

    res.status(200).json({
      grievance: {
        id: grievance._id,
        name: grievance.name,
        village: grievance.village,
        streetAddress: grievance.streetAddress,
        addressLine: grievance.addressLine,
        pincode: grievance.pincode,
        category: grievance.category,
        description: grievance.description,
        descriptionInTelugu: grievance.descriptionInTelugu,
        status: grievance.status,
        priority: grievance.priority,
        audioData: grievance.audioData,
        audioMimeType: grievance.audioMimeType,
        attachments: grievance.attachments,
        photos: grievance.photos,
        videos: grievance.videos,
        location: grievance.location,
        assignedOfficer: grievance.assignedOfficer,
        assignedOfficerName: grievance.assignedOfficerName,
        officerRemarks: grievance.officerRemarks,
        feedback: grievance.feedback,
        createdAt: grievance.createdAt,
        updatedAt: grievance.updatedAt,
        resolvedAt: grievance.resolvedAt,
        adminNotes: grievance.adminNotes,
      },
    });
  } catch (error) {
    console.error('Error fetching grievance:', error);
    res.status(500).json({ message: 'Failed to fetch grievance', error: error.message });
  }
};

// Get grievances filtered by status
export const getGrievancesByStatus = async (req, res) => {
  try {
    const { status } = req.params;
    
    const validStatuses = ['pending', 'in-progress', 'resolved', 'rejected'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ 
        message: 'Invalid status. Must be one of: pending, in-progress, resolved, rejected' 
      });
    }

    const grievances = await Grievance.find({ 
      userId: req.user.id,
      status: status,
    })
      .sort({ createdAt: -1 })
      .select('-audioData');

    res.status(200).json({
      status,
      count: grievances.length,
      grievances: grievances.map(g => ({
        id: g._id,
        name: g.name,
        village: g.village,
        category: g.category,
        description: g.description,
        status: g.status,
        hasAudio: !!g.audioMimeType,
        createdAt: g.createdAt,
        updatedAt: g.updatedAt,
      })),
    });
  } catch (error) {
    console.error('Error fetching grievances by status:', error);
    res.status(500).json({ message: 'Failed to fetch grievances', error: error.message });
  }
};

// Delete a grievance (only if pending)
export const deleteGrievance = async (req, res) => {
  try {
    const grievance = await Grievance.findOne({ 
      _id: req.params.id,
      userId: req.user.id,
    });

    if (!grievance) {
      return res.status(404).json({ message: 'Grievance not found' });
    }

    if (grievance.status !== 'pending') {
      return res.status(400).json({ 
        message: 'Cannot delete grievance that is already being processed' 
      });
    }

    await Grievance.deleteOne({ _id: req.params.id });

    res.status(200).json({ message: 'Grievance deleted successfully' });
  } catch (error) {
    console.error('Error deleting grievance:', error);
    res.status(500).json({ message: 'Failed to delete grievance', error: error.message });
  }
};

// Submit feedback for resolved grievance
export const submitFeedback = async (req, res) => {
  try {
    const { rating, description, voiceNote } = req.body;

    const grievance = await Grievance.findOne({
      _id: req.params.id,
      userId: req.user.id,
    });

    if (!grievance) {
      return res.status(404).json({ message: 'Grievance not found' });
    }

    if (grievance.status !== 'resolved') {
      return res.status(400).json({
        message: 'Can only provide feedback for resolved grievances',
      });
    }

    if (grievance.feedback.rating) {
      return res.status(400).json({
        message: 'Feedback already submitted for this grievance',
      });
    }

    // Validate rating
    if (!rating || rating < 1 || rating > 5) {
      return res.status(400).json({
        message: 'Rating must be between 1 and 5',
      });
    }

    grievance.feedback = {
      rating,
      description: description || '',
      voiceNote: voiceNote || null,
      submittedAt: Date.now(),
    };

    await grievance.save();

    res.status(200).json({
      message: 'Feedback submitted successfully',
      feedback: grievance.feedback,
    });
  } catch (error) {
    console.error('Error submitting feedback:', error);
    res.status(500).json({ message: 'Failed to submit feedback', error: error.message });
  }
};

// Get all grievances for officers
export const getAllGrievancesForOfficer = async (req, res) => {
  try {
    console.log('🚀 Officer fetching all grievances');
    console.log('👤 Officer ID:', req.officer?.id);
    
    const grievances = await Grievance.find()
      .populate('userId', 'name email village')
      .sort({ createdAt: -1 })
      .select('-audioData'); // Exclude audio data for list view
    
    console.log(`✅ Found ${grievances.length} grievances`);
    
    res.json({
      success: true,
      grievances: grievances.map(g => ({
        id: g._id,
        userId: g.userId,
        name: g.name,
        village: g.village,
        streetAddress: g.streetAddress,
        pincode: g.pincode,
        category: g.category,
        description: g.description,
        status: g.status,
        hasAudio: !!g.audioData,
        photos: g.photos || [],
        location: g.location,
        createdAt: g.createdAt,
        updatedAt: g.updatedAt,
      })),
    });
  } catch (error) {
    console.error('❌ Error fetching all grievances:', error);
    res.status(500).json({ 
      success: false,
      message: 'Failed to fetch grievances', 
      error: error.message 
    });
  }
};

// Update grievance status by officer
export const updateGrievanceStatusByOfficer = async (req, res) => {
  try {
    const { status, remarks, voiceNoteData, voiceNoteMimeType } = req.body;
    console.log('🚀 Officer updating grievance status');
    console.log('📝 Grievance ID:', req.params.id);
    console.log('📊 New status:', status);
    console.log('💬 Remarks:', remarks);
    console.log('🎤 Has voice note:', !!voiceNoteData);
    
    if (!status) {
      return res.status(400).json({
        success: false,
        message: 'Status is required',
      });
    }
    
    const validStatuses = ['pending', 'in-progress', 'resolved', 'rejected'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Invalid status. Must be one of: ${validStatuses.join(', ')}`,
      });
    }
    
    const grievance = await Grievance.findById(req.params.id);
    
    if (!grievance) {
      return res.status(404).json({
        success: false,
        message: 'Grievance not found',
      });
    }
    
    // Update status
    grievance.status = status;
    
    // Add officer remark if there's a message or voice note
    if (remarks || voiceNoteData) {
      const officerRemark = {
        officerId: req.officer.id,
        officerName: req.officer.name,
        message: remarks || '',
        timestamp: Date.now(),
      };
      
      // Add voice note if provided
      if (voiceNoteData && voiceNoteMimeType) {
        officerRemark.voiceNote = {
          data: voiceNoteData,
          mimeType: voiceNoteMimeType,
        };
      }
      
      grievance.officerRemarks.push(officerRemark);
    }
    
    await grievance.save();
    
    console.log('✅ Grievance status updated successfully');
    
    res.json({
      success: true,
      message: 'Grievance status updated successfully',
      grievance: {
        id: grievance._id,
        status: grievance.status,
        officerRemarks: grievance.officerRemarks,
      },
    });
  } catch (error) {
    console.error('❌ Error updating grievance status:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update grievance status',
      error: error.message,
    });
  }
};
