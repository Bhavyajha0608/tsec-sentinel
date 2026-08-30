const express = require('express');
const router = express.Router();
const { seedDatabase } = require('../seed');

/**
 * POST /api/seed/load-sample
 * One-click sample dataset generation for live demo
 */
router.post('/load-sample', (req, res) => {
  try {
    seedDatabase();
    return res.json({
      success: true,
      message: 'Successfully generated 150 realistic TSEC students with 6-month attendance, marks, backlogs, and fee records!'
    });
  } catch (error) {
    console.error('Error loading sample dataset:', error);
    return res.status(500).json({ error: 'Failed to load sample dataset' });
  }
});

module.exports = router;
