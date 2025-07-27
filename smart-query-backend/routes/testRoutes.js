// routes/testRoutes.js
const express = require('express');
const router = express.Router();
const { verifyToken, isAdmin, isStudent } = require('../middleware/auth');

// Generic protected route
router.get('/protected', verifyToken, (req, res) => {
  res.json({ 
    message: `Hello ${req.userType} ${req.user._id}`,
    user: req.user 
  });
});

// Admin-only test
router.get('/admin-test', verifyToken, isAdmin, (req, res) => {
  res.json({ 
    message: 'Admin secret area',
    user: req.user
  });
});

// Student-only test
router.get('/student-test', verifyToken, isStudent, (req, res) => {
  res.json({ 
    message: 'Student content',
    user: req.user
  });
});

module.exports = router;