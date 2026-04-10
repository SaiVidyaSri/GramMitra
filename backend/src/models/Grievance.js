import mongoose from 'mongoose';

const grievanceSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  name: {
    type: String,
    required: true,
  },
  village: {
    type: String,
    required: true,
  },
  streetAddress: {
    type: String,
    required: true,
  },
  addressLine: {
    type: String,
    default: '',
  },
  pincode: {
    type: String,
    required: true,
    match: /^[0-9]{6}$/,
  },
  category: {
    type: String,
    required: true,
    enum: ['infrastructure', 'water', 'electricity', 'sanitation', 'other'],
  },
  description: {
    type: String,
    required: true,
  },
  descriptionInTelugu: {
    type: String,
    default: '',
  },
  audioData: {
    type: String, // Base64 encoded audio
    default: null,
  },
  audioMimeType: {
    type: String,
    default: null,
  },
  // User uploaded files and photos
  attachments: [{
    filename: String,
    mimeType: String,
    data: String, // Base64 encoded
    uploadedAt: {
      type: Date,
      default: Date.now,
    },
  }],
  photos: [{
    data: String, // Base64 encoded image
    mimeType: String,
    capturedAt: {
      type: Date,
      default: Date.now,
    },
  }],
  videos: [{
    data: String, // Base64 encoded video
    mimeType: String,
    capturedAt: {
      type: Date,
      default: Date.now,
    },
  }],
  location: {
    type: {
      type: String,
      enum: ['Point'],
      default: 'Point',
    },
    coordinates: {
      type: [Number], // [longitude, latitude]
      default: [0, 0],
    },
    address: {
      type: String,
      default: null,
    },
    accuracy: {
      type: Number,
      default: null,
    },
  },
  status: {
    type: String,
    enum: ['pending', 'in-progress', 'resolved', 'rejected'],
    default: 'pending',
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high'],
    default: 'medium',
  },
  // Officer assignment and responses
  assignedOfficer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Officer',
    default: null,
  },
  assignedOfficerName: {
    type: String,
    default: null,
  },
  officerRemarks: [{
    officerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Officer',
    },
    officerName: String,
    message: String,
    voiceNote: {
      data: String, // Base64 encoded audio
      mimeType: String,
    },
    proofPhotos: [{
      data: String, // Base64 encoded
      mimeType: String,
    }],
    timestamp: {
      type: Date,
      default: Date.now,
    },
  }],
  // User feedback after resolution
  feedback: {
    rating: {
      type: Number,
      min: 1,
      max: 5,
      default: null,
    },
    description: {
      type: String,
      default: '',
    },
    voiceNote: {
      data: String, // Base64 encoded audio
      mimeType: String,
    },
    submittedAt: {
      type: Date,
      default: null,
    },
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
  resolvedAt: {
    type: Date,
    default: null,
  },
  adminNotes: {
    type: String,
    default: '',
  },
});

// Update the updatedAt timestamp before saving
grievanceSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Index for geospatial queries
grievanceSchema.index({ location: '2dsphere' });

const Grievance = mongoose.model('Grievance', grievanceSchema);

export default Grievance;
