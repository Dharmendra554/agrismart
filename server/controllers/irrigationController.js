const Irrigation = require('../models/Irrigation');
const Crop = require('../models/Crop');

// Refresh all irrigation statuses for a user
const refreshStatuses = async (userId) => {
  const schedules = await Irrigation.find({ userId, status: { $ne: 'Completed' } });
  for (const schedule of schedules) {
    schedule.refreshStatus();
    await schedule.save();
  }
};

// @desc    Get all irrigation schedules for user
// @route   GET /api/irrigation
// @access  Private
const getIrrigationSchedules = async (req, res, next) => {
  try {
    await refreshStatuses(req.user.id);
    const { status } = req.query;
    const filter = { userId: req.user.id };
    if (status) filter.status = status;

    const schedules = await Irrigation.find(filter).sort({ nextDate: 1 });
    res.json({ success: true, count: schedules.length, schedules });
  } catch (error) {
    next(error);
  }
};

// @desc    Create irrigation schedule
// @route   POST /api/irrigation
// @access  Private
const createIrrigationSchedule = async (req, res, next) => {
  try {
    const { cropId, nextDate, frequency, waterVolume, method, notes } = req.body;

    if (!nextDate || !frequency || !waterVolume || !method) {
      return res.status(400).json({
        success: false,
        message: 'Next date, frequency, water volume and method are required',
      });
    }

    let cropName = 'General';
    if (cropId) {
      const crop = await Crop.findOne({ _id: cropId, userId: req.user.id });
      if (!crop) {
        return res.status(404).json({ success: false, message: 'Crop not found' });
      }
      cropName = crop.name;
    }

    const schedule = await Irrigation.create({
      userId: req.user.id,
      cropId: cropId || null,
      cropName,
      nextDate,
      frequency,
      waterVolume: Number(waterVolume),
      method,
      notes: notes || '',
    });

    schedule.refreshStatus();
    await schedule.save();

    res.status(201).json({ success: true, message: 'Irrigation scheduled', schedule });
  } catch (error) {
    next(error);
  }
};

// @desc    Update irrigation schedule
// @route   PUT /api/irrigation/:id
// @access  Private
const updateIrrigationSchedule = async (req, res, next) => {
  try {
    let schedule = await Irrigation.findOne({ _id: req.params.id, userId: req.user.id });
    if (!schedule) {
      return res.status(404).json({ success: false, message: 'Schedule not found' });
    }

    schedule = await Irrigation.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    schedule.refreshStatus();
    await schedule.save();

    res.json({ success: true, message: 'Schedule updated', schedule });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete irrigation schedule
// @route   DELETE /api/irrigation/:id
// @access  Private
const deleteIrrigationSchedule = async (req, res, next) => {
  try {
    const schedule = await Irrigation.findOne({ _id: req.params.id, userId: req.user.id });
    if (!schedule) {
      return res.status(404).json({ success: false, message: 'Schedule not found' });
    }

    await Irrigation.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Schedule deleted' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getIrrigationSchedules,
  createIrrigationSchedule,
  updateIrrigationSchedule,
  deleteIrrigationSchedule,
};
