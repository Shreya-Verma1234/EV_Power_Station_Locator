// ===== VOLTMAP BACKEND — server.js =====
/*require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');

const authRoutes     = require('./routes/auth');
const stationRoutes  = require('./routes/stations');
const sessionRoutes  = require('./routes/sessions');
const userRoutes     = require('./routes/users');

const app = express();

// ── Middleware ──────────────────────────────────────────
app.use(cors({ origin: '*' }));
app.use(express.json());

// ── Request logger ──────────────────────────────────────
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});

// ── Routes ───────────────────────────────────────────────
app.use('/api/auth',     authRoutes);
app.use('/api/stations', stationRoutes);
app.use('/api/sessions', sessionRoutes);
app.use('/api/users',    userRoutes);

app.get('/api/health', (req, res) => res.json({ status: 'ok', time: new Date() }));

// ── DB + Start ────────────────────────────────────────────
const PORT   = process.env.PORT || 5000;
const MONGO  = process.env.MONGO_URI || 'mongodb://localhost:27017/voltmap';

mongoose.connect(MONGO)
  .then(() => {
    console.log('✅ MongoDB connected');
    app.listen(PORT, () => console.log(`⚡ VoltMap API running on http://localhost:${PORT}`));
  })
  .catch(err => {
    console.error('❌ MongoDB connection failed:', err.message);
    // Start server anyway for demo
    app.listen(PORT, () => console.log(`⚡ VoltMap API (no DB) on http://localhost:${PORT}`));
  });
  */

  // ===== VOLTMAP BACKEND — server.js =====

console.log("🚀 Starting VoltMap server...");

require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');

const app = express();

// ── Middleware ──────────────────────────
app.use(cors({ origin: '*' }));
app.use(express.json());

// ── Test Route ──────────────────────────
app.get('/', (req, res) => {
  res.send("🔥 VoltMap Backend is Running!");
});

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', time: new Date() });
});

// ── Start Server FIRST (important) ──────
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`⚡ Server running on http://localhost:${PORT}`);
});

// ── MongoDB Connection (optional) ───────
const MONGO = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/voltmap';

mongoose.connect(MONGO)
  .then(() => console.log('✅ MongoDB connected'))
  .catch(err => console.log('❌ MongoDB failed:', err.message));