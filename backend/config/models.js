// ===== config/models.js =====
const mongoose = require('mongoose');
const { Schema } = mongoose;

// ── User ─────────────────────────────────────────────────
const UserSchema = new Schema({
  name:          { type: String, required: true, trim: true },
  email:         { type: String, required: true, unique: true, lowercase: true },
  password:      { type: String, required: true, select: false },
  phone:         { type: String },
  vehicle:       { type: String },
  role:          { type: String, enum: ['user', 'admin'], default: 'user' },
  session_count: { type: Number, default: 0 },
  lastLogin:     { type: Date }
}, { timestamps: true });

// ── Station ───────────────────────────────────────────────
const StationSchema = new Schema({
  name:           { type: String, required: true },
  address:        { type: String, required: true },
  lat:            { type: Number, required: true },
  lng:            { type: Number, required: true },
  type:           { type: String, enum: ['AC', 'DC', 'CCS'], default: 'AC' },
  rate_per_hour:  { type: Number, required: true },   // ₹ per hour
  max_power:      { type: String, default: '22 kW' }, // display string
  slots:          { type: Number, default: 2 },
  is_active:      { type: Boolean, default: true },
  operator:       { type: String, default: 'VoltMap' }
}, { timestamps: true });

// ── Session ───────────────────────────────────────────────
const SessionSchema = new Schema({
  user_id:        { type: Schema.Types.ObjectId, ref: 'User', required: true },
  station_id:     { type: Schema.Types.ObjectId, ref: 'Station', required: true },
  start_time:     { type: Date, required: true },
  end_time:       { type: Date },
  status:         { type: String, enum: ['active', 'completed', 'cancelled'], default: 'active' },
  rate_per_hour:  { type: Number },
  duration_hours: { type: Number },
  total_cost:     { type: Number },
  energy_kwh:     { type: Number }
}, { timestamps: true });

// Auto-increment session_count on user
SessionSchema.post('save', async function () {
  if (this.status === 'completed') {
    await mongoose.model('User').findByIdAndUpdate(
      this.user_id,
      { $inc: { session_count: 1 } }
    );
  }
});

module.exports = {
  User:    mongoose.model('User',    UserSchema),
  Station: mongoose.model('Station', StationSchema),
  Session: mongoose.model('Session', SessionSchema),
};