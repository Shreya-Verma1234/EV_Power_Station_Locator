// ===== MAP.JS =====
let map;
let markers = [];
let userMarker = null;
let userLat = 28.6692; // Default: Ghaziabad, UP
let userLng = 77.4538;

function initMap(lat, lng) {
  userLat = lat;
  userLng = lng;

  map = L.map('map', {
    center: [lat, lng],
    zoom: 13,
    zoomControl: true,
    attributionControl: false
  });

  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
  }).addTo(map);

  // User location marker
  const userIcon = L.divIcon({
    className: '',
    html: `<div style="width:16px;height:16px;background:#00b8ff;border:3px solid #fff;border-radius:50%;box-shadow:0 0 0 6px rgba(0,184,255,0.25)"></div>`,
    iconAnchor: [8, 8]
  });
  userMarker = L.marker([lat, lng], { icon: userIcon })
    .addTo(map)
    .bindPopup('<b>📍 You are here</b>');
}

function addStationMarkers(stations) {
  // Clear existing
  markers.forEach(m => m.remove());
  markers = [];

  stations.forEach(st => {
    const color = st.status === 'available' ? '#00e5a0' : '#ff4f6a';
    const icon = L.divIcon({
      className: '',
      html: `<div class="ev-marker ${st.status}"><span>⚡</span></div>`,
      iconAnchor: [18, 36],
      popupAnchor: [0, -36]
    });

    const marker = L.marker([st.lat, st.lng], { icon })
      .addTo(map)
      .on('click', () => showOverlay(st));

    markers.push(marker);
  });
}

function flyToStation(lat, lng) {
  map.flyTo([lat, lng], 15, { duration: 1.2 });
}

function searchLocation() {
  const q = document.getElementById('searchInput').value.trim();
  if (!q) return;
  fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(q)}`)
    .then(r => r.json())
    .then(data => {
      if (data && data.length > 0) {
        const { lat, lon } = data[0];
        map.flyTo([+lat, +lon], 13);
        loadStations(+lat, +lon);
      } else {
        showToast('Location not found');
      }
    });
}

// Get user's real location
if (navigator.geolocation) {
  navigator.geolocation.getCurrentPosition(
    pos => initMap(pos.coords.latitude, pos.coords.longitude),
    () => initMap(userLat, userLng)
  );
} else {
  initMap(userLat, userLng);
}