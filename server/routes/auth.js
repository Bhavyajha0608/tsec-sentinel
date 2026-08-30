const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { queryOne } = require('../db');

const JWT_SECRET = process.env.JWT_SECRET || 'tsec_sentinel_super_secret_key_2026';

router.post('/login', (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({ error: 'Username and password are required' });
  }

  const user = queryOne('SELECT * FROM users WHERE username = ?', [username.toLowerCase().trim()]);
  if (!user) {
    return res.status(401).json({ error: 'Invalid credentials. Use demo accounts: admin / admin123 or mentor / mentor123' });
  }

  const isMatch = bcrypt.compareSync(password, user.password_hash);
  if (!isMatch) {
    return res.status(401).json({ error: 'Invalid password. Try admin123 or mentor123' });
  }

  const token = jwt.sign(
    { id: user.id, username: user.username, role: user.role, name: user.name, branch: user.branch },
    JWT_SECRET,
    { expiresIn: '7d' }
  );

  res.json({
    token,
    user: {
      id: user.id,
      username: user.username,
      role: user.role,
      name: user.name,
      email: user.email,
      branch: user.branch,
      avatar: user.avatar
    }
  });
});

router.get('/me', (req, res) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    const user = queryOne('SELECT id, username, role, name, email, branch, avatar FROM users WHERE id = ?', [decoded.id]);
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json({ user });
  } catch (err) {
    return res.status(401).json({ error: 'Invalid or expired session token' });
  }
});

module.exports = router;
