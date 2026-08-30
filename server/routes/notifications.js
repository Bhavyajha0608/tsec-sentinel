const express = require('express');
const router = express.Router();
const { query, queryOne, run } = require('../db');

// GET /api/notifications - List alerts
router.get('/', (req, res) => {
  try {
    const { recipient_type, channel, status, student_id } = req.query;
    let sql = `
      SELECT 
        n.*,
        s.name as current_student_name,
        s.branch,
        s.semester,
        r.final_tier,
        r.final_score
      FROM notifications n
      JOIN students s ON n.student_id = s.student_id
      LEFT JOIN risk_scores r ON s.student_id = r.student_id
      WHERE 1=1
    `;
    const params = [];

    if (recipient_type && recipient_type !== 'all') {
      sql += ' AND n.recipient_type = ?';
      params.push(recipient_type);
    }
    if (channel && channel !== 'all') {
      sql += ' AND n.channel = ?';
      params.push(channel);
    }
    if (status && status !== 'all') {
      sql += ' AND n.status = ?';
      params.push(status);
    }
    if (student_id) {
      sql += ' AND n.student_id = ?';
      params.push(student_id);
    }

    sql += ' ORDER BY n.sent_at DESC';
    const list = query(sql, params);
    res.json(list);
  } catch (err) {
    console.error('Error fetching notifications:', err);
    res.status(500).json({ error: 'Failed to fetch notifications feed' });
  }
});

// PUT /api/notifications/:id/action - Mark notification as actioned
router.put('/:id/action', (req, res) => {
  try {
    const { id } = req.params;
    run('UPDATE notifications SET status = "Actioned" WHERE id = ?', [id]);
    const updated = queryOne('SELECT * FROM notifications WHERE id = ?', [id]);
    res.json({ success: true, notification: updated });
  } catch (err) {
    console.error('Error updating notification:', err);
    res.status(500).json({ error: 'Failed to update notification status' });
  }
});

// POST /api/notifications/resend - Resend an alert
router.post('/resend', (req, res) => {
  try {
    const { notification_id } = req.body;
    const original = queryOne('SELECT * FROM notifications WHERE id = ?', [notification_id]);
    if (!original) {
      return res.status(404).json({ error: 'Original notification not found' });
    }

    run(`
      INSERT INTO notifications (
        student_id, student_name, recipient_type, channel, recipient_contact, message, message_hi, trigger_reason, status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'Delivered')
    `, [
      original.student_id,
      original.student_name,
      original.recipient_type,
      original.channel,
      original.recipient_contact,
      original.message,
      original.message_hi,
      `Resent Alert: ${original.trigger_reason || 'Academic Support Warning'}`
    ]);

    const newAlert = queryOne('SELECT * FROM notifications WHERE student_id = ? ORDER BY id DESC LIMIT 1', [original.student_id]);
    res.json({
      success: true,
      message: `Alert successfully dispatched to ${original.recipient_type} (${original.recipient_contact})`,
      notification: newAlert
    });
  } catch (err) {
    console.error('Error resending alert:', err);
    res.status(500).json({ error: 'Failed to resend alert' });
  }
});

// POST /api/notifications/custom - Dispatch custom notification
router.post('/custom', (req, res) => {
  try {
    const { student_id, recipient_type, channel, recipient_contact, message, message_hi } = req.body;
    if (!student_id || !recipient_type || !message) {
      return res.status(400).json({ error: 'Student ID, recipient type, and message are required' });
    }

    const student = queryOne('SELECT name FROM students WHERE student_id = ?', [student_id]);
    const studentName = student ? student.name : `Student ${student_id}`;

    run(`
      INSERT INTO notifications (
        student_id, student_name, recipient_type, channel, recipient_contact, message, message_hi, trigger_reason, status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, 'Manual Mentor Notification', 'Delivered')
    `, [
      student_id,
      studentName,
      recipient_type,
      channel || 'Email',
      recipient_contact || 'Registered contact',
      message,
      message_hi || null
    ]);

    const created = queryOne('SELECT * FROM notifications WHERE student_id = ? ORDER BY id DESC LIMIT 1', [student_id]);
    res.status(201).json({
      success: true,
      message: `Notification sent to ${recipient_type}`,
      notification: created
    });
  } catch (err) {
    console.error('Error creating custom notification:', err);
    res.status(500).json({ error: 'Failed to dispatch custom notification' });
  }
});

module.exports = router;
