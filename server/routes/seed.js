const express = require('express');
const router = express.Router();
const { seedDatabase } = require('../seed');

// POST /api/seed/load-sample - Clears and reseeds 150 realistic students
router.post('/load-sample', async (req, res) => {
  try {
    const result = await seedDatabase();
    res.json({
      success: true,
      message: 'Successfully generated and loaded 150 realistic TSEC students dataset with full risk scores',
      result
    });
  } catch (err) {
    console.error('Seed load error:', err);
    res.status(500).json({ error: 'Failed to seed sample dataset' });
  }
});

module.exports = router;
