// ===== controllers/sessionController.js =====
const { Session, Station, User } = require('../config/models');

// POST /api/sessions/start
exports.startSession = async (req, res) => {
  try {
    const { station_id } = req.body;
    const userId = req.user.id;

    const station = await Station.findById(station_id);
    if (!station) return res.status(404).json({ message: 'Station not found' });

    // Check if user already has active session
    const existing = await Session.findOne({ user_id: userId, status: 'active' });
    if (existing) return res.status(400).json({ message: 'You already have an active session' });

    // Check slots available
    const activeCount = await Session.countDocuments({ station_id, status: 'active' });
    if (activeCount >= station.slots)
      return res.status(400).json({ message: 'No slots available at this station' });

    const session = await Session.create({
      user_id: userId,
      station_id,
      start_time: new Date(),
      status: 'active',
      rate_per_hour: station.rate_per_hour
    });

    res.status(201).json({ message: 'Session started', session });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// POST /api/sessions/end/:id
exports.endSession = async (req, res) => {
  try {
    const session = await Session.findById(req.params.id);
    if (!session) return res.status(404).json({ message: 'Session not found' });
    if (session.user_id.toString() !== req.user.id && req.user.role !== 'admin')
      return res.status(403).json({ message: 'Not authorized' });

    const end = new Date();
    const durationHrs = (end - session.start_time) / (1000 * 60 * 60);
    const totalCost = Math.round(durationHrs * session.rate_per_hour);
    const energyKwh = Math.round(durationHrs * 22 * 10) / 10; // estimated

    session.end_time = end;
    session.status = 'completed';
    session.duration_hours = Math.round(durationHrs * 100) / 100;
    session.total_cost = totalCost;
    session.energy_kwh = energyKwh;
    await session.save();

    res.json({ message: 'Session ended', session, totalCost, energyKwh });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/sessions/active  (admin)
exports.getActive = async (req, res) => {
  try {
    const sessions = await Session.find({ status: 'active' })
      .populate('user_id', 'name email vehicle')
      .populate('station_id', 'name address rate_per_hour');

    const result = sessions.map(s => {
      const durationHrs = (Date.now() - s.start_time) / (1000 * 60 * 60);
      return {
        id: s._id,
        user: s.user_id?.name,
        email: s.user_id?.email,
        vehicle: s.user_id?.vehicle,
        station: s.station_id?.name,
        start: new Date(s.start_time).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
        cost: `₹${Math.round(durationHrs * s.rate_per_hour)}`
      };
    });

    res.json({ sessions: result });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/sessions/history  (admin)
exports.getHistory = async (req, res) => {
  try {
    const sessions = await Session.find({ status: 'completed' })
      .sort({ end_time: -1 })
      .limit(50)
      .populate('user_id', 'name')
      .populate('station_id', 'name');

    const result = sessions.map(s => ({
      id: s._id,
      user: s.user_id?.name,
      station: s.station_id?.name,
      start: new Date(s.start_time).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
      end: new Date(s.end_time).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
      duration: `${Math.floor(s.duration_hours)}h ${Math.round((s.duration_hours % 1) * 60)}m`,
      energy: `${s.energy_kwh} kWh`,
      amount: `₹${s.total_cost}`,
      status: s.status
    }));

    res.json({ sessions: result });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/sessions/my-history  (user)
exports.getUserHistory = async (req, res) => {
  try {
    const sessions = await Session.find({ user_id: req.user.id })
      .sort({ start_time: -1 })
      .populate('station_id', 'name address');

    res.json({ sessions });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};