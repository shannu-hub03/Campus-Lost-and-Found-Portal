// ==========================================================================
// SAI UNIVERSITY CAMPUS LOST & FOUND - CLAIMS MODULE
// ==========================================================================

const Claims = {
  activeClaimItemId: null,

  openClaimModal(itemId, itemTitle) {
    if (!Auth.isAuthenticated()) {
      showToast('Please log in to submit a claim for this item.', 'error');
      openModal('auth-modal');
      return;
    }

    this.activeClaimItemId = itemId;
    document.getElementById('claim-item-id').value = itemId;
    document.getElementById('claim-item-title-display').textContent = itemTitle;
    
    const user = Auth.getUser();
    if (user && user.phone) {
      document.getElementById('claim-phone').value = user.phone;
    }
    
    openModal('claim-modal');
  },

  async submitClaim(e) {
    e.preventDefault();
    const itemId = document.getElementById('claim-item-id').value;
    const proofDetails = document.getElementById('claim-proof').value.trim();
    const contactPhone = document.getElementById('claim-phone').value.trim();
    const submitBtn = document.getElementById('claim-submit-btn');

    if (!proofDetails || !contactPhone) {
      showToast('Please provide proof details and phone number.', 'error');
      return;
    }

    try {
      submitBtn.disabled = true;
      submitBtn.textContent = 'Submitting Claim...';

      const res = await API.claims.create({
        itemId,
        proofDetails,
        contactPhone
      });

      showToast(res.message, 'success');
      closeModal('claim-modal');
      document.getElementById('claim-form').reset();

      // Refresh listings and dashboards
      if (typeof App !== 'undefined' && App.loadItems) {
        App.loadItems();
      }
      if (typeof Dashboard !== 'undefined' && Dashboard.loadUserDashboard) {
        Dashboard.loadUserDashboard();
      }
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = 'Submit Ownership Claim';
    }
  },

  async reviewClaim(claimId, status) {
    const reviewNote = prompt(`Optional note for ${status.toUpperCase()} decision (e.g. "Sticker verified" or "Different brand"):`, '') || '';

    try {
      const res = await API.claims.updateStatus(claimId, { status, reviewNote });
      showToast(res.message, 'success');
      
      // Refresh current views
      if (typeof Dashboard !== 'undefined') {
        Dashboard.loadUserDashboard();
        Dashboard.loadAdminDashboard();
      }
      if (typeof App !== 'undefined' && App.loadItems) {
        App.loadItems();
      }
    } catch (err) {
      showToast(err.message, 'error');
    }
  }
};

document.addEventListener('DOMContentLoaded', () => {
  const claimForm = document.getElementById('claim-form');
  if (claimForm) {
    claimForm.addEventListener('submit', (e) => Claims.submitClaim(e));
  }
});
