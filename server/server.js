const express = require('express');
const cors = require('cors');
const path = require('path');
const { initDB } = require('./db');

const authRoutes = require('./routes/auth');
const studentRoutes = require('./routes/students');
const uploadRoutes = require('./routes/upload');
const riskRoutes = require('./routes/risk');
const ruleConfigRoutes = require('./routes/ruleConfig');
const counsellingRoutes = require('./routes/counselling');
const notificationRoutes = require('./routes/notifications');
const analyticsRoutes = require('./routes/analytics');
const sampleDataRoutes = require('./routes/sampleData');
const seedRoutes = require('./routes/seed');
const supabaseRoutes = require('./routes/supabase');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Health Check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'online',
    app: 'TSEC Sentinel',
    version: '2.0.0',
    timestamp: new Date().toISOString()
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/students', studentRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/risk', riskRoutes);
app.use('/api/rule-config', ruleConfigRoutes);
app.use('/api/counselling-logs', counsellingRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/samples', sampleDataRoutes);
app.use('/api/seed', seedRoutes);
app.use('/api/supabase', supabaseRoutes);

// Serve static client assets in production if built
const clientDist = path.join(__dirname, '..', 'client', 'dist');
app.use(express.static(clientDist));

app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api')) {
    return next();
  }
  const indexHtml = path.join(clientDist, 'index.html');
  res.sendFile(indexHtml, (err) => {
    if (err) {
      res.status(200).send(`
        <!DOCTYPE html>
        <html>
        <head><title>TSEC Sentinel API</title></head>
        <body style="font-family: sans-serif; padding: 40px; background: #0f172a; color: #f8fafc;">
          <h1>🛡️ TSEC Sentinel API Server</h1>
          <p>Backend is active on port ${PORT}. Client is running on Vite dev server or awaiting build.</p>
          <p><a style="color: #0fa3a3;" href="/api/health">Check API Health</a></p>
        </body>
        </html>
      `);
    }
  });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('Unhandled server error:', err);
  res.status(500).json({ error: err.message || 'Internal server error' });
});

async function startServer() {
  try {
    await initDB();
    console.log('✓ SQLite database initialized successfully');
    
    app.listen(PORT, () => {
      console.log(`🚀 TSEC Sentinel server running on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('Failed to start server:', err);
    process.exit(1);
  }
}

startServer();
