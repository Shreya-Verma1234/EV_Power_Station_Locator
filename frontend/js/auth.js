// ===== AUTH.JS =====
const API_BASE_AUTH = 'http://localhost:5000/api';

function updateNavAuth() {
  const token = localStorage.getItem('voltmap_token');
  const user = JSON.parse(localStorage.getItem('voltmap_user') || 'null');
  const navAuth = document.getElementById('navAuth');
  if (!navAuth) return;
  if (token && user) {
    navAuth.innerHTML = `
      <span style="color:var(--muted);font-size:13px;">👋 ${user.name}</span>
      <a href="pages/dashboard.html" class="btn-outline">Dashboard</a>
      <button class="btn-outline" onclick="logout()">Logout</button>
    `;
  }
}

function logout() {
  localStorage.removeItem('voltmap_token');
  localStorage.removeItem('voltmap_user');
  window.location.reload();
}

updateNavAuth();