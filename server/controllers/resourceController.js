const Resource = require('../models/Resource');
const Crop = require('../models/Crop');

// @desc    Get all resources for user
// @route   GET /api/resources
// @access  Private
const getResources = async (req, res, next) => {
  try {
    const { type, cropId } = req.query;
    const filter = { userId: req.user.id };

    if (type) filter.type = type;
    if (cropId) filter.cropId = cropId;

    const resources = await Resource.find(filter).sort({ date: -1 });
    res.json({ success: true, count: resources.length, resources });
  } catch (error) {
    next(error);
  }
};

// @desc    Create resource usage record
// @route   POST /api/resources
// @access  Private
const createResource = async (req, res, next) => {
  try {
    const { cropId, type, quantity, unit, date, notes } = req.body;

    if (!type || !quantity) {
      return res.status(400).json({ success: false, message: 'Resource type and quantity are required' });
    }

    let cropName = '';
    if (cropId) {
      const crop = await Crop.findOne({ _id: cropId, userId: req.user.id });
      if (!crop) {
        return res.status(404).json({ success: false, message: 'Crop not found' });
      }
      cropName = crop.name;
    }

    const resource = await Resource.create({
      userId: req.user.id,
      cropId: cropId || null,
      cropName,
      type,
      quantity,
      unit: unit || '',
      date: date || new Date(),
      notes: notes || '',
    });

    res.status(201).json({ success: true, message: 'Resource usage recorded', resource });
  } catch (error) {
    next(error);
  }
};

// @desc    Update resource
// @route   PUT /api/resources/:id
// @access  Private
const updateResource = async (req, res, next) => {
  try {
    let resource = await Resource.findOne({ _id: req.params.id, userId: req.user.id });
    if (!resource) {
      return res.status(404).json({ success: false, message: 'Resource record not found' });
    }

    resource = await Resource.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    res.json({ success: true, message: 'Resource updated', resource });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete resource
// @route   DELETE /api/resources/:id
// @access  Private
const deleteResource = async (req, res, next) => {
  try {
    const resource = await Resource.findOne({ _id: req.params.id, userId: req.user.id });
    if (!resource) {
      return res.status(404).json({ success: false, message: 'Resource record not found' });
    }

    await Resource.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Resource record deleted' });
  } catch (error) {
    next(error);
  }
};

// @desc    Get resource summary (aggregated stats)
// @route   GET /api/resources/summary
// @access  Private
const getResourceSummary = async (req, res, next) => {
  try {
    const mongoose = require('mongoose');
    const userId = mongoose.Types.ObjectId.createFromHexString(req.user.id.toString());

    const summary = await Resource.aggregate([
      { $match: { userId } },
      { $group: { _id: '$type', totalRecords: { $sum: 1 } } },
      { $sort: { totalRecords: -1 } },
    ]);

    res.json({ success: true, summary });
  } catch (error) {
    next(error);
  }
};

module.exports = { getResources, createResource, updateResource, deleteResource, getResourceSummary };
