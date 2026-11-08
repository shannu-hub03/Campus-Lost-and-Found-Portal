// ==========================================================================
// SAI UNIVERSITY CAMPUS LOST & FOUND - MAIN APP ORCHESTRATION MODULE
// ==========================================================================

const App = {
  filters: {
    keyword: '',
    type: '',
    category: '',
    building: '',
    status: '',
    sort: '-createdAt'
  },
  searchDebounceTimer: null,

  init() {
    this.initTheme();
    this.bindEvents();
    this.updateAuthUI();
    this.loadHeroStats();
    this.loadItems();

    // Listen for auth state changes
    window.addEventListener('auth-state-changed', () => {
      this.updateAuthUI();
      this.loadHeroStats();
      this.loadItems();
    });
  },

  initTheme() {
    const toggleBtn = document.getElementById('theme-toggle-btn');
    const icon = document.getElementById('theme-icon');

    const updateIcon = (theme) => {
      if (icon) {
        icon.textContent = theme === 'dark' ? '☀️' : '🌙';
      }
      if (toggleBtn) {
        toggleBtn.title = theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode';
      }
    };

    const currentTheme = document.documentElement.getAttribute('data-theme') || 'light';
    updateIcon(currentTheme);

    if (toggleBtn) {
      toggleBtn.addEventListener('click', () => {
        const activeTheme = document.documentElement.getAttribute('data-theme') || 'light';
        const newTheme = activeTheme === 'dark' ? 'light' : 'dark';

        document.documentElement.setAttribute('data-theme', newTheme);
        localStorage.setItem('theme', newTheme);
        updateIcon(newTheme);
        showToast(`${newTheme === 'dark' ? '🌙 Dark Mode' : '☀️ Light Mode'} enabled`, 'info');
      });
    }
  },

  updateAuthUI() {
    const user = Auth.getUser();
    const guestNav = document.getElementById('guest-nav-actions');
    const userNav = document.getElementById('user-nav-actions');
    const adminNavBtn = document.getElementById('nav-admin-dashboard-btn');

    if (user && Auth.isAuthenticated()) {
      if (guestNav) guestNav.style.display = 'none';
      if (userNav) userNav.style.display = 'flex';

      const avatarEl = document.getElementById('nav-user-avatar');
      const nameEl = document.getElementById('nav-user-name');
      const roleBadge = document.getElementById('nav-user-role');

      if (avatarEl) avatarEl.textContent = (user.name || 'U').charAt(0).toUpperCase();
      if (nameEl) nameEl.textContent = user.name.split(' ')[0];
      if (roleBadge) {
        roleBadge.textContent = user.role;
        roleBadge.className = `role-badge ${user.role}`;
      }

      // Show admin link if admin
      if (adminNavBtn) {
        adminNavBtn.style.display = user.role === 'admin' ? 'inline-flex' : 'none';
      }
    } else {
      if (guestNav) guestNav.style.display = 'flex';
      if (userNav) userNav.style.display = 'none';
      if (adminNavBtn) adminNavBtn.style.display = 'none';
    }
  },

  async loadHeroStats() {
    try {
      const res = await API.items.getAll();
      const all = res.items || [];
      const total = res.total || all.length;
      const lost = all.filter(i => i.type === 'lost' && i.status === 'open').length;
      const found = all.filter(i => i.type === 'found' && i.status === 'open').length;
      const resolved = all.filter(i => i.status === 'resolved').length;
      const rate = total > 0 ? Math.round((resolved / total) * 100) : 0;

      const setEl = (id, val) => {
        const el = document.getElementById(id);
        if (el) el.textContent = val;
      };

      setEl('hero-stat-total', total);
      setEl('hero-stat-lost', lost);
      setEl('hero-stat-found', found);
      setEl('hero-stat-rate', `${rate}%`);
    } catch (err) {
      console.warn('Hero stats error:', err);
    }
  },

  async loadItems() {
    const grid = document.getElementById('items-grid');
    if (!grid) return;

    grid.innerHTML = `
      <div style="grid-column: 1 / -1; text-align: center; padding: 3rem;">
        <div style="display: inline-block; width: 40px; height: 40px; border: 3px solid #e2e8f0; border-top-color: var(--primary); border-radius: 50%; animation: spin 0.8s linear infinite;"></div>
        <p style="margin-top: 1rem; color: var(--text-muted); font-size: 0.9rem;">Fetching campus listings...</p>
      </div>
    `;

    try {
      const res = await API.items.getAll(this.filters);
      const items = res.items || [];

      const countBadge = document.getElementById('results-count-badge');
      if (countBadge) {
        countBadge.textContent = `${items.length} item${items.length === 1 ? '' : 's'}`;
      }

      if (items.length === 0) {
        grid.innerHTML = `
          <div class="empty-state">
            <div class="empty-state-icon">🔍</div>
            <h4>No Listings Found</h4>
            <p>We couldn't find any items matching your active search filters or campus building selection.</p>
            <button class="btn btn-primary btn-sm" onclick="App.resetFilters()">Clear All Filters</button>
          </div>
        `;
        return;
      }

      grid.innerHTML = items.map(item => this.renderItemCard(item)).join('');
    } catch (err) {
      grid.innerHTML = `
        <div class="empty-state">
          <div class="empty-state-icon">⚠️</div>
          <h4>Error Loading Listings</h4>
          <p>${escapeHtml(err.message)}</p>
          <button class="btn btn-secondary btn-sm" onclick="App.loadItems()">Retry</button>
        </div>
      `;
    }
  },

  renderItemCard(item) {
    const formattedDate = new Date(item.date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });

    const categoryIcons = {
      'Electronics': '💻',
      'Books & Stationery': '📚',
      'ID Cards & Wallets': '🪪',
      'Keys': '🔑',
      'Clothing & Accessories': '🧥',
      'Bags & Backpacks': '🎒',
      'Water Bottles': '🍶',
      'Sports Equipment': '🏸',
      'Others': '📦'
    };

    const icon = categoryIcons[item.category] || '📦';
    const building = item.location?.building || 'Campus';
    const specific = item.location?.specificArea ? `• ${item.location.specificArea}` : '';

    return `
      <article class="item-card" data-id="${item._id}">
        <div class="item-card-header">
          ${item.imageUrl ? `
            <img src="${item.imageUrl}" alt="${escapeHtml(item.title)}" loading="lazy">
          ` : `
            <div class="item-card-placeholder-icon">${icon}</div>
          `}
          <div class="item-badge-group">
            <span class="type-pill ${item.type}">${item.type}</span>
            <span class="status-pill ${item.status}">${item.status}</span>
          </div>
          <span class="category-tag">${icon} ${escapeHtml(item.category)}</span>
        </div>

        <div class="item-card-body">
          <h4 class="item-title">${escapeHtml(item.title)}</h4>
          
          <div class="item-meta-list">
            <div class="item-meta-row">
              <span>📍</span> <span>${escapeHtml(building)} ${escapeHtml(specific)}</span>
            </div>
            <div class="item-meta-row">
              <span>🗓️</span> <span>${item.type === 'lost' ? 'Lost on' : 'Found on'} ${formattedDate}</span>
            </div>
          </div>

          <p class="item-description-excerpt">${escapeHtml(item.description)}</p>

          <div class="item-card-footer">
            <div class="item-poster">
              Reported by <strong>${escapeHtml(item.postedBy?.name || 'Campus Member')}</strong>
            </div>
            <button class="btn btn-secondary btn-sm" onclick="App.openItemDetailModal('${item._id}')">
              View Details &rarr;
            </button>
          </div>
        </div>
      </article>
    `;
  },

  async openItemDetailModal(id) {
    try {
      const res = await API.items.getById(id);
      const item = res.item;
      if (!item) return;

      const user = Auth.getUser();
      const isOwner = user && item.postedBy && (
        item.postedBy._id === user._id || item.postedBy === user._id
      );

      const modalBody = document.getElementById('item-detail-modal-body');
      const formattedDate = new Date(item.date).toLocaleDateString('en-US', {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
        year: 'numeric'
      });

      modalBody.innerHTML = `
        <div style="display: flex; gap: 1.5rem; flex-wrap: wrap;">
          <div style="flex: 1; min-width: 260px;">
            <div style="height: 240px; background: linear-gradient(135deg, #f1f5f9, #e2e8f0); border-radius: var(--radius-md); overflow: hidden; display: flex; align-items: center; justify-content: center;">
              ${item.imageUrl ? `
                <img src="${item.imageUrl}" style="width: 100%; height: 100%; object-fit: cover;">
              ` : `
                <div style="font-size: 5rem;">📦</div>
              `}
            </div>
          </div>
          
          <div style="flex: 1.4; min-width: 280px;">
            <div style="display: flex; gap: 0.5rem; margin-bottom: 0.65rem;">
              <span class="type-pill ${item.type}">${item.type.toUpperCase()}</span>
              <span class="status-pill ${item.status}">${item.status.toUpperCase()}</span>
            </div>
            <h2 style="font-size: 1.35rem; font-weight: 700; margin-bottom: 0.5rem; color: var(--text-main);">${escapeHtml(item.title)}</h2>
            
            <div style="display: flex; flex-direction: column; gap: 0.4rem; font-size: 0.88rem; color: var(--text-muted); margin-bottom: 1rem;">
              <div>📂 <strong>Category:</strong> ${escapeHtml(item.category)}</div>
              <div>📍 <strong>Location:</strong> ${escapeHtml(item.location.building)} ${item.location.specificArea ? '(' + escapeHtml(item.location.specificArea) + ')' : ''}</div>
              <div>🗓️ <strong>Date:</strong> ${formattedDate}</div>
              <div>👤 <strong>Reported By:</strong> ${escapeHtml(item.postedBy?.name || 'Anonymous')} (${escapeHtml(item.postedBy?.department || 'Sai University')})</div>
              ${item.contactPhone ? `<div>📞 <strong>Contact Phone:</strong> ${escapeHtml(item.contactPhone)}</div>` : ''}
            </div>

            <div style="background-color: var(--bg-main); padding: 0.85rem; border-radius: var(--radius-md); font-size: 0.9rem; margin-bottom: 1.25rem;">
              <strong>Full Description:</strong>
              <p style="margin-top: 0.35rem; color: var(--secondary-light);">${escapeHtml(item.description)}</p>
            </div>

            <div style="display: flex; gap: 0.75rem; flex-wrap: wrap;">
              ${!isOwner && item.status !== 'resolved' ? `
                <button class="btn btn-primary" onclick="closeModal('item-detail-modal'); Claims.openClaimModal('${item._id}', '${escapeHtml(item.title).replace(/'/g, "\\'")}')">
                  ✋ Claim This Item
                </button>
              ` : ''}

              ${isOwner ? `
                <button class="btn btn-secondary" onclick="closeModal('item-detail-modal'); Dashboard.viewItemClaims('${item._id}', '${escapeHtml(item.title).replace(/'/g, "\\'")}')">
                  📋 View Claims Received (${item.claimCount || 0})
                </button>
              ` : ''}

              <button class="btn btn-secondary" onclick="App.showMatchesForModal('${item._id}')">
                ✨ Check Smart Matches
              </button>
            </div>
          </div>
        </div>

        <div id="modal-smart-matches-container" style="margin-top: 1.5rem; display: none;"></div>
      `;

      openModal('item-detail-modal');
    } catch (err) {
      showToast(err.message, 'error');
    }
  },

  async showMatchesForModal(itemId) {
    const container = document.getElementById('modal-smart-matches-container');
    if (!container) return;

    container.style.display = 'block';
    container.innerHTML = `<div style="text-align: center; padding: 1rem; color: var(--text-muted);">Finding possible matches across campus...</div>`;

    try {
      const res = await API.items.getMatches(itemId);
      const matches = res.matches || [];

      if (matches.length === 0) {
        container.innerHTML = `
          <div style="background-color: #f8fafc; border: 1px dashed var(--border-color); border-radius: var(--radius-md); padding: 1rem; text-align: center; font-size: 0.85rem; color: var(--text-muted);">
            No direct opposite-type matches currently found for this category and location.
          </div>
        `;
        return;
      }

      container.innerHTML = `
        <h4 style="font-size: 0.95rem; font-weight: 700; margin-bottom: 0.75rem; color: #1e3a8a;">
          💡 Recommended Matching Listings on Campus (${matches.length})
        </h4>
        <div style="display: flex; flex-direction: column; gap: 0.5rem;">
          ${matches.map(m => `
            <div style="border: 1px solid #bfdbfe; background-color: #eff6ff; border-radius: var(--radius-md); padding: 0.75rem; display: flex; justify-content: space-between; align-items: center;">
              <div>
                <span class="type-pill ${m.type}">${m.type}</span>
                <strong style="margin-left: 0.4rem; font-size: 0.9rem;">${escapeHtml(m.title)}</strong>
                <div style="font-size: 0.8rem; color: var(--text-muted); margin-top: 0.2rem;">
                  📍 ${escapeHtml(m.location.building)} • ${new Date(m.date).toLocaleDateString()}
                </div>
              </div>
              <button class="btn btn-secondary btn-sm" onclick="App.openItemDetailModal('${m._id}')">View</button>
            </div>
          `).join('')}
        </div>
      `;
    } catch (err) {
      container.innerHTML = `<div style="color: var(--lost-color); font-size: 0.85rem;">Error finding matches: ${escapeHtml(err.message)}</div>`;
    }
  },

  openReportModal(type = 'lost') {
    if (!Auth.isAuthenticated()) {
      showToast('Please sign in or register to submit a report.', 'info');
      openModal('auth-modal');
      return;
    }

    const reportTypeLost = document.getElementById('report-type-lost');
    const reportTypeFound = document.getElementById('report-type-found');
    if (type === 'found' && reportTypeFound) {
      reportTypeFound.checked = true;
    } else if (reportTypeLost) {
      reportTypeLost.checked = true;
    }

    const user = Auth.getUser();
    if (user) {
      const phoneInput = document.getElementById('report-phone');
      if (phoneInput && user.phone) phoneInput.value = user.phone;
      const emailInput = document.getElementById('report-email');
      if (emailInput && user.email) emailInput.value = user.email;
    }

    // Set today as default date
    const dateInput = document.getElementById('report-date');
    if (dateInput) {
      dateInput.value = new Date().toISOString().split('T')[0];
    }

    // Reset alert box
    const alertBox = document.getElementById('report-modal-alert');
    if (alertBox) {
      alertBox.style.display = 'none';
      alertBox.textContent = '';
    }

    openModal('report-modal');
  },

  async handleReportSubmit(e) {
    e.preventDefault();
    const form = document.getElementById('report-form');
    const submitBtn = document.getElementById('report-submit-btn');
    const modalBody = form.querySelector('.modal-body');
    const alertBox = document.getElementById('report-modal-alert');

    if (alertBox) {
      alertBox.style.display = 'none';
      alertBox.textContent = '';
    }

    // Check required inputs
    const requiredInputs = form.querySelectorAll('[required]');
    let firstInvalid = null;
    for (const input of requiredInputs) {
      if (!input.value || !input.value.trim()) {
        firstInvalid = input;
        break;
      }
    }

    if (firstInvalid) {
      if (alertBox) {
        alertBox.textContent = '⚠️ Please fill out all required fields marked with * (e.g. Title, Category, Date, Building, Description).';
        alertBox.style.display = 'flex';
      }
      if (modalBody) {
        modalBody.scrollTo({ top: 0, behavior: 'smooth' });
      }
      firstInvalid.focus();
      return;
    }

    const formData = new FormData(form);

    try {
      submitBtn.disabled = true;
      submitBtn.textContent = 'Submitting Report...';

      const res = await API.items.create(formData);
      showToast(res.message, 'success');
      closeModal('report-modal');
      form.reset();

      // Reset image preview
      const preview = document.getElementById('image-preview');
      if (preview) preview.style.display = 'none';

      // Reload
      this.loadHeroStats();
      this.loadItems();
    } catch (err) {
      // Smoothly scroll up to the top so user immediately sees the error and can fill contact/remaining details
      if (alertBox) {
        alertBox.textContent = `⚠️ Problem submitting report: ${err.message}`;
        alertBox.style.display = 'flex';
      }
      if (modalBody) {
        modalBody.scrollTo({ top: 0, behavior: 'smooth' });
      }
      showToast(err.message, 'error');
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = 'Submit Report';
    }
  },

  resetFilters() {
    this.filters = {
      keyword: '',
      type: '',
      category: '',
      building: '',
      status: '',
      sort: '-createdAt'
    };

    const searchInput = document.getElementById('search-input');
    if (searchInput) searchInput.value = '';

    const buildingSelect = document.getElementById('filter-building');
    if (buildingSelect) buildingSelect.value = 'All';

    const statusSelect = document.getElementById('filter-status');
    if (statusSelect) statusSelect.value = 'All';

    const sortSelect = document.getElementById('filter-sort');
    if (sortSelect) sortSelect.value = '-createdAt';

    document.querySelectorAll('.segment-btn').forEach(b => {
      b.classList.toggle('active', b.dataset.type === '');
    });

    document.querySelectorAll('.category-pill').forEach(p => {
      p.classList.toggle('active', p.dataset.category === 'All');
    });

    this.loadItems();
  },

  bindEvents() {
    // 1. Search Debounce
    const searchInput = document.getElementById('search-input');
    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        clearTimeout(this.searchDebounceTimer);
        this.searchDebounceTimer = setTimeout(() => {
          this.filters.keyword = e.target.value.trim();
          this.loadItems();
        }, 300);
      });
    }

    // 2. Type Filter Segment (All, Lost, Found)
    document.querySelectorAll('.segment-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.segment-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        this.filters.type = btn.dataset.type || '';
        this.loadItems();
      });
    });

    // 3. Category Filter Pills
    document.querySelectorAll('.category-pill').forEach(pill => {
      pill.addEventListener('click', () => {
        document.querySelectorAll('.category-pill').forEach(p => p.classList.remove('active'));
        pill.classList.add('active');
        this.filters.category = pill.dataset.category === 'All' ? '' : pill.dataset.category;
        this.loadItems();
      });
    });

    // 4. Building Selector
    const buildingSelect = document.getElementById('filter-building');
    if (buildingSelect) {
      buildingSelect.addEventListener('change', (e) => {
        this.filters.building = e.target.value === 'All' ? '' : e.target.value;
        this.loadItems();
      });
    }

    // 5. Status Selector
    const statusSelect = document.getElementById('filter-status');
    if (statusSelect) {
      statusSelect.addEventListener('change', (e) => {
        this.filters.status = e.target.value === 'All' ? '' : e.target.value;
        this.loadItems();
      });
    }

    // 6. Sort Selector
    const sortSelect = document.getElementById('filter-sort');
    if (sortSelect) {
      sortSelect.addEventListener('change', (e) => {
        this.filters.sort = e.target.value;
        this.loadItems();
      });
    }

    // 7. Report Item Form
    const reportForm = document.getElementById('report-form');
    if (reportForm) {
      reportForm.addEventListener('submit', (e) => this.handleReportSubmit(e));
    }

    // 8. Image upload preview
    const imageInput = document.getElementById('report-image-input');
    if (imageInput) {
      imageInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        const preview = document.getElementById('image-preview');
        const previewImg = document.getElementById('image-preview-img');
        if (file && preview && previewImg) {
          const reader = new FileReader();
          reader.onload = (evt) => {
            previewImg.src = evt.target.result;
            preview.style.display = 'block';
          };
          reader.readAsDataURL(file);
        }
      });
    }
  }
};

// Global Modal Helpers
function openModal(modalId) {
  const el = document.getElementById(modalId);
  if (el) {
    el.classList.add('active');
    document.body.style.overflow = 'hidden'; // Lock background body scroll
    const modalBody = el.querySelector('.modal-body');
    if (modalBody) {
      modalBody.scrollTop = 0; // Always start at top
    }
    const alertBox = el.querySelector('.modal-alert');
    if (alertBox) {
      alertBox.style.display = 'none';
      alertBox.textContent = '';
    }
  }
}

function closeModal(modalId) {
  const el = document.getElementById(modalId);
  if (el) {
    el.classList.remove('active');
    const anyActive = document.querySelector('.modal-backdrop.active');
    if (!anyActive) {
      document.body.style.overflow = ''; // Restore body scroll
    }
  }
}

// Close modal when clicking backdrop
document.addEventListener('click', (e) => {
  if (e.target.classList.contains('modal-backdrop')) {
    e.target.classList.remove('active');
  }
});

// App Entry Point
document.addEventListener('DOMContentLoaded', () => {
  App.init();
});
