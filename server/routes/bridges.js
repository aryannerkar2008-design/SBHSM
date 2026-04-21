const express = require('express');
const router = express.Router();
const Bridge = require('../models/Bridge');

const { protect, authorize } = require('../middleware/auth');
const { validateBridge } = require('../utils/validation');

// GET /api/bridges - List all registered bridges
router.get('/', async (req, res) => {
  try {
    if (global.USE_MOCK) {
      const mockDb = require('../mockDb.json');
      return res.json(mockDb.bridges);
    }
    const bridges = await Bridge.find().sort({ createdAt: -1 });
    res.json(bridges);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET /api/bridges/:id - Get a specific bridge
router.get('/:id', async (req, res) => {
  try {
    const bridge = await Bridge.findById(req.params.id);
    if (!bridge) return res.status(404).json({ message: 'Bridge not found' });
    res.json(bridge);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// POST /api/bridges - Register a new bridge (Admin/Engineer only)
router.post('/', protect, authorize('Admin', 'Engineer'), async (req, res) => {
  try {
    const { error } = validateBridge(req.body);
    if (error) return res.status(400).json({ message: error.details[0].message });

    const newBridge = new Bridge(req.body);
    const savedBridge = await newBridge.save();
    res.status(201).json(savedBridge);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

module.exports = router;
