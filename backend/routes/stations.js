// ===== routes/stations.js =====
const express = require('express');
const router = express.Router();
const { getNearby, getById, createStation, updateStation } = require('../controllers/stationController');
const { protect, adminOnly } = require('../middleware/auth');

router.get('/nearby', getNearby);
router.get('/:id',    getById);
router.post('/',      protect, adminOnly, createStation);
router.put('/:id',    protect, adminOnly, updateStation);

module.exports = router;