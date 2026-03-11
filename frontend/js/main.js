// ============================================================
// Hotel Shauryawada - Main JavaScript Utilities
// ============================================================

// Auto-detect API URL: local dev vs. production (Railway)
const RAILWAY_URL = 'https://hotel-shauryawada.up.railway.app'; // ← UPDATE after Railway deploy
const API_BASE = (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')
    ? 'http://localhost:3000/api'
    : `${RAILWAY_URL}/api`;

// ============================================================
// AUTH HELPERS
// ============================================================
const Auth = {
    getToken: () => localStorage.getItem('shauryawada_token'),
    getUser: () => JSON.parse(localStorage.getItem('shauryawada_user') || 'null'),
    setAuth: (token, user) => {
        localStorage.setItem('shauryawada_token', token);
        localStorage.setItem('shauryawada_user', JSON.stringify(user));
    },
    clearAuth: () => {
        localStorage.removeItem('shauryawada_token');
        localStorage.removeItem('shauryawada_user');
    },
    isLoggedIn: () => !!localStorage.getItem('shauryawada_token'),
    logout: () => {
        Auth.clearAuth();
        window.location.href = '/admin/login.html';
    },
    requireAuth: () => {
        if (!Auth.isLoggedIn()) {
            window.location.href = '/admin/login.html';
            return null;
        }
        return Auth.getUser();
    }
};

// ============================================================
// API HELPER
// ============================================================
const api = {
    get: async (path) => {
        const res = await fetch(`${API_BASE}${path}`, {
            headers: { 'Authorization': `Bearer ${Auth.getToken()}` }
        });
        if (res.status === 401) { Auth.logout(); return; }
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Request failed');
        return data;
    },
    post: async (path, body) => {
        const res = await fetch(`${API_BASE}${path}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${Auth.getToken()}`
            },
            body: JSON.stringify(body)
        });
        if (res.status === 401) { Auth.logout(); return; }
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Request failed');
        return data;
    },
    patch: async (path, body) => {
        const res = await fetch(`${API_BASE}${path}`, {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${Auth.getToken()}`
            },
            body: JSON.stringify(body)
        });
        if (res.status === 401) { Auth.logout(); return; }
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Request failed');
        return data;
    },
    delete: async (path) => {
        const res = await fetch(`${API_BASE}${path}`, {
            method: 'DELETE',
            headers: { 'Authorization': `Bearer ${Auth.getToken()}` }
        });
        if (res.status === 401) { Auth.logout(); return; }
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Request failed');
        return data;
    }
};

// ============================================================
// TOAST NOTIFICATIONS
// ============================================================
const Toast = {
    container: null,
    init() {
        if (!this.container) {
            this.container = document.createElement('div');
            this.container.className = 'toast-container';
            document.body.appendChild(this.container);
        }
    },
    show(message, type = 'info', duration = 3500) {
        this.init();
        const icons = { success: 'fa-check-circle', error: 'fa-times-circle', warning: 'fa-exclamation-triangle', info: 'fa-info-circle' };
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.innerHTML = `<i class="fas ${icons[type] || icons.info}"></i> <span>${message}</span>`;
        this.container.appendChild(toast);
        setTimeout(() => {
            toast.style.animation = 'slideOut 0.3s ease forwards';
            setTimeout(() => toast.remove(), 300);
        }, duration);
    },
    success: (msg) => Toast.show(msg, 'success'),
    error: (msg) => Toast.show(msg, 'error'),
    warning: (msg) => Toast.show(msg, 'warning'),
    info: (msg) => Toast.show(msg, 'info')
};

// ============================================================
// MODAL HELPERS
// ============================================================
const Modal = {
    create(title, content, actions = '') {
        const overlay = document.createElement('div');
        overlay.className = 'modal-overlay';
        overlay.innerHTML = `
      <div class="modal">
        <div class="modal-header">
          <h3 style="margin:0; color: var(--gold)">${title}</h3>
          <button class="modal-close" onclick="this.closest('.modal-overlay').remove()">
            <i class="fas fa-times"></i>
          </button>
        </div>
        <div class="modal-body">${content}</div>
        ${actions ? `<div class="modal-footer" style="margin-top:1.5rem; display:flex; gap:0.8rem; justify-content:flex-end">${actions}</div>` : ''}
      </div>`;
        overlay.addEventListener('click', (e) => { if (e.target === overlay) overlay.remove(); });
        document.body.appendChild(overlay);
        return overlay;
    },
    close: (overlay) => overlay && overlay.remove()
};

// ============================================================
// LOADING
// ============================================================
const Loading = {
    overlay: null,
    show(message = 'Loading...') {
        if (!this.overlay) {
            this.overlay = document.createElement('div');
            this.overlay.className = 'loading-overlay';
            this.overlay.innerHTML = `<div class="spinner"></div><p>${message}</p>`;
            document.body.appendChild(this.overlay);
        }
        this.overlay.classList.add('active');
    },
    hide() { this.overlay && this.overlay.classList.remove('active'); }
};

// ============================================================
// NAVIGATION SETUP
// ============================================================
function setupNav() {
    const user = Auth.getUser();
    if (!user) return;

    // Set user badge
    const badge = document.querySelector('.user-badge');
    if (badge) badge.innerHTML = `<i class="fas fa-user-circle"></i> ${user.name} <span style="opacity:0.7">(${user.role})</span>`;

    // Logout button
    const logoutBtn = document.getElementById('logout-btn');
    if (logoutBtn) logoutBtn.addEventListener('click', () => {
        if (confirm('Are you sure you want to logout?')) Auth.logout();
    });

    // Highlight active nav link
    const current = window.location.pathname;
    document.querySelectorAll('.navbar-nav a').forEach(a => {
        if (a.getAttribute('href') && current.includes(a.getAttribute('href').split('/').pop().replace('.html', ''))) {
            a.classList.add('active');
        }
    });
}

// ============================================================
// DATE & TIME HELPERS
// ============================================================
const DateUtils = {
    today: () => new Date().toISOString().slice(0, 10),
    nowTime: () => new Date().toTimeString().slice(0, 5),
    format: (dateStr) => {
        if (!dateStr) return '-';
        return new Date(dateStr).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
    },
    formatDateTime: (dateStr) => {
        if (!dateStr) return '-';
        return new Date(dateStr).toLocaleString('en-IN');
    },
    formatTime: (timeStr) => {
        if (!timeStr) return '-';
        const [h, m] = timeStr.split(':');
        const hr = parseInt(h);
        return `${hr > 12 ? hr - 12 : hr || 12}:${m} ${hr >= 12 ? 'PM' : 'AM'}`;
    }
};

// ============================================================
// CURRENCY FORMATTER
// ============================================================
const fmt = (amount) => `₹${parseFloat(amount).toFixed(2)}`;

// ============================================================
// INIT ON DOM READY
// ============================================================
document.addEventListener('DOMContentLoaded', () => {
    Toast.init();
    setupNav();
});
