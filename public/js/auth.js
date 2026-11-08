// ==========================================================================
// SAI UNIVERSITY CAMPUS LOST & FOUND - AUTHENTICATION MODULE
// ==========================================================================

const Auth = {
  getToken() {
    return localStorage.getItem('token');
  },

  getUser() {
    try {
      const u = localStorage.getItem('user');
      return u ? JSON.parse(u) : null;
    } catch {
      return null;
    }
  },

  isAuthenticated() {
    return !!this.getToken();
  },

  isAdmin() {
    const u = this.getUser();
    return u && u.role === 'admin';
  },

  setSession(token, user) {
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(user));
    window.dispatchEvent(new CustomEvent('auth-state-changed', { detail: { user } }));
  },

  clearSession() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.dispatchEvent(new CustomEvent('auth-state-changed', { detail: { user: null } }));
  },

  async login(email, password) {
    try {
      const res = await API.auth.login({ email, password });
      this.setSession(res.token, res.user);
      showToast(`Welcome back, ${res.user.name}!`, 'success');
      return res;
    } catch (err) {
      showToast(err.message, 'error');
      throw err;
    }
  },

  async register(userData) {
    try {
      const res = await API.auth.register(userData);
      this.setSession(res.token, res.user);
      showToast(`Registration successful! Welcome, ${res.user.name}.`, 'success');
      return res;
    } catch (err) {
      showToast(err.message, 'error');
      throw err;
    }
  },

  logout() {
    this.clearSession();
    showToast('Logged out successfully.', 'info');
  }
};

// Global Event Listeners for Auth Modals & Demo buttons
document.addEventListener('DOMContentLoaded', () => {
  const authModal = document.getElementById('auth-modal');
  const loginTabBtn = document.getElementById('tab-login-btn');
  const registerTabBtn = document.getElementById('tab-register-btn');
  const loginPane = document.getElementById('pane-login');
  const registerPane = document.getElementById('pane-register');

  // Tab switching
  if (loginTabBtn && registerTabBtn) {
    loginTabBtn.addEventListener('click', () => {
      loginTabBtn.classList.add('active');
      registerTabBtn.classList.remove('active');
      loginPane.classList.add('active');
      registerPane.classList.remove('active');
    });

    registerTabBtn.addEventListener('click', () => {
      registerTabBtn.classList.add('active');
      loginTabBtn.classList.remove('active');
      registerPane.classList.add('active');
      loginPane.classList.remove('active');
    });
  }

  // Quick Demo Autofill Buttons
  const fillStudentBtn = document.getElementById('demo-fill-student');
  const fillAdminBtn = document.getElementById('demo-fill-admin');

  if (fillStudentBtn) {
    fillStudentBtn.addEventListener('click', () => {
      document.getElementById('login-email').value = 'aarav.sharma@saiuniversity.edu.in';
      document.getElementById('login-password').value = 'Password@123';
      showToast('Student credentials filled!', 'info');
    });
  }

  if (fillAdminBtn) {
    fillAdminBtn.addEventListener('click', () => {
      document.getElementById('login-email').value = 'admin@saiuniversity.edu.in';
      document.getElementById('login-password').value = 'Password@123';
      showToast('Admin credentials filled!', 'info');
    });
  }

  // Login Form Submission
  const loginForm = document.getElementById('login-form');
  if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const alertBox = document.getElementById('auth-modal-alert');
      const modalBody = document.querySelector('#auth-modal .modal-body');
      if (alertBox) alertBox.style.display = 'none';

      const email = document.getElementById('login-email').value.trim();
      const password = document.getElementById('login-password').value;
      const submitBtn = loginForm.querySelector('button[type="submit"]');

      try {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Logging in...';
        await Auth.login(email, password);
        closeModal('auth-modal');
        loginForm.reset();
      } catch (err) {
        if (alertBox) {
          alertBox.textContent = `⚠️ Login failed: ${err.message}`;
          alertBox.style.display = 'flex';
        }
        if (modalBody) modalBody.scrollTo({ top: 0, behavior: 'smooth' });
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Sign In';
      }
    });
  }

  // Register Form Submission
  const registerForm = document.getElementById('register-form');
  if (registerForm) {
    registerForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const alertBox = document.getElementById('auth-modal-alert');
      const modalBody = document.querySelector('#auth-modal .modal-body');
      if (alertBox) alertBox.style.display = 'none';

      const name = document.getElementById('reg-name').value.trim();
      const email = document.getElementById('reg-email').value.trim();
      const password = document.getElementById('reg-password').value;
      const studentId = document.getElementById('reg-student-id').value.trim();
      const phone = document.getElementById('reg-phone').value.trim();
      const department = document.getElementById('reg-dept').value;
      const submitBtn = registerForm.querySelector('button[type="submit"]');

      try {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Creating Account...';
        await Auth.register({ name, email, password, studentId, phone, department });
        closeModal('auth-modal');
        registerForm.reset();
      } catch (err) {
        if (alertBox) {
          alertBox.textContent = `⚠️ Registration error: ${err.message}`;
          alertBox.style.display = 'flex';
        }
        if (modalBody) modalBody.scrollTo({ top: 0, behavior: 'smooth' });
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Create Student Account';
      }
    });
  }
});
