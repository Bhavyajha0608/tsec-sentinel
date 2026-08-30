const express = require('express');
const router = express.Router();
const { queryOne, run } = require('../db');
const { recomputeAllRiskScores } = require('../riskEngine');

// GET /api/rule-config - Get active rule configuration
router.get('/', (req, res) => {
  try {
    const config = queryOne('SELECT * FROM rule_config ORDER BY id DESC LIMIT 1');
    res.json(config || {
      attendance_threshold: 65,
      attendance_weight: 30,
      backlog_weight_per_subject: 12,
      fee_overdue_days_threshold: 30,
      fee_overdue_weight: 20,
      marks_decline_weight: 25,
      tier_low_max: 30,
      tier_medium_max: 55,
      tier_high_max: 75
    });
  } catch (err) {
    console.error('Error getting rule config:', err);
    res.status(500).json({ error: 'Failed to fetch rule configuration' });
  }
});

// PUT /api/rule-config - Update rules and recompute all scores
router.put('/', (req, res) => {
  try {
    const {
      attendance_threshold,
      attendance_weight,
      backlog_weight_per_subject,
      fee_overdue_days_threshold,
      fee_overdue_weight,
      marks_decline_weight,
      tier_low_max,
      tier_medium_max,
      tier_high_max,
      autoRecompute = true
    } = req.body;

    run(`
      INSERT INTO rule_config (
        attendance_threshold, attendance_weight, backlog_weight_per_subject,
        fee_overdue_days_threshold, fee_overdue_weight, marks_decline_weight,
        tier_low_max, tier_medium_max, tier_high_max, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))
    `, [
      Number(attendance_threshold),
      Number(attendance_weight),
      Number(backlog_weight_per_subject),
      Number(fee_overdue_days_threshold),
      Number(fee_overdue_weight),
      Number(marks_decline_weight),
      Number(tier_low_max),
      Number(tier_medium_max),
      Number(tier_high_max)
    ]);

    let recomputeResult = null;
    if (autoRecompute) {
      recomputeResult = recomputeAllRiskScores();
    }

    const updatedConfig = queryOne('SELECT * FROM rule_config ORDER BY id DESC LIMIT 1');

    res.json({
      success: true,
      message: 'Rule configuration updated successfully',
      config: updatedConfig,
      recomputeResult
    });
  } catch (err) {
    console.error('Error updating rule config:', err);
    res.status(500).json({ error: 'Failed to update rule configuration' });
  }
});

module.exports = router;
