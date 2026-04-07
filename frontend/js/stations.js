// ===== STATIONS.JS =====
const API_BASE = 'http://localhost:5000/api';

let allStations = [];

async function loadStations(lat, lng) {
  lat = lat || userLat;
  lng = lng || userLng;
  try {
    const res = await fetch(`${API_BASE}/stations/nearby?lat=${lat}&lng=${lng}&radius=10`);
    const data = await res.json();
    allStations = data.stations || [];
    renderStationList(allStations);
    addStationMarkers(allStations);
    document.getElementById('stationCount').textContent = allStations.length;
  } catch (e) {
    // Use mock data if backend not running
    allStations = getMockStations();
    renderStationList(allStations);
    addStationMarkers(allStations);
    document.getElementById('stationCount').textContent = allStations.length;
  }
}

function getMockStations() {
  return [
    { id: 1, name: 'GreenCharge Hub — Sector 62', address: 'Sector 62, Noida, UP', lat: 28.6272, lng: 77.3681, status: 'available', type: 'DC', rate: 12, power: '50 kW', slots: 4, slots_free: 3, distance: 1.2, users: [] },
    { id: 2, name: 'VoltPoint Station', address: 'Raj Nagar, Ghaziabad, UP', lat: 28.6692, lng: 77.4200, status: 'busy', type: 'AC', rate: 8, power: '22 kW', slots: 2, slots_free: 0, distance: 2.5, users: [{ name: 'Ravi K.', vehicle: 'Tata Nexon EV', since: '14:30' }] },
    { id: 3, name: 'ChargeEase Mall Point', address: 'Pacific Mall, Ghaziabad', lat: 28.6800, lng: 77.4300, status: 'available', type: 'CCS', rate: 15, power: '120 kW', slots: 6, slots_free: 4, distance: 3.1, users: [{ name: 'Priya S.', vehicle: 'MG ZS EV', since: '13:45' }] },
    { id: 4, name: 'NTPC EV Charger', address: 'Vaishali, Ghaziabad', lat: 28.6450, lng: 77.3450, status: 'available', type: 'DC', rate: 10, power: '30 kW', slots: 3, slots_free: 2, distance: 4.0, users: [] },
    { id: 5, name: 'Tata Power EZ Charge', address: 'Indirapuram, Ghaziabad', lat: 28.6350, lng: 77.3550, status: 'busy', type: 'AC', rate: 7, power: '7.2 kW', slots: 2, slots_free: 0, distance: 5.2, users: [{ name: 'Amit P.', vehicle: 'Ather 450X', since: '15:10' }, { name: 'Sneha R.', vehicle: 'Nexon EV Max', since: '15:00' }] },
  ];
}

function renderStationList(stations) {
  const list = document.getElementById('stationList');
  const typeFilter = document.getElementById('filterType').value;
  const statusFilter = document.getElementById('filterStatus').value;

  let filtered = stations.filter(s => {
    if (typeFilter && s.type !== typeFilter) return false;
    if (statusFilter && s.status !== statusFilter) return false;
    return true;
  });

  if (filtered.length === 0) {
    list.innerHTML = '<div class="loading-pulse">No stations found nearby.</div>';
    return;
  }

  list.innerHTML = filtered.map(st => `
    <div class="station-card ${st.status}" onclick="onCardClick(${st.id})">
      <div class="card-top">
        <div class="card-name">${st.name}</div>
        <span class="status-badge ${st.status}">${st.status}</span>
      </div>
      <div class="card-addr">📍 ${st.address}</div>
      <div class="card-meta">
        <div class="meta-chip price"><span class="icon">💰</span> ₹${st.rate}/hr</div>
        <div class="meta-chip dist"><span class="icon">📡</span> ${st.distance} km</div>
        <div class="meta-chip"><span class="icon">⚡</span> ${st.power}</div>
        <div class="meta-chip"><span class="icon">🔌</span> ${st.type}</div>
        <div class="meta-chip"><span class="icon">🅿️</span> ${st.slots_free}/${st.slots} free</div>
      </div>
    </div>
  `).join('');
}

function onCardClick(id) {
  const st = allStations.find(s => s.id === id);
  if (!st) return;
  flyToStation(st.lat, st.lng);
  showOverlay(st);
}

function showOverlay(st) {
  const overlay = document.getElementById('overlayInfo');
  const usersHtml = st.users && st.users.length > 0
    ? st.users.map(u => `
        <div class="cu-item">
          <div class="cu-dot charging"></div>
          <span><b>${u.name}</b> · ${u.vehicle} · since ${u.since}</span>
        </div>`).join('')
    : `<div style="color:var(--muted);font-size:13px;">No active sessions</div>`;

  document.getElementById('overlayContent').innerHTML = `
    <div class="overlay-name">${st.name}</div>
    <div class="overlay-addr">📍 ${st.address}</div>
    <div class="overlay-stats">
      <div class="stat-box">
        <div class="stat-val">₹${st.rate}</div>
        <div class="stat-lbl">per hour</div>
      </div>
      <div class="stat-box">
        <div class="stat-val">${st.slots_free}/${st.slots}</div>
        <div class="stat-lbl">slots free</div>
      </div>
      <div class="stat-box">
        <div class="stat-val">${st.power}</div>
        <div class="stat-lbl">max power</div>
      </div>
      <div class="stat-box">
        <div class="stat-val">${st.type}</div>
        <div class="stat-lbl">charger type</div>
      </div>
    </div>
    <div class="current-users">
      <div class="cu-title"><span class="live-dot"></span> Currently Charging</div>
      ${usersHtml}
    </div>
    <button class="btn-start" ${st.status === 'busy' && st.slots_free === 0 ? 'disabled' : ''} 
      onclick="startSession(${st.id})">
      ${st.status === 'busy' && st.slots_free === 0 ? 'Station Full' : '⚡ Start Charging Session'}
    </button>
  `;
  overlay.style.display = 'block';
}

function closeOverlay() {
  document.getElementById('overlayInfo').style.display = 'none';
}

async function startSession(stationId) {
  const token = localStorage.getItem('voltmap_token');
  if (!token) {
    showToast('⚠️ Please login to start a session');
    setTimeout(() => window.location.href = 'pages/login.html', 1200);
    return;
  }
  try {
    const res = await fetch(`${API_BASE}/sessions/start`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify({ station_id: stationId })
    });
    const data = await res.json();
    if (res.ok) {
      showToast('✅ Charging session started!');
      closeOverlay();
      setTimeout(() => loadStations(), 1000);
    } else {
      showToast(data.message || 'Failed to start session');
    }
  } catch {
    showToast('✅ Session started (demo mode)');
    closeOverlay();
  }
}

function showToast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 3000);
}

// Filter listeners
document.getElementById('filterType').addEventListener('change', () => renderStationList(allStations));
document.getElementById('filterStatus').addEventListener('change', () => renderStationList(allStations));

// Load on map ready (wait for map init)
setTimeout(() => loadStations(), 800);

// Auto-refresh every 30 seconds
setInterval(() => loadStations(), 30000);