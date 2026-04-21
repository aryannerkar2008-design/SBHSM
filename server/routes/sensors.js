const express = require('express');
const router = express.Router();
const SensorReading = require('../models/SensorReading');
const Bridge = require('../models/Bridge');
const Alert = require('../models/Alert');
const { validateSensorData } = require('../utils/validation');

// Helper to check for alerts based on new sensor data
const checkThresholds = async (bridgeId, data) => {
  const alerts = [];
  
  if (data.vibration > 8) alerts.push({ type: 'vibration', severity: 'Warning', msg: 'High vibration detected', val: data.vibration });
  if (data.stress > 85) alerts.push({ type: 'stress', severity: 'Critical', msg: 'Critical stress level', val: data.stress });
  if (data.tilt > 2) alerts.push({ type: 'tilt', severity: 'Warning', msg: 'Abnormal tilt detected', val: data.tilt });
  if (data.temperature > 70) alerts.push({ type: 'temperature', severity: 'Warning', msg: 'High temperature detected', val: data.temperature });

  for (let alert of alerts) {
    await Alert.create({
      bridgeId,
      sensorType: alert.type,
      severity: alert.severity,
      message: alert.msg,
      value: alert.val
    });
    
    // Update bridge health status based on severity
    const statusUpdate = alert.severity === 'Critical' ? 'Critical' : 'Warning';
    await Bridge.findByIdAndUpdate(bridgeId, { healthStatus: statusUpdate });
  }
};

// POST /api/sensor-data - Receive incoming IoT sensor payloads
router.post('/', async (req, res) => {
  try {
    const { error } = validateSensorData(req.body);
    if (error) return res.status(400).json({ message: error.details[0].message });

    const { bridgeId, stress, vibration, tilt, temperature, humidity } = req.body;
    
    const newReading = new SensorReading({
      bridgeId, stress, vibration, tilt, temperature, humidity
    });
    
    const savedReading = await newReading.save();
    
    // Check for alerts asynchronously
    checkThresholds(bridgeId, savedReading);
    
    res.status(201).json(savedReading);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// GET /api/sensor-data/:bridgeId - Fetch latest sensor readings for a bridge
router.get('/:bridgeId', async (req, res) => {
  try {
    if (global.USE_MOCK) {
      const mockDb = require('../mockDb.json');
      const readings = mockDb.sensorData[req.params.bridgeId] || [];
      return res.json(readings[readings.length - 1] || {});
    }
    const latestReading = await SensorReading.findOne({ bridgeId: req.params.bridgeId })
                                             .sort({ timestamp: -1 });
    res.json(latestReading || {});
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET /api/sensor-data/:bridgeId/history - Fetch historical data
router.get('/:bridgeId/history', async (req, res) => {
  try {
    if (global.USE_MOCK) {
      const mockDb = require('../mockDb.json');
      const history = mockDb.sensorData[req.params.bridgeId] || [];
      const limit = parseInt(req.query.limit) || 50;
      return res.json(history.slice(-limit));
    }
    // Default to last 50 readings for simplicity, could add time filters
    const limit = parseInt(req.query.limit) || 50;
    const history = await SensorReading.find({ bridgeId: req.params.bridgeId })
                                       .sort({ timestamp: -1 })
                                       .limit(limit);
    
    // Return in chronological order for charts
    res.json(history.reverse());
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
