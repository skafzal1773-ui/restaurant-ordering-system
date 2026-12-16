/**
 * SAVORIA RESTAURANT MANAGEMENT SYSTEM - CART & PRICING MODULE
 */

const Cart = {
  addItem(item, quantity = 1) {
    const existing = Store.data.cart.find(i => i.id === item.id);
    if (existing) {
      existing.quantity += quantity;
    } else {
      Store.data.cart.push({
        id: item.id,
        name: item.name,
        price: item.price,
        image: item.image,
        category: item.category,
        isVeg: item.isVeg,
        quantity: quantity,
        instructions: ''
      });
    }
    Store.saveCart();
    App.toast(`Added ${item.name} to cart`, 'success');
    this.updateBadges();
  },

  updateQuantity(id, delta) {
    const item = Store.data.cart.find(i => i.id === id);
    if (!item) return;

    item.quantity += delta;
    if (item.quantity <= 0) {
      this.removeItem(id);
      return;
    }

    Store.saveCart();
    this.updateBadges();
    this.renderCartView();
  },

  removeItem(id) {
    Store.data.cart = Store.data.cart.filter(i => i.id !== id);
    Store.saveCart();
    this.updateBadges();
    this.renderCartView();
    App.toast('Item removed from cart', 'info');
  },

  updateInstructions(id, text) {
    const item = Store.data.cart.find(i => i.id === id);
    if (item) {
      item.instructions = text;
      Store.saveCart();
    }
  },

  clear() {
    Store.data.cart = [];
    Store.data.activeCoupon = null;
    Store.data.discountAmount = 0;
    Store.saveCart();
    this.updateBadges();
  },

  applyCoupon(code) {
    if (!code) {
      App.toast('Please enter a coupon code', 'error');
      return false;
    }
    const clean = code.trim().toUpperCase();
    if (clean === 'WELCOME10') {
      Store.data.activeCoupon = 'WELCOME10';
      App.toast('Promo code WELCOME10 applied! 10% discount added.', 'success');
      this.renderCartView();
      return true;
    } else if (clean === 'FEAST20') {
      Store.data.activeCoupon = 'FEAST20';
      App.toast('Promo code FEAST20 applied! 20% discount added.', 'success');
      this.renderCartView();
      return true;
    } else {
      App.toast('Invalid promo code. Try WELCOME10 or FEAST20', 'error');
      return false;
    }
  },

  removeCoupon() {
    Store.data.activeCoupon = null;
    this.renderCartView();
    App.toast('Coupon removed', 'info');
  },

  getCalculations() {
    const subtotal = Store.data.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    let discount = 0;

    if (Store.data.activeCoupon === 'WELCOME10') {
      discount = subtotal * 0.10;
    } else if (Store.data.activeCoupon === 'FEAST20') {
      discount = subtotal * 0.20;
    }

    const taxableAmount = Math.max(0, subtotal - discount);
    const tax = taxableAmount * Store.data.restaurant.taxRate;
    const total = taxableAmount + tax;

    return {
      subtotal: parseFloat(subtotal.toFixed(2)),
      discount: parseFloat(discount.toFixed(2)),
      tax: parseFloat(tax.toFixed(2)),
      total: parseFloat(total.toFixed(2)),
      itemCount: Store.data.cart.reduce((sum, item) => sum + item.quantity, 0)
    };
  },

  updateBadges() {
    const count = Store.data.cart.reduce((sum, item) => sum + item.quantity, 0);
    const badges = document.querySelectorAll('.cart-badge-count');
    badges.forEach(b => {
      b.textContent = count;
      b.style.display = count > 0 ? 'flex' : 'none';
    });
  },

  renderCartView() {
    const container = document.getElementById('cartViewContainer');
    if (!container) return;

    const { subtotal, discount, tax, total, itemCount } = this.getCalculations();

    if (Store.data.cart.length === 0) {
      container.innerHTML = `
        <div class="text-center py-16 px-4">
          <div class="w-24 h-24 mx-auto mb-6 rounded-full bg-orange-50 flex items-center justify-center text-orange-500 text-3xl">
            <i class="fa-solid fa-basket-shopping"></i>
          </div>
          <h3 class="text-2xl font-bold text-slate-800 mb-2">Your Dining Cart is Empty</h3>
          <p class="text-slate-500 max-w-md mx-auto mb-6">Explore our chef-curated culinary menu and add delicious starters, gourmet entrees, or refreshing beverages.</p>
          <a href="#menu" class="btn-primary inline-flex">
            <i class="fa-solid fa-utensils"></i> Browse Food Menu
          </a>
        </div>
      `;
      return;
    }

    container.innerHTML = `
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <!-- Cart Items List -->
        <div class="lg:col-span-2 space-y-4">
          <div class="flex items-center justify-between pb-3 border-b border-slate-200">
            <h2 class="text-xl font-bold text-slate-800">Review Items (${itemCount})</h2>
            <button onclick="Cart.clear()" class="text-sm text-red-600 hover:text-red-700 font-medium">
              <i class="fa-regular fa-trash-can"></i> Clear All
            </button>
          </div>

          <div class="space-y-4">
            ${Store.data.cart.map(item => `
              <div class="glass-card p-4 flex flex-col sm:flex-row items-center gap-4">
                <img src="${item.image}" alt="${item.name}" class="w-20 h-20 rounded-xl object-cover flex-shrink-0" onerror="this.src='https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=400&q=80'">
                <div class="flex-grow text-center sm:text-left">
                  <div class="flex items-center justify-center sm:justify-start gap-2 mb-1">
                    <span class="${item.isVeg ? 'badge-veg' : 'badge-nonveg'}"></span>
                    <h4 class="font-bold text-slate-800">${item.name}</h4>
                  </div>
                  <p class="text-xs text-slate-500 mb-2">${item.category} &bull; $${item.price.toFixed(2)} each</p>
                  
                  <input type="text" placeholder="Cooking notes (e.g. less salt, extra spicy)" 
                    value="${item.instructions || ''}" 
                    onchange="Cart.updateInstructions('${item.id}', this.value)"
                    class="text-xs w-full max-w-sm px-2.5 py-1.5 border border-slate-200 rounded-lg bg-slate-50 focus:bg-white focus:border-orange-500 outline-none">
                </div>

                <div class="flex sm:flex-col items-center justify-between gap-3 w-full sm:w-auto">
                  <div class="flex items-center border border-slate-200 rounded-lg overflow-hidden bg-white">
                    <button onclick="Cart.updateQuantity('${item.id}', -1)" class="w-8 h-8 flex items-center justify-center text-slate-600 hover:bg-slate-100 transition font-bold">-</button>
                    <span class="w-8 text-center text-sm font-semibold text-slate-800">${item.quantity}</span>
                    <button onclick="Cart.updateQuantity('${item.id}', 1)" class="w-8 h-8 flex items-center justify-center text-slate-600 hover:bg-slate-100 transition font-bold">+</button>
                  </div>
                  <div class="text-right">
                    <p class="font-bold text-slate-900">$${(item.price * item.quantity).toFixed(2)}</p>
                    <button onclick="Cart.removeItem('${item.id}')" class="text-xs text-red-500 hover:underline">Remove</button>
                  </div>
                </div>
              </div>
            `).join('')}
          </div>
        </div>

        <!-- Order Summary & Checkout Card -->
        <div class="lg:col-span-1">
          <div class="glass-card p-6 sticky top-24">
            <h3 class="text-lg font-bold text-slate-900 pb-3 border-b border-slate-200 mb-4">Billing Summary</h3>

            <!-- Promo Code Section -->
            <div class="mb-5">
              <label class="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1.5">Have a Coupon?</label>
              <div class="flex gap-2">
                <input type="text" id="couponCodeInput" placeholder="Try FEAST20 or WELCOME10" 
                  value="${Store.data.activeCoupon || ''}"
                  class="flex-grow px-3 py-2 text-sm border border-slate-200 rounded-lg uppercase font-mono tracking-wider focus:border-orange-500 outline-none">
                ${Store.data.activeCoupon ? `
                  <button onclick="Cart.removeCoupon()" class="px-3 py-2 bg-red-100 text-red-600 hover:bg-red-200 rounded-lg text-xs font-bold transition">
                    Remove
                  </button>
                ` : `
                  <button onclick="Cart.applyCoupon(document.getElementById('couponCodeInput').value)" class="px-3 py-2 bg-slate-900 text-white hover:bg-slate-800 rounded-lg text-xs font-bold transition">
                    Apply
                  </button>
                `}
              </div>
              <p class="text-[11px] text-amber-600 mt-1 flex items-center gap-1">
                <i class="fa-solid fa-tag"></i> Use <strong>WELCOME10</strong> (10% off) or <strong>FEAST20</strong> (20% off)
              </p>
            </div>

            <!-- Price Breakdown -->
            <div class="space-y-2.5 text-sm text-slate-600 pb-4 border-b border-slate-200 mb-4">
              <div class="flex justify-between">
                <span>Subtotal</span>
                <span class="font-semibold text-slate-800">$${subtotal.toFixed(2)}</span>
              </div>
              ${discount > 0 ? `
                <div class="flex justify-between text-green-600 font-medium">
                  <span>Discount (${Store.data.activeCoupon})</span>
                  <span>-$${discount.toFixed(2)}</span>
                </div>
              ` : ''}
              <div class="flex justify-between">
                <span>Govt Taxes (5% GST/VAT)</span>
                <span class="font-semibold text-slate-800">$${tax.toFixed(2)}</span>
              </div>
            </div>

            <!-- Total Amount -->
            <div class="flex justify-between items-center mb-6">
              <span class="text-base font-bold text-slate-900">Grand Total</span>
              <span class="text-2xl font-black text-orange-600">$${total.toFixed(2)}</span>
            </div>

            <!-- Actions -->
            <div class="space-y-3">
              <a href="#order" class="btn-primary w-full py-3.5 text-center shadow-lg font-bold flex items-center justify-center gap-2">
                <span>Proceed to Order</span>
                <i class="fa-solid fa-arrow-right text-xs"></i>
              </a>
              <a href="#menu" class="btn-secondary w-full py-2.5 text-center text-xs">
                <i class="fa-solid fa-plus"></i> Add More Dishes
              </a>
            </div>

            <div class="mt-4 pt-4 border-t border-slate-100 flex items-center justify-center gap-4 text-xs text-slate-400">
              <span class="flex items-center gap-1"><i class="fa-solid fa-shield-halved text-green-500"></i> Secure Billing</span>
              <span class="flex items-center gap-1"><i class="fa-solid fa-bell-concierge text-orange-500"></i> Fresh Prep</span>
            </div>
          </div>
        </div>
      </div>
    `;
  }
};
