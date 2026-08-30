const express = require('express');
const router = express.Router();
const { query, queryOne, run } = require('../db');

// GET /api/counselling-logs - Get logs with filters
router.get('/', (req, res) => {
  try {
    const { student_id, mentor_id, status } = req.query;
    let sql = `
      SELECT 
        c.*,
        s.name as student_name,
        s.branch as student_branch,
        s.semester as student_semester,
        r.final_tier,
        r.final_score
      FROM counselling_logs c
      JOIN students s ON c.student_id = s.student_id
      LEFT JOIN risk_scores r ON s.student_id = r.student_id
      WHERE 1=1
    `;
    const params = [];

    if (student_id) {
      sql += ' AND c.student_id = ?';
      params.push(student_id);
    }
    if (mentor_id) {
      sql += ' AND c.mentor_id = ?';
      params.push(mentor_id);
    }
    if (status) {
      sql += ' AND c.status = ?';
      params.push(status);
    }

    sql += ' ORDER BY c.timestamp DESC';
    const logs = query(sql, params);
    res.json(logs);
  } catch (err) {
    console.error('Error fetching counselling logs:', err);
    res.status(500).json({ error: 'Failed to fetch counselling logs' });
  }
});

// POST /api/counselling-logs - Add a new counselling note
router.post('/', (req, res) => {
  try {
    const { student_id, mentor_id, mentor_name, note, status = 'Contacted', action_plan } = req.body;

    if (!student_id || !note) {
      return res.status(400).json({ error: 'Student ID and note content are required' });
    }

    const student = queryOne('SELECT name, mentor_id FROM students WHERE student_id = ?', [student_id]);
    if (!student) {
      return res.status(404).json({ error: 'Student not found' });
    }

    let finalMentorName = mentor_name;
    let finalMentorId = mentor_id || student.mentor_id;

    if (!finalMentorName && finalMentorId) {
      const mentor = queryOne('SELECT name FROM mentors WHERE id = ?', [finalMentorId]);
      if (mentor) finalMentorName = mentor.name;
    }

    run(`
      INSERT INTO counselling_logs (student_id, mentor_id, mentor_name, note, status, action_plan, timestamp)
      VALUES (?, ?, ?, ?, ?, ?, datetime('now'))
    `, [
      student_id,
      finalMentorId || 'M_CS1',
      finalMentorName || 'Academic Mentor',
      note,
      status,
      action_plan || 'Regular follow-up scheduled'
    ]);

    const newLog = queryOne('SELECT * FROM counselling_logs WHERE student_id = ? ORDER BY id DESC LIMIT 1', [student_id]);
    res.status(201).json({
      success: true,
      message: 'Counselling record logged successfully',
      log: newLog
    });
  } catch (err) {
    console.error('Error adding counselling log:', err);
    res.status(500).json({ error: 'Failed to record counselling log' });
  }
});

// PUT /api/counselling-logs/:id - Update existing log status/note
router.put('/:id', (req, res) => {
  try {
    const { id } = req.params;
    const { note, status, action_plan } = req.body;

    const existing = queryOne('SELECT * FROM counselling_logs WHERE id = ?', [id]);
    if (!existing) {
      return res.status(404).json({ error: 'Counselling log not found' });
    }

    run(`
      UPDATE counselling_logs
      SET note = COALESCE(?, note),
          status = COALESCE(?, status),
          action_plan = COALESCE(?, action_plan)
      WHERE id = ?
    `, [note, status, action_plan, id]);

    const updated = queryOne('SELECT * FROM counselling_logs WHERE id = ?', [id]);
    res.json({ success: true, log: updated });
  } catch (err) {
    console.error('Error updating counselling log:', err);
    res.status(500).json({ error: 'Failed to update counselling log' });
  }
});

module.exports = router;
