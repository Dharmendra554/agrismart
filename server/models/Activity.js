const mongoose = require('mongoose');

const ActivitySchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    cropId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Crop',
      required: true,
    },
    cropName: {
      type: String,
      required: true,
      trim: true,
    },
    activityType: {
      type: String,
      required: [true, 'Activity type is required'],
      enum: [
        'Watering',
        'Fertilizing',
        'Pesticide Spray',
        'Weeding',
        'Harvesting',
        'Ploughing',
        'Sowing',
        'Inspection',
        'Other',
      ],
    },
    date: {
      type: Date,
      required: [true, 'Date is required'],
      default: Date.now,
    },
    description: {
      type: String,
      trim: true,
      default: '',
    },
    status: {
      type: String,
      enum: ['Completed', 'Pending', 'Scheduled'],
      default: 'Pending',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Activity', ActivitySchema);
