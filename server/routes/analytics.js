const express = require('express');
const router = express.Router();
const { query, queryOne } = require('../db');

// GET /api/analytics/overview - KPIs and institute summary
router.get('/overview', (req, res) => {
  try {
    const totalStudents = queryOne('SELECT COUNT(*) as count FROM students').count;
    
    const tierCounts = query(`
      SELECT final_tier, COUNT(*) as count 
      FROM risk_scores 
      GROUP BY final_tier
    `);

    const tiers = { Low: 0, Medium: 0, High: 0, Critical: 0 };
    tierCounts.forEach(t => {
      if (tiers[t.final_tier] !== undefined) {
        tiers[t.final_tier] = t.count;
      }
    });

    const atRiskCount = (tiers.High || 0) + (tiers.Critical || 0);
    const atRiskPercentage = totalStudents > 0 ? Math.round((atRiskCount / totalStudents) * 1000) / 10 : 0;

    const avgAttendanceRow = queryOne('SELECT AVG(attendance_percent) as avg FROM attendance_records');
    const avgAttendance = avgAttendanceRow && avgAttendanceRow.avg ? Math.round(avgAttendanceRow.avg * 10) / 10 : 84.5;

    const overdueFeesRow = queryOne('SELECT SUM(amount_due) as total, COUNT(*) as count FROM fee_records WHERE paid_date IS NULL AND days_overdue > 0');
    const totalOverdueFees = overdueFeesRow && overdueFeesRow.total ? overdueFeesRow.total : 0;

    const totalBacklogsRow = queryOne("SELECT COUNT(*) as count FROM attempt_history WHERE status IN ('Fail', 'Pending')");
    const totalActiveBacklogs = totalBacklogsRow ? totalBacklogsRow.count : 0;

    const counsellingCounts = query(`
      SELECT status, COUNT(*) as count 
      FROM counselling_logs 
      GROUP BY status
    `);

    const notificationsSentCount = queryOne('SELECT COUNT(*) as count FROM notifications').count;

    res.json({
      totalStudents,
      tiers,
      atRiskCount,
      atRiskPercentage,
      avgAttendance,
      totalOverdueFees,
      totalActiveBacklogs,
      counsellingCounts,
      notificationsSentCount
    });
  } catch (err) {
    console.error('Error fetching analytics overview:', err);
    res.status(500).json({ error: 'Failed to fetch analytics overview' });
  }
});

// GET /api/analytics/branch-breakdown - Branch risk distribution
router.get('/branch-breakdown', (req, res) => {
  try {
    const branches = query(`
      SELECT 
        s.branch,
        COUNT(s.student_id) as total_students,
        AVG(r.final_score) as avg_risk_score,
        AVG(r.rule_score) as avg_rule_score,
        AVG(r.ml_score) as avg_ml_score,
        SUM(CASE WHEN r.final_tier = 'Critical' THEN 1 ELSE 0 END) as critical_count,
        SUM(CASE WHEN r.final_tier = 'High' THEN 1 ELSE 0 END) as high_count,
        SUM(CASE WHEN r.final_tier = 'Medium' THEN 1 ELSE 0 END) as medium_count,
        SUM(CASE WHEN r.final_tier = 'Low' THEN 1 ELSE 0 END) as low_count,
        (SELECT AVG(attendance_percent) FROM attendance_records ar JOIN students s2 ON ar.student_id = s2.student_id WHERE s2.branch = s.branch) as branch_avg_attendance
      FROM students s
      LEFT JOIN risk_scores r ON s.student_id = r.student_id
      GROUP BY s.branch
    `);

    const formatted = branches.map(b => ({
      branch: b.branch,
      totalStudents: b.total_students,
      avgRiskScore: Math.round((b.avg_risk_score || 0) * 10) / 10,
      avgRuleScore: Math.round((b.avg_rule_score || 0) * 10) / 10,
      avgMlScore: Math.round((b.avg_ml_score || 0) * 10) / 10,
      avgAttendance: Math.round((b.branch_avg_attendance || 85) * 10) / 10,
      critical: b.critical_count || 0,
      high: b.high_count || 0,
      medium: b.medium_count || 0,
      low: b.low_count || 0
    }));

    res.json(formatted);
  } catch (err) {
    console.error('Error fetching branch breakdown:', err);
    res.status(500).json({ error: 'Failed to fetch branch analytics' });
  }
});

