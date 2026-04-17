const mongoose = require('mongoose');

const ResourceSchema = new mongoose.Schema(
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
    },
    cropName: {
      type: String,
      trim: true,
      default: '',
    },
    type: {
      type: String,
      required: [true, 'Resource type is required'],
      enum: ['Water', 'Fertilizer (NPK)', 'Fertilizer (Urea)', 'Pesticide', 'Herbicide', 'Other'],
    },
    quantity: {
      type: String,
      required: [true, 'Quantity is required'],
    },
    unit: {
      type: String,
      default: '',
    },
    date: {
      type: Date,
      required: true,
      default: Date.now,
    },
    notes: {
      type: String,
      trim: true,
      default: '',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Resource', ResourceSchema);
