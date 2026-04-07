// ===== controllers/stationController.js =====
const { Station, Session } = require('../config/models');

// Haversine distance in km
function haversine(lat1, lng1, lat2, lng2) {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;
  const a = Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

// GET /api/stations/nearby?lat=28.67&lng=77.45&radius=10
exports.getNearby = async (req, res) => {
  try {
    const { lat, lng, radius = 10 } = req.query;
    const stations = await Station.find({ is_active: true });

    // Attach distance and active users
    const enriched = await Promise.all(stations.map(async st => {
      const dist = haversine(+lat, +lng, st.lat, st.lng);
      if (dist > +radius) return null;

      const activeSessions = await Session.find({ station_id: st._id, status: 'active' })
        .populate('user_id', 'name vehicle');

      const users = activeSessions.map(s => ({
        name: s.user_id?.name || 'Anonymous',
        vehicle: s.user_id?.vehicle || 'EV',
        since: new Date(s.start_time).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })
      }));

      const slots_free = Math.max(0, st.slots - activeSessions.length);

      return {
        id: st._id,
        name: st.name,
        address: st.address,
        lat: st.lat,
        lng: st.lng,
        status: slots_free > 0 ? 'available' : 'busy',
        type: st.type,
        rate: st.rate_per_hour,
        power: st.max_power,
        slots: st.slots,
        slots_free,
        distance: Math.round(dist * 10) / 10,
        users
      };
    }));

    const result = enriched.filter(Boolean).sort((a, b) => a.distance - b.distance);
    res.json({ stations: result });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/stations/:id
exports.getById = async (req, res) => {
  try {
    const st = await Station.findById(req.params.id);
    if (!st) return res.status(404).json({ message: 'Station not found' });
    res.json({ station: st });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// POST /api/stations
exports.createStation = async (req, res) => {
  try {
    const station = await Station.create(req.body);
    res.status(201).json({ station });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

// PUT /api/stations/:id
exports.updateStation = async (req, res) => {
  try {
    const station = await Station.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json({ station });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};