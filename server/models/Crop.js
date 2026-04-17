const mongoose = require('mongoose');

const CropSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: [true, 'Crop name is required'],
      trim: true,
    },
    cropType: {
      type: String,
      required: [true, 'Crop type is required'],
      enum: ['Cereal', 'Vegetable', 'Fruit', 'Cash Crop', 'Pulse', 'Oilseed', 'Other'],
    },
    plantingDate: {
      type: Date,
      required: [true, 'Planting date is required'],
    },
    harvestDate: {
      type: Date,
    },
    growthStage: {
      type: String,
      enum: ['Seedling', 'Vegetative', 'Flowering', 'Grain Filling', 'Ripening', 'Harvested'],
      default: 'Seedling',
    },
    field: {
      type: String,
      trim: true,
      default: '',
    },
    notes: {
      type: String,
      trim: true,
      default: '',
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Crop', CropSchema);
