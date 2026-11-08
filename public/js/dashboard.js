// ==========================================================================
// SAI UNIVERSITY CAMPUS LOST & FOUND - DASHBOARDS & ANALYTICS MODULE
// ==========================================================================

const Dashboard = {
  async loadUserDashboard() {
    if (!Auth.isAuthenticated()) {
      showToast('Please sign in to view your dashboard.', 'info');
      openModal('auth-modal');
      return;
    }

    try {
      // 1. Load User's Reported Items
      const myItemsRes = await API.items.getMyItems();
      const myItemsList = document.getElementById('user-items-table-body');
      
      if (myItemsList) {
        if (!myItemsRes.items || myItemsRes.items.length === 0) {
          myItemsList.innerHTML = `
            <tr>
              <td colspan="6" style="text-align: center; padding: 2rem; color: var(--text-muted);">
                You haven't reported any lost or found items yet.
              </td>
            </tr>
          `;
        } else {
          myItemsList.innerHTML = myItemsRes.items.map(it => `
            <tr>
              <td>
                <span class="type-pill ${it.type}">${it.type.toUpperCase()}</span>
              </td>
              <td><strong>${escapeHtml(it.title)}</strong></td>
              <td>${escapeHtml(it.location.building)}</td>
              <td>
                <span class="status-pill ${it.status}">${it.status.toUpperCase()}</span>
              </td>
              <td>
                <button class="btn btn-secondary btn-sm" onclick="Dashboard.viewItemClaims('${it._id}', '${escapeHtml(it.title)}')">
                  Claims (${it.claimCount || 0})
                </button>
              </td>
              <td>
                <button class="btn btn-secondary btn-sm" onclick="Dashboard.toggleItemResolved('${it._id}', '${it.status}')">
                  ${it.status === 'resolved' ? 'Reopen' : 'Mark Resolved'}
                </button>
                <button class="btn btn-sm" style="color: #dc2626; border: none; background: none; cursor: pointer;" onclick="Dashboard.deleteMyItem('${it._id}')">
                  🗑️
                </button>
              </td>
            </tr>
          `).join('');
        }
      }

      // 2. Load User's Submitted Claims
      const myClaimsRes = await API.claims.getMyClaims();
      const myClaimsList = document.getElementById('user-claims-table-body');
      
      if (myClaimsList) {
        if (!myClaimsRes.claims || myClaimsRes.claims.length === 0) {
          myClaimsList.innerHTML = `
            <tr>
              <td colspan="5" style="text-align: center; padding: 2rem; color: var(--text-muted);">
                You haven't submitted any ownership claims yet.
              </td>
            </tr>
          `;
        } else {
          myClaimsList.innerHTML = myClaimsRes.claims.map(c => `
            <tr>
              <td><strong>${escapeHtml(c.item ? c.item.title : 'Deleted Item')}</strong></td>
              <td style="max-width: 200px; font-size: 0.82rem; color: var(--text-muted); text-overflow: ellipsis; overflow: hidden; white-space: nowrap;">
                ${escapeHtml(c.proofDetails)}
              </td>
              <td>
                <span class="status-pill ${c.status}">${c.status.toUpperCase()}</span>
              </td>
              <td style="font-size: 0.82rem; color: #475569;">
                ${c.reviewNote ? escapeHtml(c.reviewNote) : '<em>Pending verification</em>'}
              </td>
              <td style="font-size: 0.8rem; color: var(--text-muted);">
                ${new Date(c.createdAt).toLocaleDateString()}
              </td>
            </tr>
          `).join('');
        }
      }

    } catch (err) {
      showToast('Error loading user dashboard: ' + err.message, 'error');
    }
  },

  async viewItemClaims(itemId, itemTitle) {
    try {
      const res = await API.claims.getItemClaims(itemId);
      const claims = res.claims || [];

      let content = `
        <div style="margin-bottom: 1rem;">
          <h4>Claims Received for: <strong>${escapeHtml(itemTitle)}</strong></h4>
          <p style="font-size: 0.85rem; color: var(--text-muted);">Review ownership proofs submitted by fellow students.</p>
        </div>
      `;

      if (claims.length === 0) {
        content += `<p style="padding: 1.5rem; text-align: center; color: var(--text-muted);">No claims have been submitted for this item yet.</p>`;
      } else {
        content += claims.map(c => `
          <div style="border: 1px solid var(--border-color); border-radius: var(--radius-md); padding: 1rem; margin-bottom: 1rem; background-color: var(--bg-main);">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem;">
              <div>
                <strong>${escapeHtml(c.claimant ? c.claimant.name : 'Unknown Student')}</strong> 
                <span style="font-size: 0.8rem; color: var(--text-muted);">(${escapeHtml(c.claimant?.email || '')})</span>
              </div>
              <span class="status-pill ${c.status}">${c.status.toUpperCase()}</span>
            </div>
            <div style="font-size: 0.88rem; background-color: #fff; padding: 0.75rem; border-radius: var(--radius-sm); border: 1px solid #e2e8f0; margin-bottom: 0.75rem;">
              <strong>Proof Details:</strong> ${escapeHtml(c.proofDetails)}
            </div>
            <div style="font-size: 0.82rem; color: var(--secondary-light); margin-bottom: 0.75rem;">
              <strong>Contact Phone:</strong> ${escapeHtml(c.contactPhone)}
            </div>
            ${c.status === 'pending' ? `
              <div style="display: flex; gap: 0.5rem; justify-content: flex-end;">
                <button class="btn btn-sm btn-found" onclick="Claims.reviewClaim('${c._id}', 'approved')">Approve & Mark Handed Over</button>
                <button class="btn btn-sm btn-lost" onclick="Claims.reviewClaim('${c._id}', 'rejected')">Reject Claim</button>
              </div>
            ` : `
              <div style="font-size: 0.82rem; color: var(--text-muted);">Review Note: ${escapeHtml(c.reviewNote || 'None')}</div>
            `}
          </div>
        `).join('');
      }

      document.getElementById('item-claims-dialog-content').innerHTML = content;
      openModal('item-claims-dialog');
    } catch (err) {
      showToast(err.message, 'error');
    }
  },

  async toggleItemResolved(id, currentStatus) {
    try {
      const newStatus = currentStatus === 'resolved' ? 'open' : 'resolved';
      await API.items.update(id, { status: newStatus }, false);
      showToast(`Item status updated to ${newStatus}`, 'success');
      this.loadUserDashboard();
      if (typeof App !== 'undefined') App.loadItems();
    } catch (err) {
      showToast(err.message, 'error');
    }
  },

  async deleteMyItem(id) {
    if (!confirm('Are you sure you want to permanently delete this listing?')) return;
    try {
      await API.items.delete(id);
      showToast('Item deleted successfully', 'info');
      this.loadUserDashboard();
      if (typeof App !== 'undefined') App.loadItems();
    } catch (err) {
      showToast(err.message, 'error');
    }
  },

  // --------------------------------------------------------------------------
  // ADMIN DASHBOARD & ANALYTICS CHARTS
  // --------------------------------------------------------------------------
  async loadAdminDashboard() {
    if (!Auth.isAdmin()) {
      showToast('Access denied: Admin credentials required.', 'error');
      return;
    }

    try {
      // 1. Fetch Stats
      const statsRes = await API.admin.getStats();
      const s = statsRes.stats;

      document.getElementById('admin-stat-total').textContent = s.totalItems;
      document.getElementById('admin-stat-lost').textContent = s.activeLost;
      document.getElementById('admin-stat-found').textContent = s.activeFound;
      document.getElementById('admin-stat-resolved').textContent = s.resolvedItems;
      document.getElementById('admin-stat-pending-claims').textContent = s.pendingClaims;
      document.getElementById('admin-stat-users').textContent = s.totalUsers;
      document.getElementById('admin-stat-recovery-rate').textContent = `${s.recoveryRate}%`;

      // 2. Render Analytics Charts
      this.renderCharts(s);

      // 3. Load All Items for moderation
      const itemsRes = await API.items.getAll({ limit: 100 });
      const itemsTable = document.getElementById('admin-items-table-body');
      if (itemsTable) {
        itemsTable.innerHTML = itemsRes.items.map(it => `
          <tr>
            <td><span class="type-pill ${it.type}">${it.type.toUpperCase()}</span></td>
            <td><strong>${escapeHtml(it.title)}</strong></td>
            <td>${escapeHtml(it.category)}</td>
            <td>${escapeHtml(it.location.building)}</td>
            <td><span class="status-pill ${it.status}">${it.status.toUpperCase()}</span></td>
            <td>
              <button class="btn btn-secondary btn-sm" onclick="Dashboard.toggleItemResolved('${it._id}', '${it.status}')">
                Toggle Status
              </button>
              <button class="btn btn-sm" style="color: #dc2626; border: none; background: none; cursor: pointer;" onclick="Dashboard.deleteAdminItem('${it._id}')">
                🗑️
              </button>
            </td>
          </tr>
        `).join('');
      }

      // 4. Load All Claims for moderation
      const claimsRes = await API.claims.getAllClaims();
      const claimsTable = document.getElementById('admin-claims-table-body');
      if (claimsTable) {
        claimsTable.innerHTML = claimsRes.claims.map(c => `
          <tr>
            <td><strong>${escapeHtml(c.item?.title || 'Unknown')}</strong></td>
            <td>${escapeHtml(c.claimant?.name || 'Unknown')} (${escapeHtml(c.claimant?.studentId || 'N/A')})</td>
            <td style="max-width: 250px; font-size: 0.82rem;">${escapeHtml(c.proofDetails)}</td>
            <td><span class="status-pill ${c.status}">${c.status.toUpperCase()}</span></td>
            <td>
              ${c.status === 'pending' ? `
                <button class="btn btn-sm btn-found" onclick="Claims.reviewClaim('${c._id}', 'approved')">Approve</button>
                <button class="btn btn-sm btn-lost" onclick="Claims.reviewClaim('${c._id}', 'rejected')">Reject</button>
              ` : `
                <span style="font-size: 0.8rem; color: var(--text-muted);">${escapeHtml(c.reviewNote || 'Processed')}</span>
              `}
            </td>
          </tr>
        `).join('');
      }

      // 5. Load Users List
      const usersRes = await API.admin.getUsers();
      const usersTable = document.getElementById('admin-users-table-body');
      if (usersTable) {
        usersTable.innerHTML = usersRes.users.map(u => `
          <tr>
            <td><strong>${escapeHtml(u.name)}</strong></td>
            <td>${escapeHtml(u.email)}</td>
            <td>${escapeHtml(u.studentId || '-')}</td>
            <td><span class="role-badge ${u.role}">${u.role}</span></td>
            <td>${new Date(u.createdAt).toLocaleDateString()}</td>
            <td>
              ${u.role !== 'admin' ? `
                <button class="btn btn-secondary btn-sm" onclick="Dashboard.changeUserRole('${u._id}', 'admin')">Make Admin</button>
              ` : `
                <button class="btn btn-secondary btn-sm" onclick="Dashboard.changeUserRole('${u._id}', 'student')">Make Student</button>
              `}
            </td>
          </tr>
        `).join('');
      }

    } catch (err) {
      showToast('Error loading admin dashboard: ' + err.message, 'error');
    }
  },

  async deleteAdminItem(id) {
    if (!confirm('Admin: Are you sure you want to permanently delete this listing?')) return;
    try {
      await API.items.delete(id);
      showToast('Item deleted by Admin', 'info');
      this.loadAdminDashboard();
      if (typeof App !== 'undefined') App.loadItems();
    } catch (err) {
      showToast(err.message, 'error');
    }
  },

  async changeUserRole(userId, newRole) {
    try {
      await API.admin.updateUserRole(userId, newRole);
      showToast(`User role updated to ${newRole}`, 'success');
      this.loadAdminDashboard();
    } catch (err) {
      showToast(err.message, 'error');
    }
  },

  renderCharts(stats) {
    // 1. Category Bar Chart (Dynamic SVG)
    const catContainer = document.getElementById('chart-category-container');
    if (catContainer && stats.categoryStats) {
      const entries = Object.entries(stats.categoryStats);
      const maxVal = Math.max(...entries.map(e => e[1]), 1);

      catContainer.innerHTML = entries.map(([cat, count]) => {
        const pct = Math.round((count / maxVal) * 100);
        return `
          <div style="margin-bottom: 0.65rem;">
            <div style="display: flex; justify-content: space-between; font-size: 0.82rem; margin-bottom: 0.2rem;">
              <span>${cat}</span>
              <strong>${count}</strong>
            </div>
            <div style="background-color: #f1f5f9; height: 10px; border-radius: 5px; overflow: hidden;">
              <div style="width: ${pct}%; background: linear-gradient(90deg, #8b1e2c, #d97706); height: 100%;"></div>
            </div>
          </div>
        `;
      }).join('');
    }

    // 2. Campus Building Chart
    const bldgContainer = document.getElementById('chart-building-container');
    if (bldgContainer && stats.buildingStats) {
      const entries = Object.entries(stats.buildingStats);
      const maxVal = Math.max(...entries.map(e => e[1]), 1);

      bldgContainer.innerHTML = entries.map(([bldg, count]) => {
        const pct = Math.round((count / maxVal) * 100);
        return `
          <div style="margin-bottom: 0.65rem;">
            <div style="display: flex; justify-content: space-between; font-size: 0.82rem; margin-bottom: 0.2rem;">
              <span style="white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 80%;">${bldg}</span>
              <strong>${count}</strong>
            </div>
            <div style="background-color: #f1f5f9; height: 10px; border-radius: 5px; overflow: hidden;">
              <div style="width: ${pct}%; background: linear-gradient(90deg, #059669, #0284c7); height: 100%;"></div>
            </div>
          </div>
        `;
      }).join('');
    }
  }
};
