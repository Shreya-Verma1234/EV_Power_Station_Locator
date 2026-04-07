// ===== routes/sessions.js =====
const express = require('express');
const router = express.Router();
const { startSession, endSession, getActive, getHistory, getUserHistory } = require('../controllers/sessionController');
const { protect, adminOnly } = require('../middleware/auth');

router.post('/start',       protect, startSession);
router.post('/end/:id',     protect, endSession);
router.get('/active',       protect, adminOnly, getActive);
router.get('/history',      protect, adminOnly, getHistory);
router.get('/my-history',   protect, getUserHistory);

module.exports = router;