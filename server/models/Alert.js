const mongoose = require('mongoose');

const alertSchema = new mongoose.Schema({
  bridgeId: { type: mongoose.Schema.Types.ObjectId, ref: 'Bridge', required: true },
  sensorType: { type: String, required: true }, // e.g., 'vibration', 'stress', 'tilt', 'temperature'
  severity: { type: String, enum: ['Warning', 'Critical'], required: true },
  message: { type: String, required: true },
  value: { type: Number, required: true },
  status: { type: String, enum: ['active', 'resolved'], default: 'active' },
  timestamp: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Alert', alertSchema);
