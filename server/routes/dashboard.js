const express = require('express');
const router = express.Router();
const db = require('../db');

router.get('/kpis', (req, res) => {
  try {
    const totalStudentsRow = db.prepare('SELECT COUNT(*) as count FROM students').get();
    const totalStudents = totalStudentsRow ? totalStudentsRow.count : 0;

    const tierRows = db.prepare(`
      SELECT r.final_tier, COUNT(*) as count 
      FROM risk_scores r
      JOIN (
        SELECT student_id, MAX(id) as max_id FROM risk_scores GROUP BY student_id
      ) latest ON r.id = latest.max_id
      GROUP BY r.final_tier
    `).all();

    const tierDistribution = { Low: 0, Medium: 0, High: 0, Critical: 0 };
    tierRows.forEach(row => {
      if (tierDistribution[row.final_tier] !== undefined) {
        tierDistribution[row.final_tier] = row.count;
      }
    });

    const atRiskCount = (tierDistribution.High || 0) + (tierDistribution.Critical || 0);
    const atRiskPct = totalStudents > 0 ? Math.round((atRiskCount / totalStudents) * 1000) / 10 : 0;
    const criticalCount = tierDistribution.Critical || 0;

    const avgAttendanceRow = db.prepare('SELECT AVG(attendance_percent) as avg_att FROM attendance_records').get();
    const avgAttendance = avgAttendanceRow && avgAttendanceRow.avg_att ? Math.round(avgAttendanceRow.avg_att * 10) / 10 : 0;

    // Top 10 critical students
    const criticalStudents = db.prepare(`
      SELECT 
        s.student_id,
        s.name,
        s.branch,
        s.semester,
        s.guardian_phone,
        m.name as mentor_name,
        r.final_score,
        r.final_tier,
        r.rule_score,
        r.ml_score,
        r.trend_direction,
        r.breakdown_json,
        (SELECT AVG(attendance_percent) FROM attendance_records WHERE student_id = s.student_id) AS avg_attendance,
        (SELECT COUNT(*) FROM attempt_history WHERE student_id = s.student_id AND status = 'Fail') AS active_backlogs,
        (SELECT MAX(days_overdue) FROM fee_records WHERE student_id = s.student_id AND status != 'Paid') AS max_fee_overdue,
        (SELECT status FROM counselling_logs WHERE student_id = s.student_id ORDER BY id DESC LIMIT 1) AS counselling_status
      FROM students s
      LEFT JOIN mentors m ON s.mentor_id = m.id
      JOIN risk_scores r ON r.id = (
        SELECT id FROM risk_scores WHERE student_id = s.student_id ORDER BY id DESC LIMIT 1
      )
      ORDER BY r.final_score DESC, active_backlogs DESC
      LIMIT 10
    `).all();

    const parsedCritical = criticalStudents.map(s => ({
      ...s,
      avg_attendance: s.avg_attendance ? Math.round(s.avg_attendance * 10) / 10 : 0,
      active_backlogs: s.active_backlogs || 0,
      max_fee_overdue: s.max_fee_overdue || 0,
      breakdown: s.breakdown_json ? JSON.parse(s.breakdown_json) : null
    }));

    // Scatter plot dataset: Attendance vs Final Risk Score
    const scatterData = db.prepare(`
      SELECT 
        s.student_id,
        s.name,
        s.branch,
        r.final_score,
        r.final_tier,
        (SELECT AVG(attendance_percent) FROM attendance_records WHERE student_id = s.student_id) as attendance
      FROM students s
      JOIN risk_scores r ON r.id = (
        SELECT id FROM risk_scores WHERE student_id = s.student_id ORDER BY id DESC LIMIT 1
      )
      LIMIT 150
    `).all().map(item => ({
      studentId: item.student_id,
      name: item.name,
      branch: item.branch,
      riskScore: item.final_score,
      attendance: item.attendance ? Math.round(item.attendance * 10) / 10 : 0,
      tier: item.final_tier
    }));

    // Branch Breakdown
    const branchBreakdown = db.prepare(`
      SELECT 
        s.branch,
        COUNT(*) as total,
        SUM(CASE WHEN r.final_tier IN ('High', 'Critical') THEN 1 ELSE 0 END) as at_risk,
        SUM(CASE WHEN r.final_tier = 'Critical' THEN 1 ELSE 0 END) as critical,
        AVG(r.final_score) as avg_risk_score
      FROM students s
      JOIN risk_scores r ON r.id = (
        SELECT id FROM risk_scores WHERE student_id = s.student_id ORDER BY id DESC LIMIT 1
      )
      GROUP BY s.branch
    `).all().map(b => ({
      branch: b.branch,
      total: b.total,
      atRisk: b.at_risk || 0,
      critical: b.critical || 0,
      avgRiskScore: Math.round((b.avg_risk_score || 0) * 10) / 10
    }));

    // Recent Notifications
    const recentNotifications = db.prepare(`
      SELECT n.*, s.name as student_name, s.branch 
      FROM notifications n
      JOIN students s ON n.student_id = s.student_id
      ORDER BY n.id DESC
      LIMIT 5
    `).all();

    return res.json({
      kpis: {
        totalStudents,
        atRiskCount,
        atRiskPct,
        criticalCount,
        avgAttendance
      },
      tierDistribution,
      criticalStudents: parsedCritical,
      scatterData,
      branchBreakdown,
      recentNotifications
    });
  } catch (error) {
    console.error('Error in dashboard KPIs:', error);
    return res.status(500).json({ error: 'Failed to fetch dashboard KPIs' });
  }
});

module.exports = router;
