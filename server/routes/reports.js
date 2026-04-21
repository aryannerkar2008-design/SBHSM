const express = require('express');
const router = express.Router();
const Bridge = require('../models/Bridge');
const Alert = require('../models/Alert');
const SensorReading = require('../models/SensorReading');

const { Parser } = require('json2csv');

// GET /api/reports/:bridgeId - Generate health summary report
router.get('/:bridgeId', async (req, res) => {
  try {
    const bridge = await Bridge.findById(req.params.bridgeId);
    if (!bridge) return res.status(404).json({ message: 'Bridge not found' });
    
    // Get last 7 days of readings for summary
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    
    const recentReadings = await SensorReading.find({ 
      bridgeId: req.params.bridgeId,
      timestamp: { $gte: sevenDaysAgo }
    });
    
    const recentAlerts = await Alert.find({
      bridgeId: req.params.bridgeId,
      timestamp: { $gte: sevenDaysAgo }
    });
    
    // Simple average calculations
    let avgStress = 0, avgVibration = 0;
    if (recentReadings.length > 0) {
      avgStress = recentReadings.reduce((sum, r) => sum + r.stress, 0) / recentReadings.length;
      avgVibration = recentReadings.reduce((sum, r) => sum + r.vibration, 0) / recentReadings.length;
    }
    
    const report = {
      bridgeName: bridge.name,
      location: bridge.location,
      generatedAt: new Date(),
      healthScore: bridge.healthScore,
      status: bridge.healthStatus,
      summary: {
        totalReadings7Days: recentReadings.length,
        totalAlerts7Days: recentAlerts.length,
        averageStress: avgStress.toFixed(2),
        averageVibration: avgVibration.toFixed(2)
      }
    };
    
    res.json(report);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET /api/reports/:bridgeId/export - Export sensor data to CSV
router.get('/:bridgeId/export', async (req, res) => {
  try {
    const bridge = await Bridge.findById(req.params.bridgeId);
    if (!bridge) return res.status(404).json({ message: 'Bridge not found' });

    const readings = await SensorReading.find({ bridgeId: req.params.bridgeId })
                                        .sort({ timestamp: -1 })
                                        .limit(1000);

    const fields = ['timestamp', 'stress', 'vibration', 'tilt', 'temperature', 'humidity'];
    const opts = { fields };
    const parser = new Parser(opts);
    const csv = parser.parse(readings);

    res.header('Content-Type', 'text/csv');
    res.attachment(`${bridge.name.replace(/\s+/g, '_')}_Health_Report.csv`);
    return res.send(csv);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
