// ===== controllers/userController.js =====
const { User } = require('../config/models');

// GET /api/users  (admin)
exports.getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    const result = users.map(u => ({
      id: u._id,
      name: u.name,
      email: u.email,
      phone: u.phone,
      vehicle: u.vehicle || '—',
      role: u.role,
      sessions: u.session_count || 0,
      joined: u.createdAt?.toLocaleDateString('en-IN')
    }));
    res.json({ users: result });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/users/:id
exports.getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json({ user });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// PUT /api/users/:id
exports.updateUser = async (req, res) => {
  try {
    // Only allow updating own profile (unless admin)
    if (req.user.id !== req.params.id && req.user.role !== 'admin')
      return res.status(403).json({ message: 'Not authorized' });

    const { name, phone, vehicle } = req.body;
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { name, phone, vehicle },
      { new: true }
    ).select('-password');

    res.json({ user });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};