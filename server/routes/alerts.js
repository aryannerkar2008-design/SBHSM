const express = require('express');
const router = express.Router();
const Alert = require('../models/Alert');
const Bridge = require('../models/Bridge');

const { protect, authorize } = require('../middleware/auth');

// GET /api/alerts - Fetch all alerts (filterable)
router.get('/', async (req, res) => {
  try {
    if (global.USE_MOCK) {
      const mockDb = require('../mockDb.json');
      let alerts = mockDb.alerts;
      const { bridgeId, severity, status } = req.query;
      
      if (bridgeId) alerts = alerts.filter(a => a.bridgeId === bridgeId);
      if (severity) alerts = alerts.filter(a => a.severity === severity);
      if (status) alerts = alerts.filter(a => a.status === status);
      
      return res.json(alerts);
    }
    const { bridgeId, severity, status } = req.query;
    const filter = {};
    
    if (bridgeId) filter.bridgeId = bridgeId;
    if (severity) filter.severity = severity;
    if (status) filter.status = status;
    
    const alerts = await Alert.find(filter)
                              .populate('bridgeId', 'name location')
                              .sort({ timestamp: -1 });
    res.json(alerts);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// POST /api/alerts - Trigger a new alert manually
router.post('/', protect, authorize('Admin', 'Engineer'), async (req, res) => {
  try {
    const newAlert = new Alert(req.body);
    const savedAlert = await newAlert.save();
    res.status(201).json(savedAlert);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// PATCH /api/alerts/:id/resolve - Mark alert as resolved
router.patch('/:id/resolve', protect, authorize('Admin', 'Engineer'), async (req, res) => {
  try {
    const alert = await Alert.findByIdAndUpdate(
      req.params.id, 
      { status: 'resolved' },
      { new: true }
    );
    
    if (!alert) return res.status(404).json({ message: 'Alert not found' });
    
    // Check if bridge has other active alerts to update status back to Safe
    const activeAlertsCount = await Alert.countDocuments({ 
      bridgeId: alert.bridgeId, 
      status: 'active' 
    });
    
    if (activeAlertsCount === 0) {
      await Bridge.findByIdAndUpdate(alert.bridgeId, { healthStatus: 'Safe' });
    }
    
    res.json(alert);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