// GET /api/analytics/semester-breakdown - Semester risk distribution
router.get('/semester-breakdown', (req, res) => {
  try {
    const semesters = query(`
      SELECT 
        s.semester,
        COUNT(s.student_id) as total_students,
        AVG(r.final_score) as avg_risk_score,
        SUM(CASE WHEN r.final_tier = 'Critical' THEN 1 ELSE 0 END) as critical_count,
        SUM(CASE WHEN r.final_tier = 'High' THEN 1 ELSE 0 END) as high_count,
        SUM(CASE WHEN r.final_tier = 'Medium' THEN 1 ELSE 0 END) as medium_count,
        SUM(CASE WHEN r.final_tier = 'Low' THEN 1 ELSE 0 END) as low_count
      FROM students s
      LEFT JOIN risk_scores r ON s.student_id = r.student_id
      GROUP BY s.semester
      ORDER BY s.semester ASC
    `);

    res.json(semesters);
  } catch (err) {
    console.error('Error fetching semester breakdown:', err);
    res.status(500).json({ error: 'Failed to fetch semester analytics' });
  }
});

// GET /api/analytics/monthly-attendance - Month by month institute average
router.get('/monthly-attendance', (req, res) => {
  try {
    const monthly = query(`
      SELECT 
        month,
        AVG(attendance_percent) as avg_attendance,
        MIN(attendance_percent) as min_attendance,
        MAX(attendance_percent) as max_attendance
      FROM attendance_records
      GROUP BY month
      ORDER BY MIN(id) ASC
    `);

    res.json(monthly.map(m => ({
      month: m.month,
      avgAttendance: Math.round(m.avg_attendance * 10) / 10,
      minAttendance: m.min_attendance,
      maxAttendance: m.max_attendance
    })));
  } catch (err) {
    console.error('Error fetching monthly attendance:', err);
    res.status(500).json({ error: 'Failed to fetch monthly attendance' });
  }
});

// GET /api/analytics/critical-watchlist - Top critical students needing attention
router.get('/critical-watchlist', (req, res) => {
  try {
    const criticalList = query(`
      SELECT 
        s.student_id,
        s.name,
        s.branch,
        s.semester,
        s.guardian_phone,
        m.name as mentor_name,
        r.final_score,
        r.rule_score,
        r.ml_score,
        r.final_tier,
        r.breakdown_json,
        (SELECT AVG(attendance_percent) FROM attendance_records WHERE student_id = s.student_id) as avg_attendance,
        (SELECT COUNT(*) FROM attempt_history WHERE student_id = s.student_id AND status IN ('Fail', 'Pending')) as active_backlogs,
        (SELECT COALESCE(SUM(amount_due), 0) FROM fee_records WHERE student_id = s.student_id AND paid_date IS NULL) as unpaid_fees,
        (SELECT status FROM counselling_logs WHERE student_id = s.student_id ORDER BY timestamp DESC LIMIT 1) as counselling_status
      FROM students s
      JOIN risk_scores r ON s.student_id = r.student_id
      LEFT JOIN mentors m ON s.mentor_id = m.id
      WHERE r.final_tier IN ('Critical', 'High')
      ORDER BY r.final_score DESC
      LIMIT 10
    `);

    const formatted = criticalList.map(st => {
      let breakdown = {};
      try {
        if (st.breakdown_json) breakdown = JSON.parse(st.breakdown_json);
      } catch (e) {}
      return {
        ...st,
        avg_attendance: Math.round((st.avg_attendance || 50) * 10) / 10,
        counselling_status: st.counselling_status || 'Uncontacted',
        breakdown
      };
    });

    res.json(formatted);
  } catch (err) {
    console.error('Error fetching critical watchlist:', err);
    res.status(500).json({ error: 'Failed to fetch critical watchlist' });
  }
});

module.exports = router;
