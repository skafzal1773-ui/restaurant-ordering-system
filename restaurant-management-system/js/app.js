/**
 * SAVORIA RESTAURANT MANAGEMENT SYSTEM - MAIN APP CONTROLLER & ROUTER
 */

const App = {
  activeView: 'home',

  async init() {
    // 1. Initialize data store
    await Store.init();

    // 2. Initialize sub-modules
    Auth.init();
    Cart.updateBadges();

    // 3. Setup hash router
    window.addEventListener('hashchange', () => this.handleRouting());
    this.handleRouting();

    // 4. Setup mobile menu listeners
    this.setupMobileMenu();

    console.log('SAVORIA Restaurant Management System Initialized Successfully.');
  },

  handleRouting() {
    const rawHash = window.location.hash.replace('#', '') || 'home';
    const [viewName] = rawHash.split('?');

    this.navigate(viewName, false);
  },

  navigate(viewName, updateHash = true) {
    const validViews = [
      'home',
      'auth',
      'menu',
      'cart',
      'order',
      'reservation',
      'billing',
      'customer-dashboard',
      'admin-dashboard',
      'contact'
    ];

    let targetView = validViews.includes(viewName) ? viewName : 'home';

    // Protection check for Admin Dashboard
    if (targetView === 'admin-dashboard' && !Auth.isAdmin()) {
      this.toast('Admin privileges required to access Admin Dashboard. Please log in as Admin.', 'warning');
      targetView = 'auth';
    }

    this.activeView = targetView;

    if (updateHash && window.location.hash !== `#${targetView}`) {
      window.location.hash = `#${targetView}`;
    }

    // Hide all view containers
    document.querySelectorAll('.view-container').forEach(el => {
      el.classList.add('hidden');
    });

    // Show target view container
    const activeEl = document.getElementById(`view-${targetView}`);
    if (activeEl) {
      activeEl.classList.remove('hidden');
      activeEl.classList.add('animate-fade-in');
    }

    // Update active nav links
    document.querySelectorAll('.nav-link').forEach(link => {
      const href = link.getAttribute('href');
      if (href === `#${targetView}`) {
        link.classList.add('active');
      } else {
        link.classList.remove('active');
      }
    });

    // Scroll to top
    window.scrollTo({ top: 0, behavior: 'smooth' });

    // View-specific initializations
    this.onViewActivated(targetView);
  },

  onViewActivated(view) {
    switch (view) {
      case 'home':
        this.renderHomeSpecials();
        break;
      case 'menu':
        Menu.init();
        break;
      case 'cart':
        Cart.renderCartView();
        break;
      case 'order':
        Order.init();
        break;
      case 'reservation':
        Reservation.init();
        break;
      case 'billing':
        if (!Billing.currentOrder && Store.data.orders.length > 0) {
          Billing.showInvoice(Store.data.orders[0]);
        }
        break;
      case 'customer-dashboard':
        this.renderCustomerDashboard();
        break;
      case 'admin-dashboard':
        Admin.init();
        break;
      default:
        break;
    }
  },

  renderHomeSpecials() {
    const container = document.getElementById('homePopularGrid');
    if (!container) return;

    // Show chef specials or top rated
    const specials = Store.data.menu.filter(i => i.isChefSpecial || i.rating >= 4.8).slice(0, 4);

    container.innerHTML = specials.map(item => `
      <div class="food-card">
        <div class="food-image-wrapper">
          <img src="${item.image}" alt="${item.name}" loading="lazy" onerror="this.src='https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=600&q=80'">
          <div class="absolute top-3 left-3 flex gap-1 z-10">
            <span class="bg-white/95 px-2 py-0.5 rounded text-[11px] font-bold text-slate-800 shadow-sm flex items-center gap-1">
              <span class="${item.isVeg ? 'badge-veg' : 'badge-nonveg'}"></span>
              ${item.isVeg ? 'Veg' : 'Non-Veg'}
            </span>
            <span class="bg-amber-500 text-white px-2 py-0.5 rounded text-[11px] font-bold shadow-sm flex items-center gap-1">
              <i class="fa-solid fa-crown text-[10px]"></i> Popular
            </span>
          </div>
        </div>

        <div class="p-5 flex flex-col flex-grow justify-between">
          <div>
            <div class="flex items-center justify-between text-xs text-slate-500 mb-1">
              <span class="font-semibold text-orange-600 uppercase text-[10px]">${item.category}</span>
              <span class="flex items-center gap-1 text-slate-400">
                <i class="fa-solid fa-star text-amber-400"></i> ${item.rating || 4.9}
              </span>
            </div>
            <h3 class="font-bold text-base text-slate-900 mb-1.5">${item.name}</h3>
            <p class="text-xs text-slate-500 line-clamp-2 leading-relaxed mb-4">${item.description}</p>
          </div>

          <div class="pt-3 border-t border-slate-100 flex items-center justify-between">
            <span class="text-lg font-black text-slate-900">$${item.price.toFixed(2)}</span>
            <button onclick="Cart.addItem(${JSON.stringify(item).replace(/"/g, '&quot;')})" class="btn-primary py-2 px-3 text-xs">
              <i class="fa-solid fa-plus"></i> Add
            </button>
          </div>
        </div>
      </div>
    `).join('');
  },

  renderCustomerDashboard() {
    const user = Store.data.currentUser;
    const nameEl = document.getElementById('custDashName');
    const emailEl = document.getElementById('custDashEmail');
    const phoneEl = document.getElementById('custDashPhone');

    if (nameEl) nameEl.textContent = user ? user.name : 'Valued Patron';
    if (emailEl) emailEl.textContent = user ? user.email : 'guest@example.com';
    if (phoneEl) phoneEl.textContent = user ? (user.phone || '+1 (555) 0144') : '+1 (555) 0144';

    // Render active/previous orders
    Order.renderCustomerOrders();

    // Render customer reservations
    this.renderCustomerReservations();
  },

  renderCustomerReservations() {
    const container = document.getElementById('customerReservationsContainer');
    if (!container) return;

    const user = Store.data.currentUser;
    let list = Store.data.reservations;
    if (user && user.role !== 'admin') {
      list = list.filter(r => r.customerId === user.id || r.customerEmail === user.email);
    }

    if (list.length === 0) {
      container.innerHTML = `
        <div class="text-center py-8 text-slate-400 text-xs">
          <p>No table reservations booked yet.</p>
          <a href="#reservation" class="text-orange-600 font-bold hover:underline mt-1 inline-block">Book a Table Now</a>
        </div>
      `;
      return;
    }

    container.innerHTML = list.map(r => `
      <div class="glass-card p-4 flex flex-col sm:flex-row justify-between sm:items-center gap-3">
        <div>
          <div class="flex items-center gap-2 mb-1">
            <span class="font-bold text-slate-900 font-mono text-sm">${r.id}</span>
            <span class="text-[10px] font-bold px-2 py-0.5 rounded-full ${r.status === 'Confirmed' ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-700'}">${r.status}</span>
          </div>
          <p class="text-xs text-slate-600">Table <strong class="text-orange-600">${r.tableNumber}</strong> &bull; ${r.date} at ${r.time}</p>
          <p class="text-[11px] text-slate-400">${r.guests} Guests (${r.occasion})</p>
        </div>
        <div class="flex gap-2">
          <span class="text-xs bg-slate-100 px-3 py-1.5 rounded-lg text-slate-700 font-medium">
            <i class="fa-solid fa-circle-check text-emerald-500 mr-1"></i> Reserved
          </span>
        </div>
      </div>
    `).join('');
  },

  setupMobileMenu() {
    const btn = document.getElementById('mobileMenuToggle');
    const menu = document.getElementById('mobileNavDrawer');
    if (!btn || !menu) return;

    btn.addEventListener('click', () => {
      menu.classList.toggle('hidden');
    });

    // Close when clicking nav links inside
    menu.querySelectorAll('a').forEach(a => {
      a.addEventListener('click', () => {
        menu.classList.add('hidden');
      });
    });
  },

  toast(message, type = 'info') {
    const toastContainer = document.getElementById('toastNotifications');
    if (!toastContainer) return;

    const el = document.createElement('div');
    el.className = `p-3 px-4 rounded-xl shadow-lg border text-sm font-semibold flex items-center gap-2.5 transform transition-all duration-300 translate-y-2 opacity-0 ${
      type === 'success' ? 'bg-emerald-50 text-emerald-900 border-emerald-200' :
      type === 'error' ? 'bg-rose-50 text-rose-900 border-rose-200' :
      type === 'warning' ? 'bg-amber-50 text-amber-900 border-amber-200' :
      'bg-slate-900 text-white border-slate-800'
    }`;

    let icon = '<i class="fa-solid fa-circle-info text-blue-400"></i>';
    if (type === 'success') icon = '<i class="fa-solid fa-circle-check text-emerald-500"></i>';
    if (type === 'error') icon = '<i class="fa-solid fa-circle-exclamation text-rose-500"></i>';
    if (type === 'warning') icon = '<i class="fa-solid fa-triangle-exclamation text-amber-500"></i>';

    el.innerHTML = `${icon} <span>${message}</span>`;
    toastContainer.appendChild(el);

    // Animate in
    requestAnimationFrame(() => {
      el.classList.remove('translate-y-2', 'opacity-0');
    });

    // Auto remove
    setTimeout(() => {
      el.classList.add('opacity-0', 'translate-y-2');
      setTimeout(() => el.remove(), 300);
    }, 3500);
  }
};

// Initialize on DOM ready
document.addEventListener('DOMContentLoaded', () => {
  App.init();
});
