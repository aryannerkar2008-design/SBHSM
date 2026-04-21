const mongoose = require('mongoose');

const sensorReadingSchema = new mongoose.Schema({
  bridgeId: { type: mongoose.Schema.Types.ObjectId, ref: 'Bridge', required: true },
  stress: { type: Number, required: true }, // MPa
  vibration: { type: Number, required: true }, // Hz
  tilt: { type: Number, required: true }, // degrees
  temperature: { type: Number, required: true }, // Celsius
  humidity: { type: Number, required: true }, // percentage
  timestamp: { type: Date, default: Date.now }
});

// Index for faster queries on bridgeId and timestamp
sensorReadingSchema.index({ bridgeId: 1, timestamp: -1 });

module.exports = mongoose.model('SensorReading', sensorReadingSchema);
