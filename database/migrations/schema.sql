-- ===================================================
-- VoltMap EV Station Locator — Database Schema
-- MongoDB Collections (Mongoose ODM)
-- ===================================================

-- ── COLLECTION: users ────────────────────────────────
{
  _id:           ObjectId,
  name:          String,          -- "Ravi Kumar"
  email:         String,          -- unique, lowercase
  password:      String,          -- bcrypt hashed, not returned in queries
  phone:         String,          -- "+91 98765 43210"
  vehicle:       String,          -- "Tata Nexon EV"
  role:          String,          -- "user" | "admin"
  session_count: Number,          -- auto-incremented on session complete
  lastLogin:     Date,
  createdAt:     Date,
  updatedAt:     Date
}

-- ── COLLECTION: stations ─────────────────────────────
{
  _id:           ObjectId,
  name:          String,          -- "GreenCharge Hub — Sector 62"
  address:       String,          -- "Sector 62, Noida, UP"
  lat:           Number,          -- 28.6272
  lng:           Number,          -- 77.3681
  type:          String,          -- "AC" | "DC" | "CCS"
  rate_per_hour: Number,          -- ₹ e.g. 12
  max_power:     String,          -- "50 kW"
  slots:         Number,          -- total charging slots
  is_active:     Boolean,         -- soft delete flag
  operator:      String,          -- "NTPC", "Tata Power", etc.
  createdAt:     Date,
  updatedAt:     Date
}

-- ── COLLECTION: sessions ─────────────────────────────
{
  _id:            ObjectId,
  user_id:        ObjectId,       -- ref: users
  station_id:     ObjectId,       -- ref: stations
  start_time:     Date,
  end_time:       Date,           -- null if active
  status:         String,         -- "active" | "completed" | "cancelled"
  rate_per_hour:  Number,         -- snapshot at session start ₹
  duration_hours: Number,         -- e.g. 1.5
  total_cost:     Number,         -- ₹ duration * rate
  energy_kwh:     Number,         -- estimated kWh consumed
  createdAt:      Date,
  updatedAt:      Date
}

-- ── INDEXES ───────────────────────────────────────────
-- users.email          → unique index
-- stations.lat+lng     → compound index for geo queries
-- sessions.user_id     → index
-- sessions.station_id  → index
-- sessions.status      → index (for active session queries)