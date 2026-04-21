const mongoose = require('mongoose');

const bridgeSchema = new mongoose.Schema({
  name: { type: String, required: true },
  location: { type: String, required: true },
  latitude: { type: Number, required: true },
  longitude: { type: Number, required: true },
  installDate: { type: Date, default: Date.now },
  healthStatus: { type: String, enum: ['Safe', 'Warning', 'Critical'], default: 'Safe' },
  healthScore: { type: Number, default: 100, min: 0, max: 100 }
}, { timestamps: true });

module.exports = mongoose.model('Bridge', bridgeSchema);
