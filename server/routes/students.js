const express = require('express');
const router = express.Router();
const { query, queryOne } = require('../db');
const { getStudentData } = require('../riskEngine');

// GET /api/students - List students with search, filters, sorting, and pagination
router.get('/', (req, res) => {
  try {
    const {
      branch,
      semester,
      tier,
      mentor_id,
      search,
      sortBy = 'final_score',
      sortOrder = 'desc',
      page = 1,
      limit = 50
    } = req.query;

    let sql = `
      SELECT 
        s.student_id,
        s.name,
        s.branch,
        s.semester,
        s.mentor_id,
        s.guardian_name,
        s.guardian_email,
        s.guardian_phone,
        m.name as mentor_name,
        r.final_score,
        r.rule_score,
        r.ml_score,
        r.final_tier,
        r.breakdown_json,
        r.computed_date,
        (SELECT AVG(attendance_percent) FROM attendance_records WHERE student_id = s.student_id) as avg_attendance,
        (SELECT COUNT(*) FROM attempt_history WHERE student_id = s.student_id AND status IN ('Fail', 'Pending')) as active_backlogs,
        (SELECT COALESCE(SUM(amount_due), 0) FROM fee_records WHERE student_id = s.student_id AND paid_date IS NULL) as unpaid_fees,
        (SELECT MAX(days_overdue) FROM fee_records WHERE student_id = s.student_id AND paid_date IS NULL) as max_overdue_days,
        (SELECT status FROM counselling_logs WHERE student_id = s.student_id ORDER BY timestamp DESC LIMIT 1) as counselling_status
      FROM students s
      LEFT JOIN risk_scores r ON s.student_id = r.student_id
      LEFT JOIN mentors m ON s.mentor_id = m.id
      WHERE 1=1
    `;

    const params = [];

    if (branch && branch !== 'all') {
      sql += ' AND s.branch = ?';
      params.push(branch);
    }

    if (semester && semester !== 'all') {
      sql += ' AND s.semester = ?';
      params.push(Number(semester));
    }

    if (tier && tier !== 'all') {
      sql += ' AND r.final_tier = ?';
      params.push(tier);
    }

    if (mentor_id && mentor_id !== 'all') {
      sql += ' AND s.mentor_id = ?';
      params.push(mentor_id);
    }

    if (search && search.trim()) {
      const searchTerm = `%${search.trim()}%`;
      sql += ' AND (s.name LIKE ? OR s.student_id LIKE ? OR s.guardian_name LIKE ?)';
      params.push(searchTerm, searchTerm, searchTerm);
    }

    // Sorting
    const validSortCols = {
      final_score: 'r.final_score',
      rule_score: 'r.rule_score',
      ml_score: 'r.ml_score',
      name: 's.name',
      student_id: 's.student_id',
      avg_attendance: 'avg_attendance',
      active_backlogs: 'active_backlogs',
      unpaid_fees: 'unpaid_fees'
    };

    const sortCol = validSortCols[sortBy] || 'r.final_score';
    const order = sortOrder.toLowerCase() === 'asc' ? 'ASC' : 'DESC';
    sql += ` ORDER BY ${sortCol} ${order}`;

    const allMatching = query(sql, params);
    const total = allMatching.length;

    // Apply pagination
    const pageNum = Math.max(1, parseInt(page));
    const pageSize = Math.max(1, parseInt(limit));
    const offset = (pageNum - 1) * pageSize;
    const paginated = allMatching.slice(offset, offset + pageSize);

    // Format results
    const formatted = paginated.map(row => {
      let breakdown = {};
      try {
        if (row.breakdown_json) breakdown = JSON.parse(row.breakdown_json);
      } catch (e) {}

      return {
        ...row,
        avg_attendance: row.avg_attendance ? Math.round(row.avg_attendance * 10) / 10 : 85,
        active_backlogs: row.active_backlogs || 0,
        unpaid_fees: row.unpaid_fees || 0,
        max_overdue_days: row.max_overdue_days || 0,
        counselling_status: row.counselling_status || 'Uncontacted',
        breakdown
      };
    });

    res.json({
      students: formatted,
      total,
      page: pageNum,
      limit: pageSize,
      totalPages: Math.ceil(total / pageSize)
    });
  } catch (err) {
    console.error('Error fetching students:', err);
    res.status(500).json({ error: 'Failed to fetch students list' });
  }
});

// GET /api/students/:id - Deep student profile with all related records
router.get('/:id', (req, res) => {
  try {
    const studentId = req.params.id;
    const studentData = getStudentData(studentId);

    if (!studentData || !studentData.student) {
      return res.status(404).json({ error: `Student with ID ${studentId} not found` });
    }

    const riskScore = queryOne('SELECT * FROM risk_scores WHERE student_id = ?', [studentId]);
    let breakdown = {};
    if (riskScore && riskScore.breakdown_json) {
      try {
        breakdown = JSON.parse(riskScore.breakdown_json);
      } catch (e) {}
    }

    const counsellingLogs = query(
      'SELECT * FROM counselling_logs WHERE student_id = ? ORDER BY timestamp DESC',
      [studentId]
    );

    const notifications = query(
      'SELECT * FROM notifications WHERE student_id = ? ORDER BY sent_at DESC',
      [studentId]
    );

    res.json({
      student: studentData.student,
      mentor: studentData.mentor,
      riskScore: riskScore ? {
        ...riskScore,
        breakdown
      } : null,
      attendanceRecords: studentData.attendanceRecords,
      marksRecords: studentData.marksRecords,
      attemptHistory: studentData.attemptHistory,
      feeRecords: studentData.feeRecords,
      counsellingLogs,
      notifications
    });
  } catch (err) {
    console.error('Error fetching student details:', err);
    res.status(500).json({ error: 'Failed to load student details' });
  }
});

module.exports = router;
