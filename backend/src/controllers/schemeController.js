import Scheme from '../models/Scheme.js';

// @desc    Get all schemes (public access, visible to users)
// @route   GET /api/schemes
// @access  Public
export const getAllSchemes = async (req, res) => {
  try {
    const {
      category,
      status,
      targetAudience,
      governmentLevel,
      search,
      page = 1,
      limit = 20,
      featured,
    } = req.query;

    const query = {};

    // Filters
    if (category) query.category = category;
    if (status) query.status = status;
    if (governmentLevel) query.governmentLevel = governmentLevel;
    if (featured === 'true') query.featured = true;
    if (targetAudience) query.targetAudience = targetAudience;

    // Text search
    if (search) {
      query.$text = { $search: search };
    }

    const schemes = await Scheme.find(query)
      .sort({ featured: -1, createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .select('-__v');

    const count = await Scheme.countDocuments(query);

    res.json({
      schemes,
      totalPages: Math.ceil(count / limit),
      currentPage: page,
      total: count,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get single scheme by ID (public)
// @route   GET /api/schemes/:id
// @access  Public
export const getSchemeById = async (req, res) => {
  try {
    const scheme = await Scheme.findById(req.params.id);

    if (!scheme) {
      return res.status(404).json({ message: 'Scheme not found' });
    }

    // Increment view count
    scheme.views += 1;
    await scheme.save();

    res.json(scheme);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get schemes by category (public)
// @route   GET /api/schemes/category/:category
// @access  Public
export const getSchemesByCategory = async (req, res) => {
  try {
    const schemes = await Scheme.find({
      category: req.params.category,
      status: 'active',
    })
      .sort({ featured: -1, createdAt: -1 })
      .select('-__v');

    res.json(schemes);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create new scheme (officer only)
// @route   POST /api/schemes
// @access  Private/Officer
export const createScheme = async (req, res) => {
  try {
    const {
      title,
      titleInTelugu,
      description,
      descriptionInTelugu,
      category,
      eligibilityCriteria,
      eligibilityCriteriaInTelugu,
      benefits,
      benefitsInTelugu,
      howToApply,
      howToApplyInTelugu,
      documentsRequired,
      documentsRequiredInTelugu,
      officialWebsite,
      contactDetails,
      targetAudience,
      governmentLevel,
      department,
      applicationDeadline,
      featured,
    } = req.body;

    const scheme = await Scheme.create({
      title,
      titleInTelugu,
      description,
      descriptionInTelugu,
      category,
      eligibilityCriteria,
      eligibilityCriteriaInTelugu,
      benefits,
      benefitsInTelugu,
      howToApply,
      howToApplyInTelugu,
      documentsRequired,
      documentsRequiredInTelugu,
      officialWebsite,
      contactDetails,
      targetAudience,
      governmentLevel,
      department,
      applicationDeadline,
      featured: featured || false,
      addedBy: req.officer._id,
      addedByName: req.officer.name,
    });

    res.status(201).json(scheme);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Update scheme (officer only)
// @route   PUT /api/schemes/:id
// @access  Private/Officer
export const updateScheme = async (req, res) => {
  try {
    const scheme = await Scheme.findById(req.params.id);

    if (!scheme) {
      return res.status(404).json({ message: 'Scheme not found' });
    }

    // Update fields
    Object.keys(req.body).forEach(key => {
      if (req.body[key] !== undefined) {
        scheme[key] = req.body[key];
      }
    });

    scheme.lastUpdatedBy = req.officer._id;
    scheme.lastUpdatedByName = req.officer.name;

    const updatedScheme = await scheme.save();

    res.json(updatedScheme);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Delete scheme (officer only)
// @route   DELETE /api/schemes/:id
// @access  Private/Officer
export const deleteScheme = async (req, res) => {
  try {
    const scheme = await Scheme.findById(req.params.id);

    if (!scheme) {
      return res.status(404).json({ message: 'Scheme not found' });
    }

    await Scheme.deleteOne({ _id: req.params.id });

    res.json({ message: 'Scheme removed successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get scheme statistics (officer)
// @route   GET /api/schemes/stats/overview
// @access  Private/Officer
export const getSchemeStats = async (req, res) => {
  try {
    const totalSchemes = await Scheme.countDocuments();
    const activeSchemes = await Scheme.countDocuments({ status: 'active' });
    const featuredSchemes = await Scheme.countDocuments({ featured: true });
    
    const categoryStats = await Scheme.aggregate([
      { $match: { status: 'active' } },
      {
        $group: {
          _id: '$category',
          count: { $sum: 1 },
          totalViews: { $sum: '$views' },
        },
      },
      { $sort: { count: -1 } },
    ]);

    const topViewedSchemes = await Scheme.find({ status: 'active' })
      .sort({ views: -1 })
      .limit(5)
      .select('title views category');

    res.json({
      totalSchemes,
      activeSchemes,
      featuredSchemes,
      categoryStats,
      topViewedSchemes,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
