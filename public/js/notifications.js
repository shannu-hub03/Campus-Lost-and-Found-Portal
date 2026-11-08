// ==========================================================================
// SAI UNIVERSITY CAMPUS LOST & FOUND - NOTIFICATIONS MODULE
// ==========================================================================

const Notifications = {
  unreadCount: 0,
  pollTimer: null,

  init() {
    window.addEventListener('auth-state-changed', () => {
      if (Auth.isAuthenticated()) {
        this.fetchNotifications();
        this.startPolling();
      } else {
        this.stopPolling();
        this.updateBadge(0);
      }
    });

    if (Auth.isAuthenticated()) {
      this.fetchNotifications();
      this.startPolling();
    }
  },

  startPolling() {
    this.stopPolling();
    // Poll every 30 seconds
    this.pollTimer = setInterval(() => {
      if (Auth.isAuthenticated()) {
        this.fetchNotifications();
      }
    }, 30000);
  },

  stopPolling() {
    if (this.pollTimer) {
      clearInterval(this.pollTimer);
      this.pollTimer = null;
    }
  },

  async fetchNotifications() {
    if (!Auth.isAuthenticated()) return;
    try {
      const data = await API.notifications.getMyNotifications();
      this.unreadCount = data.unreadCount || 0;
      this.updateBadge(this.unreadCount);
      this.renderList(data.notifications || []);
    } catch (err) {
      console.warn('Notifications fetch error:', err.message);
    }
  },

  updateBadge(count) {
    const badge = document.getElementById('notif-badge');
    if (!badge) return;
    if (count > 0) {
      badge.textContent = count > 9 ? '9+' : count;
      badge.style.display = 'block';
    } else {
      badge.style.display = 'none';
    }
  },

  renderList(notifications) {
    const listEl = document.getElementById('notif-items-list');
    if (!listEl) return;

    if (!notifications || notifications.length === 0) {
      listEl.innerHTML = `
        <div style="text-align: center; padding: 2rem; color: var(--text-muted); font-size: 0.88rem;">
          No notifications yet. You're all caught up!
        </div>
      `;
      return;
    }

    listEl.innerHTML = notifications.map(n => {
      let icon = '🔔';
      if (n.type === 'claim_received') icon = '📩';
      if (n.type === 'claim_status') icon = '🎉';
      if (n.type === 'match_alert') icon = '💡';

      const timeAgo = formatTimeAgo(new Date(n.createdAt));

      return `
        <div class="notif-item ${n.isRead ? '' : 'unread'}" style="padding: 0.85rem; border-bottom: 1px solid var(--border-color); display: flex; gap: 0.75rem; background-color: ${n.isRead ? '#ffffff' : '#f0fdf4'}; transition: background-color 0.2s;" onclick="Notifications.handleClick('${n._id}')">
          <div style="font-size: 1.25rem;">${icon}</div>
          <div style="flex: 1;">
            <div style="font-size: 0.88rem; font-weight: ${n.isRead ? '600' : '700'}; color: var(--text-main);">${escapeHtml(n.title)}</div>
            <div style="font-size: 0.82rem; color: var(--secondary-light); margin-top: 0.2rem;">${escapeHtml(n.message)}</div>
            <div style="font-size: 0.75rem; color: var(--text-muted); margin-top: 0.35rem;">${timeAgo}</div>
          </div>
        </div>
      `;
    }).join('');
  },

  async handleClick(id) {
    try {
      await API.notifications.markAsRead(id);
      this.fetchNotifications();
    } catch (err) {
      console.warn('Error marking notification as read:', err);
    }
  },

  async markAllRead() {
    try {
      await API.notifications.markAllAsRead();
      showToast('All notifications marked as read', 'info');
      this.fetchNotifications();
    } catch (err) {
      showToast(err.message, 'error');
    }
  }
};

function formatTimeAgo(date) {
  const seconds = Math.floor((new Date() - date) / 1000);
  let interval = Math.floor(seconds / 86400);
  if (interval >= 1) return interval === 1 ? '1 day ago' : `${interval} days ago`;
  interval = Math.floor(seconds / 3600);
  if (interval >= 1) return interval === 1 ? '1 hour ago' : `${interval} hours ago`;
  interval = Math.floor(seconds / 60);
  if (interval >= 1) return interval === 1 ? '1 min ago' : `${interval} mins ago`;
  return 'Just now';
}

function escapeHtml(text) {
  if (!text) return '';
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

document.addEventListener('DOMContentLoaded', () => {
  Notifications.init();
});
