const express = require('express');
const router = express.Router();
const { 
  getSupabaseConfig, 
  updateSupabaseConfig, 
  testConnection, 
  syncAllDataToSupabase 
} = require('../supabase');

// GET /api/supabase/status - Check connection status
router.get('/status', async (req, res) => {
  try {
    const config = getSupabaseConfig();
    const testResult = await testConnection();
    res.json({
      configured: !!(config.url && config.key),
      url: config.url ? `${config.url.substring(0, 20)}...` : '',
      testResult
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/supabase/config - Save credentials
router.post('/config', async (req, res) => {
  try {
    const { url, key } = req.body;
    if (!url || !key) {
      return res.status(400).json({ error: 'Supabase URL and API Key are required' });
    }
    updateSupabaseConfig(url, key);
    const testResult = await testConnection();
    res.json({
      success: true,
      message: 'Supabase configuration saved.',
      testResult
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/supabase/sync - Sync local SQLite to Supabase
router.post('/sync', async (req, res) => {
  try {
    const result = await syncAllDataToSupabase();
    res.json(result);
  } catch (err) {
    console.error('Supabase sync error:', err);
    res.status(500).json({ error: err.message || 'Failed to sync to Supabase' });
  }
});

module.exports = router;
