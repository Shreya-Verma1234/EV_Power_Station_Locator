// ===== database/seeds/seed.js =====
// Run: node database/seeds/seed.js
require('dotenv').config({ path: '../backend/.env.example' });
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/voltmap';

// Inline schemas (mirrors backend models)
const UserSchema = new mongoose.Schema({
  name: String, email: String, password: String,
  phone: String, vehicle: String,
  role: { type: String, default: 'user' },
  session_count: { type: Number, default: 0 },
}, { timestamps: true });

const StationSchema = new mongoose.Schema({
  name: String, address: String,
  lat: Number, lng: Number,
  type: String, rate_per_hour: Number,
  max_power: String, slots: Number,
  is_active: { type: Boolean, default: true },
  operator: String
}, { timestamps: true });

const User    = mongoose.model('User',    UserSchema);
const Station = mongoose.model('Station', StationSchema);

const STATIONS = [
  { name: 'GreenCharge Hub — Sector 62', address: 'Sector 62, Noida, Uttar Pradesh', lat: 28.6272, lng: 77.3681, type: 'DC',  rate_per_hour: 12, max_power: '50 kW',  slots: 4, operator: 'GreenCharge' },
  { name: 'VoltPoint Station',           address: 'Raj Nagar, Ghaziabad, UP',         lat: 28.6692, lng: 77.4200, type: 'AC',  rate_per_hour: 8,  max_power: '22 kW',  slots: 2, operator: 'VoltMap' },
  { name: 'ChargeEase Mall Point',       address: 'Pacific Mall, Ghaziabad, UP',      lat: 28.6800, lng: 77.4300, type: 'CCS', rate_per_hour: 15, max_power: '120 kW', slots: 6, operator: 'ChargeEase' },
  { name: 'NTPC EV Charger',            address: 'Vaishali, Ghaziabad, UP',           lat: 28.6450, lng: 77.3450, type: 'DC',  rate_per_hour: 10, max_power: '30 kW',  slots: 3, operator: 'NTPC' },
  { name: 'Tata Power EZ Charge',       address: 'Indirapuram, Ghaziabad, UP',        lat: 28.6350, lng: 77.3550, type: 'AC',  rate_per_hour: 7,  max_power: '7.2 kW', slots: 2, operator: 'Tata Power' },
  { name: 'Ather Grid — Vaishali',      address: 'Vaishali Metro Station, GZB',       lat: 28.6480, lng: 77.3400, type: 'AC',  rate_per_hour: 6,  max_power: '7.2 kW', slots: 4, operator: 'Ather Energy' },
  { name: 'Okaya Power Station',        address: 'Mohan Nagar, Ghaziabad, UP',        lat: 28.6900, lng: 77.4500, type: 'DC',  rate_per_hour: 11, max_power: '60 kW',  slots: 3, operator: 'Okaya' },
  { name: 'Magenta ChargeGrid',         address: 'Crossings Republik, Ghaziabad',     lat: 28.6150, lng: 77.4600, type: 'CCS', rate_per_hour: 14, max_power: '100 kW', slots: 5, operator: 'Magenta' },
];

const USERS = [
  { name: 'Admin VoltMap', email: 'admin@voltmap.in',  password: 'admin1234', role: 'admin', vehicle: '—',             phone: '+91 99999 00000' },
  { name: 'Ravi Kumar',    email: 'ravi@example.com',  password: 'user1234',  role: 'user',  vehicle: 'Tata Nexon EV', phone: '+91 98765 11111' },
  { name: 'Priya Sharma',  email: 'priya@example.com', password: 'user1234',  role: 'user',  vehicle: 'MG ZS EV',      phone: '+91 98765 22222' },
  { name: 'Amit Patel',    email: 'amit@example.com',  password: 'user1234',  role: 'user',  vehicle: 'Ather 450X',    phone: '+91 98765 33333' },
  { name: 'Sneha Rao',     email: 'sneha@example.com', password: 'user1234',  role: 'user',  vehicle: 'Nexon EV Max',  phone: '+91 98765 44444' },
];

async function seed() {
  await mongoose.connect(MONGO_URI);
  console.log('✅ Connected to MongoDB');

  await User.deleteMany({});
  await Station.deleteMany({});

  const hashedUsers = await Promise.all(
    USERS.map(async u => ({ ...u, password: await bcrypt.hash(u.password, 12) }))
  );
  await User.insertMany(hashedUsers);
  await Station.insertMany(STATIONS);

  console.log(`✅ Seeded ${USERS.length} users and ${STATIONS.length} stations`);
  console.log('\n🔑 Login credentials:');
  console.log('   Admin: admin@voltmap.in / admin1234');
  console.log('   User:  ravi@example.com / user1234');

  await mongoose.disconnect();
  process.exit(0);
}

seed().catch(err => { console.error(err); process.exit(1); });