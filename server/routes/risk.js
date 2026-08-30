const express = require('express');
const router = express.Router();
const { query, queryOne } = require('../db');
const { getStudentData, computeStudentRisk, recomputeAllRiskScores } = require('../riskEngine');

// POST /api/risk/recompute-all - Re-run scoring for all students against current rules
router.post('/recompute-all', (req, res) => {
  try {
    const result = recomputeAllRiskScores();
    const tierCounts = query(`
      SELECT final_tier, COUNT(*) as count 
      FROM risk_scores 
      GROUP BY final_tier
    `);

    res.json({
      success: true,
      message: `Risk recomputation complete for ${result.totalEvaluated} students`,
      result,
      tierCounts
    });
  } catch (err) {
    console.error('Error recomputing risk scores:', err);
    res.status(500).json({ error: 'Failed to recompute risk scores' });
  }
});

// POST /api/risk/simulate-what-if - Live "What-If" simulation for a student
router.post('/simulate-what-if', (req, res) => {
  try {
    const { studentId, attendancePercent, backlogsCount, feeDaysOverdue, marksAverage } = req.body;
    
    const studentData = getStudentData(studentId);
    if (!studentData) {
      return res.status(404).json({ error: 'Student not found' });
    }

    const ruleConfig = queryOne('SELECT * FROM rule_config ORDER BY id DESC LIMIT 1');

    // Create synthetic studentData clone with overridden values
    const simulatedData = {
      ...studentData,
      attendanceRecords: [
        { attendance_percent: attendancePercent !== undefined ? Number(attendancePercent) : 80 }
      ],
      attemptHistory: Array(Math.max(0, parseInt(backlogsCount) || 0)).fill({
        subject: 'Remedial Subject',
        status: 'Fail',
        attempt_number: 2
      }),
      feeRecords: [
        {
          amount_due: 50000,
          days_overdue: Math.max(0, parseInt(feeDaysOverdue) || 0),
          paid_date: parseInt(feeDaysOverdue) === 0 ? '2026-08-01' : null
        }
      ],
      marksRecords: [
        {
          subject: 'Core Subject',
          test_name: 'Simulated Assessment',
          marks_obtained: marksAverage !== undefined ? Number(marksAverage) : 70,
          max_marks: 100
        }
      ]
    };

    const simulatedRisk = computeStudentRisk(simulatedData, ruleConfig);
    const originalRisk = queryOne('SELECT * FROM risk_scores WHERE student_id = ?', [studentId]);

    res.json({
      studentId,
      original: originalRisk ? {
        finalScore: originalRisk.final_score,
        finalTier: originalRisk.final_tier,
        ruleScore: originalRisk.rule_score,
        mlScore: originalRisk.ml_score
      } : null,
      simulated: {
        finalScore: simulatedRisk.finalScore,
        finalTier: simulatedRisk.finalTier,
        ruleScore: simulatedRisk.ruleScore,
        mlScore: simulatedRisk.mlScore,
        breakdown: simulatedRisk.breakdown
      }
    });
  } catch (err) {
    console.error('What-If simulation error:', err);
    res.status(500).json({ error: 'Failed to simulate what-if scenario' });
  }
});

// POST /api/risk/preview-rule-impact - Simulate tier distribution shift with hypothetical rule config
router.post('/preview-rule-impact', (req, res) => {
  try {
    const candidateConfig = req.body;
    const students = query('SELECT student_id FROM students');
    
    const beforeCounts = { Low: 0, Medium: 0, High: 0, Critical: 0 };
    const afterCounts = { Low: 0, Medium: 0, High: 0, Critical: 0 };

    const currentScores = query('SELECT final_tier FROM risk_scores');
    for (const row of currentScores) {
      if (beforeCounts[row.final_tier] !== undefined) {
        beforeCounts[row.final_tier]++;
      }
    }

    for (const st of students) {
      const sData = getStudentData(st.student_id);
      if (!sData) continue;
      const sim = computeStudentRisk(sData, candidateConfig);
      if (afterCounts[sim.finalTier] !== undefined) {
        afterCounts[sim.finalTier]++;
      }
    }

    res.json({
      before: beforeCounts,
      after: afterCounts,
      totalStudents: students.length
    });
  } catch (err) {
    console.error('Rule impact preview error:', err);
    res.status(500).json({ error: 'Failed to preview rule impact' });
  }
});

module.exports = router;
