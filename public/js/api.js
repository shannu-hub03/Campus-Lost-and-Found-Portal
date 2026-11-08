// ==========================================================================
// SAI UNIVERSITY CAMPUS LOST & FOUND - API CLIENT MODULE
// ==========================================================================

const API_BASE = '/api';

/**
 * Show a floating toast notification
 */
function showToast(message, type = 'info') {
  let container = document.getElementById('toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toast-container';
    container.className = 'toast-container';
    document.body.appendChild(container);
  }

  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  
  let icon = 'ℹ️';
  if (type === 'success') icon = '✅';
  if (type === 'error') icon = '⚠️';

  toast.innerHTML = `<span>${icon}</span> <div>${message}</div>`;
  container.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateX(100%)';
    toast.style.transition = 'all 0.3s ease-out';
    setTimeout(() => toast.remove(), 300);
  }, 4000);
}

/**
 * Core HTTP Request Wrapper with JWT handling
 */
async function apiCall(endpoint, { method = 'GET', body = null, isFormData = false } = {}) {
  const token = localStorage.getItem('token');
  const headers = {};

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  if (body && !isFormData) {
    headers['Content-Type'] = 'application/json';
  }

  const options = {
    method,
    headers
  };

  if (body) {
    options.body = isFormData ? body : JSON.stringify(body);
  }

  try {
    const res = await fetch(`${API_BASE}${endpoint}`, options);
    const data = await res.json();

    if (!res.ok) {
      if (res.status === 401 && token) {
        // Token expired or invalid
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.dispatchEvent(new Event('auth-state-changed'));
      }
      throw new Error(data.message || 'Request failed');
    }

    return data;
  } catch (err) {
    console.error(`API Error on ${endpoint}:`, err);
    throw err;
  }
}

// Export API object
const API = {
  // Auth
  auth: {
    login: (credentials) => apiCall('/auth/login', { method: 'POST', body: credentials }),
    register: (userData) => apiCall('/auth/register', { method: 'POST', body: userData }),
    getMe: () => apiCall('/auth/me'),
    updateProfile: (profile) => apiCall('/auth/profile', { method: 'PUT', body: profile })
  },

  // Items
  items: {
    getAll: (params = {}) => {
      const searchParams = new URLSearchParams();
      Object.keys(params).forEach(k => {
        if (params[k] !== undefined && params[k] !== '' && params[k] !== 'All') {
          searchParams.append(k, params[k]);
        }
      });
      return apiCall(`/items?${searchParams.toString()}`);
    },
    getRecent: () => apiCall('/items/recent'),
    getById: (id) => apiCall(`/items/${id}`),
    getMyItems: () => apiCall('/items/my-items'),
    getMatches: (id) => apiCall(`/items/${id}/matches`),
    create: (formData) => apiCall('/items', { method: 'POST', body: formData, isFormData: true }),
    update: (id, formData, isForm = true) => apiCall(`/items/${id}`, { method: 'PUT', body: formData, isFormData: isForm }),
    delete: (id) => apiCall(`/items/${id}`, { method: 'DELETE' })
  },

  // Claims
  claims: {
    create: (claimData) => apiCall('/claims', { method: 'POST', body: claimData }),
    getMyClaims: () => apiCall('/claims/my-claims'),
    getItemClaims: (itemId) => apiCall(`/claims/item/${itemId}`),
    getAllClaims: () => apiCall('/claims'),
    updateStatus: (claimId, statusData) => apiCall(`/claims/${claimId}/status`, { method: 'PUT', body: statusData })
  },

  // Admin
  admin: {
    getStats: () => apiCall('/admin/stats'),
    getUsers: () => apiCall('/admin/users'),
    updateUserRole: (userId, role) => apiCall(`/admin/users/${userId}/role`, { method: 'PUT', body: { role } })
  },

  // Notifications
  notifications: {
    getMyNotifications: () => apiCall('/notifications'),
    markAsRead: (id) => apiCall(`/notifications/${id}/read`, { method: 'PUT' }),
    markAllAsRead: () => apiCall('/notifications/read-all', { method: 'PUT' })
  }
};
