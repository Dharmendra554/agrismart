const mongoose = require('mongoose');

const IrrigationSchema = new mongoose.Schema(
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
      required: true,
      trim: true,
    },
    nextDate: {
      type: Date,
      required: [true, 'Next irrigation date is required'],
    },
    frequency: {
      type: String,
      required: true,
      enum: ['Daily', 'Every 2 Days', 'Every 3 Days', 'Weekly'],
    },
    waterVolume: {
      type: Number,
      required: [true, 'Water volume is required'],
      min: [1, 'Volume must be at least 1 litre'],
    },
    method: {
      type: String,
      required: true,
      enum: ['Drip', 'Sprinkler', 'Flood', 'Furrow'],
    },
    status: {
      type: String,
      enum: ['Upcoming', 'Due Today', 'Completed', 'Overdue'],
      default: 'Upcoming',
    },
    notes: {
      type: String,
      default: '',
    },
  },
  { timestamps: true }
);

// Auto-update status based on date
IrrigationSchema.methods.refreshStatus = function () {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const next = new Date(this.nextDate);
  next.setHours(0, 0, 0, 0);
  const diff = (next - today) / (1000 * 60 * 60 * 24);
  if (diff < 0) this.status = 'Overdue';
  else if (diff === 0) this.status = 'Due Today';
  else this.status = 'Upcoming';
};

module.exports = mongoose.model('Irrigation', IrrigationSchema);
