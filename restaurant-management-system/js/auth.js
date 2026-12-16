/**
 * SAVORIA RESTAURANT MANAGEMENT SYSTEM - AUTHENTICATION MODULE
 */

const Auth = {
  init() {
    this.renderAuthState();
    this.bindEvents();
  },

  isLoggedIn() {
    return Boolean(Store.data.currentUser);
  },

  isAdmin() {
    return Store.data.currentUser && Store.data.currentUser.role === 'admin';
  },

  getCurrentUser() {
    return Store.data.currentUser;
  },

  async login(email, password) {
    if (!email || !password) {
      App.toast('Please enter both email and password', 'error');
      return false;
    }

    if (Store.isOnlineApi) {
      try {
        const res = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password })
        });
        const result = await res.json();
        if (result.success) {
          Store.setCurrentUser(result.user);
          this.renderAuthState();
          App.toast(`Welcome back, ${result.user.name}!`, 'success');
          return true;
        } else {
          App.toast(result.message || 'Login failed', 'error');
          return false;
        }
      } catch (err) {
        console.warn('API login failed, falling back to local DB check', err);
      }
    }

    // Local DB Fallback
    const user = Store.data.users.find(u => u.email.toLowerCase() === email.toLowerCase() && u.password === password);
    if (user) {
      const safeUser = { ...user };
      delete safeUser.password;
      Store.setCurrentUser(safeUser);
      this.renderAuthState();
      App.toast(`Welcome back, ${safeUser.name}!`, 'success');
      return true;
    } else {
      App.toast('Invalid email or password', 'error');
      return false;
    }
  },

  async register(name, email, password, phone) {
    if (!name || !email || !password) {
      App.toast('Please fill in all required fields', 'error');
      return false;
    }

    if (Store.isOnlineApi) {
      try {
        const res = await fetch('/api/auth/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name, email, password, phone })
        });
        const result = await res.json();
        if (result.success) {
          Store.setCurrentUser(result.user);
          this.renderAuthState();
          App.toast(`Account created! Welcome, ${result.user.name}`, 'success');
          return true;
        } else {
          App.toast(result.message || 'Registration failed', 'error');
          return false;
        }
      } catch (err) {
        console.warn('API register failed, falling back to local registration', err);
      }
    }

    // Local DB Fallback
    const existing = Store.data.users.find(u => u.email.toLowerCase() === email.toLowerCase());
    if (existing) {
      App.toast('An account with this email already exists', 'error');
      return false;
    }

    const newUser = {
      id: `usr-${Date.now().toString().slice(-4)}`,
      name,
      email,
      password,
      phone: phone || '',
      role: 'customer',
      joinedDate: new Date().toISOString().split('T')[0]
    };

    Store.data.users.push(newUser);
    Store.persistLocalDb();

    const safeUser = { ...newUser };
    delete safeUser.password;
    Store.setCurrentUser(safeUser);
    this.renderAuthState();
    App.toast(`Account created! Welcome, ${safeUser.name}`, 'success');
    return true;
  },

  logout() {
    Store.setCurrentUser(null);
    this.renderAuthState();
    App.toast('You have been logged out safely', 'info');
    App.navigate('home');
  },

  quickDemoLogin(role) {
    if (role === 'admin') {
      this.login('admin@savoria.com', 'admin123').then(success => {
        if (success) App.navigate('admin-dashboard');
      });
    } else {
      this.login('alex@example.com', 'pass123').then(success => {
        if (success) App.navigate('menu');
      });
    }
  },

  renderAuthState() {
    const user = this.getCurrentUser();
    const navUserContainer = document.getElementById('navUserSection');
    const adminNavLink = document.getElementById('navAdminLink');
    const customerNavLink = document.getElementById('navCustomerLink');

    if (!navUserContainer) return;

    if (user) {
      if (adminNavLink) {
        adminNavLink.style.display = user.role === 'admin' ? 'inline-flex' : 'none';
      }
      if (customerNavLink) {
        customerNavLink.style.display = 'inline-flex';
      }

      navUserContainer.innerHTML = `
        <div class="relative group">
          <button class="flex items-center gap-2 p-1.5 px-3 rounded-full bg-slate-100 hover:bg-slate-200 transition text-sm font-medium text-slate-800">
            <div class="w-7 h-7 rounded-full bg-gradient-to-tr from-amber-500 to-rose-500 text-white flex items-center justify-center font-bold text-xs uppercase">
              ${user.name.charAt(0)}
            </div>
            <span class="hidden md:inline max-w-[120px] truncate">${user.name}</span>
            <span class="text-[10px] uppercase font-bold px-1.5 py-0.5 rounded ${user.role === 'admin' ? 'bg-rose-100 text-rose-700' : 'bg-amber-100 text-amber-700'}">
              ${user.role}
            </span>
            <i class="fa-solid fa-chevron-down text-xs text-slate-400"></i>
          </button>
          <div class="absolute right-0 mt-1 w-48 bg-white rounded-xl shadow-lg border border-slate-100 py-1.5 hidden group-hover:block hover:block z-50">
            <div class="px-4 py-2 border-b border-slate-100">
              <p class="text-xs text-slate-400 font-medium">Signed in as</p>
              <p class="text-sm font-semibold text-slate-800 truncate">${user.email}</p>
            </div>
            ${user.role === 'admin' ? `
              <a href="#admin-dashboard" class="flex items-center gap-2 px-4 py-2 text-sm text-slate-700 hover:bg-orange-50 hover:text-orange-600 transition">
                <i class="fa-solid fa-chart-line w-4"></i> Admin Panel
              </a>
            ` : ''}
            <a href="#customer-dashboard" class="flex items-center gap-2 px-4 py-2 text-sm text-slate-700 hover:bg-orange-50 hover:text-orange-600 transition">
              <i class="fa-solid fa-user-circle w-4"></i> My Dashboard
            </a>
            <a href="#order" class="flex items-center gap-2 px-4 py-2 text-sm text-slate-700 hover:bg-orange-50 hover:text-orange-600 transition">
              <i class="fa-solid fa-receipt w-4"></i> My Orders
            </a>
            <button onclick="Auth.logout()" class="w-full text-left flex items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition border-t border-slate-100 mt-1">
              <i class="fa-solid fa-right-from-bracket w-4"></i> Sign Out
            </button>
          </div>
        </div>
      `;
    } else {
      if (adminNavLink) adminNavLink.style.display = 'none';
      if (customerNavLink) customerNavLink.style.display = 'none';

      navUserContainer.innerHTML = `
        <a href="#auth" class="btn-primary text-sm py-2 px-4">
          <i class="fa-solid fa-user text-xs"></i> Sign In
        </a>
      `;
    }
  },

  bindEvents() {
    // Handled in auth view forms
  }
};
