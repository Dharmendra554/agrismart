const Crop = require('../models/Crop');

// @desc    Get all crops for logged-in user
// @route   GET /api/crops
// @access  Private
const getCrops = async (req, res, next) => {
  try {
    const { isActive, cropType, growthStage } = req.query;
    const filter = { userId: req.user.id };

    if (isActive !== undefined) filter.isActive = isActive === 'true';
    if (cropType) filter.cropType = cropType;
    if (growthStage) filter.growthStage = growthStage;

    const crops = await Crop.find(filter).sort({ createdAt: -1 });

    res.json({ success: true, count: crops.length, crops });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single crop
// @route   GET /api/crops/:id
// @access  Private
const getCrop = async (req, res, next) => {
  try {
    const crop = await Crop.findOne({ _id: req.params.id, userId: req.user.id });
    if (!crop) {
      return res.status(404).json({ success: false, message: 'Crop not found' });
    }
    res.json({ success: true, crop });
  } catch (error) {
    next(error);
  }
};

// @desc    Create new crop
// @route   POST /api/crops
// @access  Private
const createCrop = async (req, res, next) => {
  try {
    const { name, cropType, plantingDate, harvestDate, growthStage, field, notes } = req.body;

    if (!name || !cropType || !plantingDate) {
      return res.status(400).json({ success: false, message: 'Name, crop type and planting date are required' });
    }

    const crop = await Crop.create({
      userId: req.user.id,
      name,
      cropType,
      plantingDate,
      harvestDate: harvestDate || null,
      growthStage: growthStage || 'Seedling',
      field: field || '',
      notes: notes || '',
    });

    res.status(201).json({ success: true, message: 'Crop added successfully', crop });
  } catch (error) {
    next(error);
  }
};

// @desc    Update crop
// @route   PUT /api/crops/:id
// @access  Private
const updateCrop = async (req, res, next) => {
  try {
    let crop = await Crop.findOne({ _id: req.params.id, userId: req.user.id });
    if (!crop) {
      return res.status(404).json({ success: false, message: 'Crop not found' });
    }

    crop = await Crop.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    res.json({ success: true, message: 'Crop updated', crop });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete crop
// @route   DELETE /api/crops/:id
// @access  Private
const deleteCrop = async (req, res, next) => {
  try {
    const crop = await Crop.findOne({ _id: req.params.id, userId: req.user.id });
    if (!crop) {
      return res.status(404).json({ success: false, message: 'Crop not found' });
    }

    await Crop.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Crop deleted successfully' });
  } catch (error) {
    next(error);
  }
};

// @desc    Get dashboard stats
// @route   GET /api/crops/stats
// @access  Private
const getCropStats = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const total = await Crop.countDocuments({ userId });
    const active = await Crop.countDocuments({ userId, isActive: true });

    const today = new Date();
    const thirtyDaysFromNow = new Date();
    thirtyDaysFromNow.setDate(today.getDate() + 30);

    const upcomingHarvests = await Crop.countDocuments({
      userId,
      isActive: true,
      harvestDate: { $gte: today, $lte: thirtyDaysFromNow },
    });

    const byStage = await Crop.aggregate([
      { $match: { userId: require('mongoose').Types.ObjectId.createFromHexString(userId.toString()) } },
      { $group: { _id: '$growthStage', count: { $sum: 1 } } },
    ]);

    res.json({ success: true, stats: { total, active, upcomingHarvests, byStage } });
  } catch (error) {
    next(error);
  }
};

module.exports = { getCrops, getCrop, createCrop, updateCrop, deleteCrop, getCropStats };
