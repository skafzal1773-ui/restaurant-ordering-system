/**
 * SAVORIA RESTAURANT MANAGEMENT SYSTEM - STATE STORE & DATA LAYER
 * Manages reactive data with automatic sync between REST API & LocalStorage
 */

const Store = {
  data: {
    restaurant: {
      name: "SAVORIA Bistro & Lounge",
      tagline: "Fine Dining & Culinary Excellence",
      phone: "+1 (555) 234-5678",
      email: "concierge@savoriabistro.com",
      address: "42 Culinary Boulevard, Gourmet District, NY 10012",
      taxRate: 0.05,
      currency: "$"
    },
    menu: [],
    tables: [],
    orders: [],
    reservations: [],
    users: [],
    cart: [],
    currentUser: null,
    activeCoupon: null,
    discountAmount: 0
  },

  isOnlineApi: false,

  canProbeBackendApi() {
    const host = window.location.hostname;
    if (window.location.protocol === 'file:') return false;
    return host === 'localhost' || host === '127.0.0.1';
  },

  async init() {
    // 1. Check local session for logged in user
    const savedUser = localStorage.getItem('savoria_current_user');
    if (savedUser) {
      try {
        this.data.currentUser = JSON.parse(savedUser);
      } catch (e) {
        console.error('Failed to parse saved user', e);
      }
    }

    // 2. Check local cart
    const savedCart = localStorage.getItem('savoria_cart');
    if (savedCart) {
      try {
        this.data.cart = JSON.parse(savedCart);
      } catch (e) {
        console.error('Failed to parse cart', e);
      }
    }

    // 3. Try fetching from Backend API only when running on local dev server
    if (this.canProbeBackendApi()) {
      try {
        const response = await fetch('./api/menu', { method: 'GET' });
        const contentType = response.headers.get('content-type') || '';
        if (response.ok && contentType.includes('application/json')) {
          this.isOnlineApi = true;
          const menuJson = await response.json();
          this.data.menu = menuJson.data || [];

          // Fetch tables
          const tablesRes = await fetch('./api/tables');
          if (tablesRes.ok) {
            const tablesJson = await tablesRes.json();
            this.data.tables = tablesJson.data || [];
          }

          // Fetch orders
          const ordersRes = await fetch('./api/orders');
          if (ordersRes.ok) {
            const ordersJson = await ordersRes.json();
            this.data.orders = ordersJson.data || [];
          }

          // Fetch reservations
          const resvRes = await fetch('./api/reservations');
          if (resvRes.ok) {
            const resvJson = await resvRes.json();
            this.data.reservations = resvJson.data || [];
          }

          // Fetch sample users for demo fallback
          const sampleData = await this.fetchSeedData();
          if (sampleData && sampleData.users) {
            this.data.users = sampleData.users;
          }

          console.log('Connected to Savoria REST Backend API');
          return;
        }
      } catch (err) {
        console.warn('Backend API unavailable, using static GitHub Pages / local storage mode.');
      }
    }

    // 4. Static / GitHub Pages Mode: Load from LocalStorage or Seed JSON
    this.isOnlineApi = false;
    const localDb = localStorage.getItem('savoria_db');
    if (localDb) {
      try {
        const parsed = JSON.parse(localDb);
        this.data.menu = parsed.menu || [];
        this.data.tables = parsed.tables || [];
        this.data.orders = parsed.orders || [];
        this.data.reservations = parsed.reservations || [];
        this.data.users = parsed.users || [];
        if (parsed.restaurant) this.data.restaurant = parsed.restaurant;
        if (this.data.menu.length > 0 && this.data.users.length > 0) {
          return;
        }
      } catch (e) {
        console.error('Error loading local DB', e);
      }
    }

    // Load from ./data/sample-data.json
    const seed = await this.fetchSeedData();
    if (seed) {
      this.data.menu = seed.menu || [];
      this.data.tables = seed.tables || [];
      this.data.orders = seed.orders || [];
      this.data.reservations = seed.reservations || [];
      this.data.users = seed.users || [];
      if (seed.restaurant) this.data.restaurant = seed.restaurant;
      this.persistLocalDb();
    }
  },

  async fetchSeedData() {
    try {
      const res = await fetch('./data/sample-data.json');
      if (res.ok) return await res.json();
    } catch (e) {
      console.error('Failed to load ./data/sample-data.json', e);
    }
    return null;
  },

  persistLocalDb() {
    const payload = {
      restaurant: this.data.restaurant,
      menu: this.data.menu,
      tables: this.data.tables,
      orders: this.data.orders,
      reservations: this.data.reservations,
      users: this.data.users
    };
    localStorage.setItem('savoria_db', JSON.stringify(payload));
  },

  saveCart() {
    localStorage.setItem('savoria_cart', JSON.stringify(this.data.cart));
    if (window.Cart) Cart.updateBadges();
  },

  setCurrentUser(user) {
    this.data.currentUser = user;
    if (user) {
      localStorage.setItem('savoria_current_user', JSON.stringify(user));
    } else {
      localStorage.removeItem('savoria_current_user');
    }
  }
};
