import mongoose from 'mongoose';

const schemeSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Please provide a scheme title'],
    trim: true,
  },
  titleInTelugu: {
    type: String,
    trim: true,
    default: '',
  },
  description: {
    type: String,
    required: [true, 'Please provide scheme description'],
  },
  descriptionInTelugu: {
    type: String,
    default: '',
  },
  category: {
    type: String,
    required: true,
    enum: [
      'agriculture',
      'education',
      'health',
      'housing',
      'employment',
      'welfare',
      'infrastructure',
      'pension',
      'loan',
      'other'
    ],
  },
  eligibilityCriteria: {
    type: String,
    required: true,
  },
  eligibilityCriteriaInTelugu: {
    type: String,
    default: '',
  },
  benefits: {
    type: String,
    required: true,
  },
  benefitsInTelugu: {
    type: String,
    default: '',
  },
  howToApply: {
    type: String,
    required: true,
  },
  howToApplyInTelugu: {
    type: String,
    default: '',
  },
  documentsRequired: [{
    type: String,
  }],
  documentsRequiredInTelugu: [{
    type: String,
  }],
  officialWebsite: {
    type: String,
    default: '',
  },
  contactDetails: {
    phone: String,
    email: String,
    address: String,
  },
  targetAudience: [{
    type: String,
    enum: ['farmers', 'women', 'youth', 'elderly', 'disabled', 'bpl-families', 'general'],
  }],
  governmentLevel: {
    type: String,
    enum: ['central', 'state', 'local'],
    default: 'state',
  },
  department: {
    type: String,
    default: '',
  },
  applicationDeadline: {
    type: Date,
    default: null,
  },
  status: {
    type: String,
    enum: ['active', 'inactive', 'closed'],
    default: 'active',
  },
  addedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Officer',
    required: true,
  },
  addedByName: {
    type: String,
    required: true,
  },
  lastUpdatedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Officer',
    default: null,
  },
  lastUpdatedByName: {
    type: String,
    default: '',
  },
  views: {
    type: Number,
    default: 0,
  },
  featured: {
    type: Boolean,
    default: false,
  },
  attachments: [{
    filename: String,
    url: String,
    uploadedAt: {
      type: Date,
      default: Date.now,
    },
  }],
}, {
  timestamps: true,
});

// Index for search and filtering
schemeSchema.index({ title: 'text', description: 'text' });
schemeSchema.index({ category: 1, status: 1 });
schemeSchema.index({ targetAudience: 1 });

const Scheme = mongoose.model('Scheme', schemeSchema);

export default Scheme;
