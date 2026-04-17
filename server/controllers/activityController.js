const Activity = require('../models/Activity');
const Crop = require('../models/Crop');

// @desc    Get all activities for user
// @route   GET /api/activities
// @access  Private
const getActivities = async (req, res, next) => {
  try {
    const { cropId, activityType, status, limit } = req.query;
    const filter = { userId: req.user.id };

    if (cropId) filter.cropId = cropId;
    if (activityType) filter.activityType = activityType;
    if (status) filter.status = status;

    let query = Activity.find(filter).populate('cropId', 'name cropType').sort({ date: -1 });
    if (limit) query = query.limit(parseInt(limit));

    const activities = await query;
    res.json({ success: true, count: activities.length, activities });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single activity
// @route   GET /api/activities/:id
// @access  Private
const getActivity = async (req, res, next) => {
  try {
    const activity = await Activity.findOne({ _id: req.params.id, userId: req.user.id }).populate('cropId', 'name');
    if (!activity) {
      return res.status(404).json({ success: false, message: 'Activity not found' });
    }
    res.json({ success: true, activity });
  } catch (error) {
    next(error);
  }
};

// @desc    Create activity
// @route   POST /api/activities
// @access  Private
const createActivity = async (req, res, next) => {
  try {
    const { cropId, activityType, date, description, status } = req.body;

    if (!cropId || !activityType) {
      return res.status(400).json({ success: false, message: 'Crop and activity type are required' });
    }

    // Verify crop belongs to user
    const crop = await Crop.findOne({ _id: cropId, userId: req.user.id });
    if (!crop) {
      return res.status(404).json({ success: false, message: 'Crop not found' });
    }

    const activity = await Activity.create({
      userId: req.user.id,
      cropId,
      cropName: crop.name,
      activityType,
      date: date || new Date(),
      description: description || '',
      status: status || 'Pending',
    });

    res.status(201).json({ success: true, message: 'Activity logged', activity });
  } catch (error) {
    next(error);
  }
};

// @desc    Update activity
// @route   PUT /api/activities/:id
// @access  Private
const updateActivity = async (req, res, next) => {
  try {
    let activity = await Activity.findOne({ _id: req.params.id, userId: req.user.id });
    if (!activity) {
      return res.status(404).json({ success: false, message: 'Activity not found' });
    }

    activity = await Activity.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    res.json({ success: true, message: 'Activity updated', activity });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete activity
// @route   DELETE /api/activities/:id
// @access  Private
const deleteActivity = async (req, res, next) => {
  try {
    const activity = await Activity.findOne({ _id: req.params.id, userId: req.user.id });
    if (!activity) {
      return res.status(404).json({ success: false, message: 'Activity not found' });
    }

    await Activity.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Activity deleted' });
  } catch (error) {
    next(error);
  }
};

module.exports = { getActivities, getActivity, createActivity, updateActivity, deleteActivity };
