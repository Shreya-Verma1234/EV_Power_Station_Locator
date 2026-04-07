// ===== routes/users.js =====
const express = require('express');
const router = express.Router();
const { getAllUsers, getUserById, updateUser } = require('../controllers/userController');
const { protect, adminOnly } = require('../middleware/auth');

router.get('/',     protect, adminOnly, getAllUsers);
router.get('/:id',  protect, adminOnly, getUserById);
router.put('/:id',  protect, updateUser);

module.exports = router;