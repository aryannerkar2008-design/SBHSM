const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');

// Mock POST /api/auth/login
router.post('/login', (req, res) => {
  const { email, password } = req.body;
  
  // In a real app, verify password against hashed DB password
  // Mock logic
  let role = 'Viewer';
  if (email.includes('admin')) role = 'Admin';
  else if (email.includes('engineer')) role = 'Engineer';
  
  if (password === 'password123') {
    const token = jwt.sign(
      { id: 'mockUserId', email, role },
      process.env.JWT_SECRET || 'fallback_secret',
      { expiresIn: '1d' }
    );
    
    res.json({
      token,
      user: { email, role, name: 'Demo User' }
    });
  } else {
    res.status(401).json({ message: 'Invalid credentials' });
  }
});

module.exports = router;
