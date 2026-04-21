const express = require('express');
const router = express.Router();
const SensorReading = require('../models/SensorReading');
const Bridge = require('../models/Bridge');

// POST /api/ai/predict/:bridgeId - AI prediction mock
router.post('/predict/:bridgeId', async (req, res) => {
  try {
    // In a real scenario, this would query an ML service (e.g., via axios to a Python Flask API running an LSTM or Isolation Forest model).
    // Here we use mock logic based on recent averages.
    
    const recentReadings = await SensorReading.find({ bridgeId: req.params.bridgeId })
                                              .sort({ timestamp: -1 })
                                              .limit(10);
                                              
    if (recentReadings.length === 0) {
      return res.status(400).json({ message: 'Not enough data for prediction' });
    }
    
    // Calculate simple mock heuristic
    let avgVib = 0;
    let avgStress = 0;
    recentReadings.forEach(r => {
      avgVib += r.vibration;
      avgStress += r.stress;
    });
    avgVib /= recentReadings.length;
    avgStress /= recentReadings.length;
    
    // Mock Scoring Logic
    let healthScore = 100 - (avgVib * 2) - (avgStress * 0.5);
    healthScore = Math.max(0, Math.min(100, healthScore)); // Clamp between 0 and 100
    
    let riskLevel = 'Low';
    let daysToInspection = 180;
    
    if (healthScore < 50) {
      riskLevel = 'Critical';
      daysToInspection = 7;
    } else if (healthScore < 80) {
      riskLevel = 'Moderate';
      daysToInspection = 30;
    }
    
    // Update bridge health score in DB
    await Bridge.findByIdAndUpdate(req.params.bridgeId, { healthScore: Math.round(healthScore) });

    res.json({
      healthScore: Math.round(healthScore),
      riskLevel,
      estimatedDaysToNextInspection: daysToInspection,
      modelUsed: 'mock-rule-based-v1' // Placeholder for future LSTM
    });
    
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
