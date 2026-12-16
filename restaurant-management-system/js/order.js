/**
 * SAVORIA RESTAURANT MANAGEMENT SYSTEM - ORDER MANAGEMENT MODULE
 */

const Order = {
  currentOrderType: 'Dine-in',
  selectedPaymentMethod: 'Credit Card',
  activeTrackingOrderId: null,

  init() {
    this.renderOrderPlacement();
    this.renderCustomerOrders();
  },

  setOrderType(type) {
    this.currentOrderType = type;
    const dineInFields = document.getElementById('dineInFields');
    const takeawayFields = document.getElementById('takeawayFields');
    const btnDineIn = document.getElementById('btnOrderTypeDineIn');
    const btnTakeaway = document.getElementById('btnOrderTypeTakeaway');

    if (type === 'Dine-in') {
      if (dineInFields) dineInFields.classList.remove('hidden');
      if (takeawayFields) takeawayFields.classList.add('hidden');
      if (btnDineIn) {
        btnDineIn.classList.add('bg-orange-600', 'text-white');
        btnDineIn.classList.remove('bg-slate-100', 'text-slate-700');
      }
      if (btnTakeaway) {
        btnTakeaway.classList.remove('bg-orange-600', 'text-white');
        btnTakeaway.classList.add('bg-slate-100', 'text-slate-700');
      }
    } else {
      if (dineInFields) dineInFields.classList.add('hidden');
      if (takeawayFields) takeawayFields.classList.remove('hidden');
      if (btnTakeaway) {
        btnTakeaway.classList.add('bg-orange-600', 'text-white');
        btnTakeaway.classList.remove('bg-slate-100', 'text-slate-700');
      }
      if (btnDineIn) {
        btnDineIn.classList.remove('bg-orange-600', 'text-white');
        btnDineIn.classList.add('bg-slate-100', 'text-slate-700');
      }
    }
  },

  setPaymentMethod(method) {
    this.selectedPaymentMethod = method;
    const cardFields = document.getElementById('creditCardFields');
    const upiFields = document.getElementById('upiFields');
    const cashFields = document.getElementById('cashFields');

    if (cardFields) cardFields.style.display = method === 'Credit Card' ? 'block' : 'none';
    if (upiFields) upiFields.style.display = method === 'UPI' ? 'block' : 'none';
    if (cashFields) cashFields.style.display = method === 'Cash' ? 'block' : 'none';

    document.querySelectorAll('.payment-option-btn').forEach(btn => {
      if (btn.dataset.method === method) {
        btn.classList.add('border-orange-500', 'bg-orange-50/50', 'text-orange-700');
        btn.classList.remove('border-slate-200');
      } else {
        btn.classList.remove('border-orange-500', 'bg-orange-50/50', 'text-orange-700');
        btn.classList.add('border-slate-200');
      }
    });
  },

  renderOrderPlacement() {
    const container = document.getElementById('orderPlacementContainer');
    if (!container) return;

    if (Store.data.cart.length === 0) {
      container.innerHTML = `
        <div class="text-center py-16 px-4">
          <div class="w-20 h-20 mx-auto mb-4 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center text-3xl">
            <i class="fa-solid fa-utensils"></i>
          </div>
          <h3 class="text-xl font-bold text-slate-800 mb-2">No Items in Your Order</h3>
          <p class="text-slate-500 max-w-sm mx-auto mb-6 text-sm">Please select your favorite dishes from our menu before proceeding with checkout.</p>
          <a href="#menu" class="btn-primary">
            <i class="fa-solid fa-book-open"></i> Explore Food Menu
          </a>
        </div>
      `;
      return;
    }

    const { subtotal, discount, tax, total, itemCount } = Cart.getCalculations();
    const currentUser = Store.data.currentUser;

    container.innerHTML = `
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <!-- Order Placement Form -->
        <div class="lg:col-span-2 space-y-6">
          <!-- Step 1: Order Type Selector -->
          <div class="glass-card p-6">
            <h3 class="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
              <span class="w-6 h-6 rounded-full bg-orange-600 text-white flex items-center justify-center text-xs">1</span>
              Dining Preference
            </h3>

            <div class="grid grid-cols-2 gap-3 mb-4">
              <button type="button" id="btnOrderTypeDineIn" onclick="Order.setOrderType('Dine-in')"
                class="py-3 px-4 rounded-xl border border-slate-200 font-bold text-sm flex items-center justify-center gap-2 transition ${this.currentOrderType === 'Dine-in' ? 'bg-orange-600 text-white border-orange-600' : 'bg-slate-50 text-slate-700'}">
                <i class="fa-solid fa-chair"></i> Dine-in
              </button>
              <button type="button" id="btnOrderTypeTakeaway" onclick="Order.setOrderType('Takeaway')"
                class="py-3 px-4 rounded-xl border border-slate-200 font-bold text-sm flex items-center justify-center gap-2 transition ${this.currentOrderType === 'Takeaway' ? 'bg-orange-600 text-white border-orange-600' : 'bg-slate-50 text-slate-700'}">
                <i class="fa-solid fa-bag-shopping"></i> Takeaway / Pickup
              </button>
            </div>

            <!-- Dine-in Details -->
            <div id="dineInFields" class="${this.currentOrderType === 'Dine-in' ? '' : 'hidden'}">
              <label class="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1.5">Select Your Table Number</label>
              <select id="orderTableSelect" class="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-lg bg-white focus:border-orange-500 outline-none">
                ${Store.data.tables.map(t => `
                  <option value="${t.number}">Table ${t.number} - ${t.type} (${t.location}, ${t.capacity} seats)</option>
                `).join('')}
              </select>
            </div>

            <!-- Takeaway Details -->
            <div id="takeawayFields" class="${this.currentOrderType === 'Takeaway' ? '' : 'hidden'} space-y-3">
              <div>
                <label class="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1.5">Preferred Pickup Time</label>
                <select id="orderPickupTime" class="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-lg bg-white focus:border-orange-500 outline-none">
                  <option>Ready in 20-25 mins (Standard)</option>
                  <option>Ready in 40 mins</option>
                  <option>Ready in 1 hour</option>
                </select>
              </div>
            </div>
          </div>

          <!-- Step 2: Customer Contact Info -->
          <div class="glass-card p-6">
            <h3 class="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
              <span class="w-6 h-6 rounded-full bg-orange-600 text-white flex items-center justify-center text-xs">2</span>
              Customer Details
            </h3>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label class="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1">Full Name *</label>
                <input type="text" id="orderCustName" value="${currentUser ? currentUser.name : ''}" placeholder="e.g. Alexander Wright"
                  class="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-lg focus:border-orange-500 outline-none">
              </div>
              <div>
                <label class="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1">Phone Number *</label>
                <input type="tel" id="orderCustPhone" value="${currentUser ? currentUser.phone : ''}" placeholder="+1 (555) 0144"
                  class="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-lg focus:border-orange-500 outline-none">
              </div>
              <div class="sm:col-span-2">
                <label class="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1">Special Chef Instructions</label>
                <textarea id="orderSpecialNotes" rows="2" placeholder="e.g. Allergies, less spicy, dressing on the side..."
                  class="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-lg focus:border-orange-500 outline-none"></textarea>
              </div>
            </div>
          </div>

          <!-- Step 3: Payment Method -->
          <div class="glass-card p-6">
            <h3 class="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
              <span class="w-6 h-6 rounded-full bg-orange-600 text-white flex items-center justify-center text-xs">3</span>
              Select Payment Option
            </h3>

            <div class="grid grid-cols-3 gap-3 mb-5">
              <button type="button" data-method="Credit Card" onclick="Order.setPaymentMethod('Credit Card')"
                class="payment-option-btn p-3 rounded-xl border border-orange-500 bg-orange-50/50 text-orange-700 text-xs font-bold flex flex-col items-center gap-2 transition">
                <i class="fa-regular fa-credit-card text-lg"></i>
                <span>Credit / Debit Card</span>
              </button>
              <button type="button" data-method="UPI" onclick="Order.setPaymentMethod('UPI')"
                class="payment-option-btn p-3 rounded-xl border border-slate-200 text-slate-700 text-xs font-bold flex flex-col items-center gap-2 transition hover:bg-slate-50">
                <i class="fa-solid fa-qrcode text-lg"></i>
                <span>UPI / QR Code</span>
              </button>
              <button type="button" data-method="Cash" onclick="Order.setPaymentMethod('Cash')"
                class="payment-option-btn p-3 rounded-xl border border-slate-200 text-slate-700 text-xs font-bold flex flex-col items-center gap-2 transition hover:bg-slate-50">
                <i class="fa-solid fa-money-bill-wave text-lg"></i>
                <span>Cash at Counter</span>
              </button>
            </div>

            <!-- Card Form Fields -->
            <div id="creditCardFields" class="space-y-3 bg-slate-50 p-4 rounded-xl border border-slate-200">
              <div>
                <label class="block text-[11px] font-bold text-slate-600 uppercase mb-1">Card Number</label>
                <div class="relative">
                  <input type="text" id="cardNumInput" placeholder="4532 &bull;&bull;&bull;&bull; &bull;&bull;&bull;&bull; 8921" maxlength="19"
                    value="4532 8921 7734 6012"
                    class="w-full px-3.5 py-2 text-sm font-mono border border-slate-200 rounded-lg bg-white outline-none">
                  <i class="fa-brands fa-cc-visa absolute right-3 top-3 text-slate-400 text-lg"></i>
                </div>
              </div>
              <div class="grid grid-cols-2 gap-3">
                <div>
                  <label class="block text-[11px] font-bold text-slate-600 uppercase mb-1">Expiry (MM/YY)</label>
                  <input type="text" id="cardExpiryInput" placeholder="12/28" value="08/28" maxlength="5"
                    class="w-full px-3.5 py-2 text-sm font-mono border border-slate-200 rounded-lg bg-white outline-none">
                </div>
                <div>
                  <label class="block text-[11px] font-bold text-slate-600 uppercase mb-1">CVV / CVC</label>
                  <input type="password" id="cardCvvInput" placeholder="&bull;&bull;&bull;" value="382" maxlength="4"
                    class="w-full px-3.5 py-2 text-sm font-mono border border-slate-200 rounded-lg bg-white outline-none">
                </div>
              </div>
            </div>

            <!-- UPI Form Fields -->
            <div id="upiFields" class="hidden text-center py-4 bg-slate-50 rounded-xl border border-slate-200">
              <i class="fa-solid fa-qrcode text-5xl text-slate-700 mb-2"></i>
              <p class="text-xs font-semibold text-slate-700">Scan & Pay via any UPI App</p>
              <p class="text-[11px] text-slate-500 font-mono mt-1">UPI ID: savoria.pay@okaxis</p>
            </div>

            <!-- Cash Form Notice -->
            <div id="cashFields" class="hidden p-3 bg-amber-50 rounded-xl border border-amber-200 text-xs text-amber-800">
              <i class="fa-solid fa-circle-info mr-1"></i> You can settle the payment with your waiter at the table or at the cashier counter upon order pickup.
            </div>
          </div>
        </div>

        <!-- Order Summary Card -->
        <div class="lg:col-span-1">
          <div class="glass-card p-6 sticky top-24">
            <h3 class="text-lg font-bold text-slate-900 pb-3 border-b border-slate-200 mb-4">Order Items (${itemCount})</h3>

            <div class="max-h-60 overflow-y-auto space-y-3 mb-4 pr-1 divide-y divide-slate-100">
              ${Store.data.cart.map(item => `
                <div class="pt-2 flex justify-between items-center text-xs">
                  <div>
                    <p class="font-bold text-slate-800">${item.quantity}x ${item.name}</p>
                    <p class="text-slate-400 text-[10px]">$${item.price.toFixed(2)} each</p>
                  </div>
                  <span class="font-bold text-slate-900">$${(item.price * item.quantity).toFixed(2)}</span>
                </div>
              `).join('')}
            </div>

            <div class="space-y-2 text-xs text-slate-600 pb-4 border-b border-slate-200 mb-4">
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
                <span>Taxes (5% GST/VAT)</span>
                <span class="font-semibold text-slate-800">$${tax.toFixed(2)}</span>
              </div>
            </div>

            <div class="flex justify-between items-center mb-6">
              <span class="text-base font-bold text-slate-900">Total Payable</span>
              <span class="text-2xl font-black text-orange-600">$${total.toFixed(2)}</span>
            </div>

            <button onclick="Order.confirmAndPlaceOrder()" class="btn-primary w-full py-3.5 text-center font-bold text-sm shadow-lg flex items-center justify-center gap-2">
              <i class="fa-solid fa-circle-check"></i>
              <span>Confirm & Place Order</span>
            </button>
            <p class="text-[11px] text-slate-400 text-center mt-3">An official tax invoice will be generated automatically.</p>
          </div>
        </div>
      </div>
    `;
  },

  async confirmAndPlaceOrder() {
    const custName = document.getElementById('orderCustName')?.value.trim();
    const custPhone = document.getElementById('orderCustPhone')?.value.trim();
    const specialNotes = document.getElementById('orderSpecialNotes')?.value.trim();
    const tableSelect = document.getElementById('orderTableSelect')?.value;

    if (!custName || !custPhone) {
      App.toast('Please provide your name and phone number', 'error');
      return;
    }

    if (Store.data.cart.length === 0) {
      App.toast('Your cart is empty', 'error');
      return;
    }

    const { subtotal, discount, tax, total } = Cart.getCalculations();
    const currentUser = Store.data.currentUser;

    const orderPayload = {
      customerId: currentUser ? currentUser.id : 'guest',
      customerName: custName,
      customerPhone: custPhone,
      orderType: this.currentOrderType,
      tableNumber: this.currentOrderType === 'Dine-in' ? tableSelect : null,
      items: [...Store.data.cart],
      subtotal,
      discount,
      tax,
      total,
      paymentMethod: this.selectedPaymentMethod,
      notes: specialNotes || '',
      discountCode: Store.data.activeCoupon
    };

    App.toast('Processing your order...', 'info');

    if (Store.isOnlineApi) {
      try {
        const res = await fetch('/api/orders', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(orderPayload)
        });
        const result = await res.json();
        if (result.success) {
          Cart.clear();
          this.handleOrderPlaced(result.data);
          return;
        }
      } catch (err) {
        console.warn('API order failed, falling back to local DB', err);
      }
    }

    // Local Fallback
    const newOrder = {
      id: `ORD-${Math.floor(1000 + Math.random() * 9000)}`,
      ...orderPayload,
      paymentStatus: this.selectedPaymentMethod === 'Cash' ? 'Pending' : 'Paid',
      orderStatus: 'Pending',
      createdAt: new Date().toISOString()
    };

    Store.data.orders.unshift(newOrder);
    Store.persistLocalDb();
    Cart.clear();

    this.handleOrderPlaced(newOrder);
  },

  handleOrderPlaced(order) {
    App.toast(`Order ${order.id} placed successfully!`, 'success');
    this.activeTrackingOrderId = order.id;

    // Show Invoice / Confirmation View
    Billing.showInvoice(order);
  },

  trackOrder(orderId) {
    const order = Store.data.orders.find(o => o.id === orderId);
    if (!order) {
      App.toast('Order not found', 'error');
      return;
    }

    this.activeTrackingOrderId = orderId;
    const modal = document.getElementById('orderTrackingModal');
    const content = document.getElementById('orderTrackingModalContent');
    if (!modal || !content) return;

    const statuses = ['Pending', 'Preparing', 'Ready', 'Completed'];
    const currentIndex = statuses.indexOf(order.orderStatus);

    content.innerHTML = `
      <div class="p-6">
        <div class="flex items-center justify-between pb-4 border-b border-slate-100">
          <div>
            <span class="text-xs font-bold text-orange-600 font-mono">${order.id}</span>
            <h3 class="text-xl font-bold text-slate-900">Live Order Tracking</h3>
          </div>
          <button onclick="document.getElementById('orderTrackingModal').classList.add('hidden')" class="w-8 h-8 rounded-full bg-slate-100 text-slate-500 hover:bg-slate-200 flex items-center justify-center">
            <i class="fa-solid fa-xmark"></i>
          </button>
        </div>

        <!-- Status Timeline -->
        <div class="py-8">
          <div class="flex justify-between relative">
            <div class="order-timeline-line"></div>
            
            <div class="order-step ${currentIndex >= 0 ? (currentIndex === 0 ? 'active' : 'completed') : ''}">
              <div class="order-step-icon">
                <i class="fa-solid fa-receipt"></i>
              </div>
              <span class="text-xs font-bold mt-2 text-slate-800">Pending</span>
              <span class="text-[10px] text-slate-400">Order Received</span>
            </div>

            <div class="order-step ${currentIndex >= 1 ? (currentIndex === 1 ? 'active' : 'completed') : ''}">
              <div class="order-step-icon">
                <i class="fa-solid fa-fire-burner"></i>
              </div>
              <span class="text-xs font-bold mt-2 text-slate-800">Preparing</span>
              <span class="text-[10px] text-slate-400">Chef at Work</span>
            </div>

            <div class="order-step ${currentIndex >= 2 ? (currentIndex === 2 ? 'active' : 'completed') : ''}">
              <div class="order-step-icon">
                <i class="fa-solid fa-bell-concierge"></i>
              </div>
              <span class="text-xs font-bold mt-2 text-slate-800">Ready</span>
              <span class="text-[10px] text-slate-400">${order.orderType === 'Dine-in' ? 'Table Service' : 'Pickup Counter'}</span>
            </div>

            <div class="order-step ${currentIndex >= 3 ? 'completed' : ''}">
              <div class="order-step-icon">
                <i class="fa-solid fa-circle-check"></i>
              </div>
              <span class="text-xs font-bold mt-2 text-slate-800">Completed</span>
              <span class="text-[10px] text-slate-400">Served & Enjoyed</span>
            </div>
          </div>
        </div>

        <!-- Details -->
        <div class="bg-slate-50 rounded-xl p-4 space-y-2 text-xs border border-slate-100">
          <div class="flex justify-between">
            <span class="text-slate-500">Order Type:</span>
            <span class="font-bold text-slate-800">${order.orderType} ${order.tableNumber ? `(${order.tableNumber})` : ''}</span>
          </div>
          <div class="flex justify-between">
            <span class="text-slate-500">Payment:</span>
            <span class="font-semibold text-emerald-700">${order.paymentStatus} via ${order.paymentMethod}</span>
          </div>
          <div class="flex justify-between">
            <span class="text-slate-500">Items:</span>
            <span class="font-semibold text-slate-800">${order.items.map(i => `${i.quantity}x ${i.name}`).join(', ')}</span>
          </div>
        </div>

        <div class="mt-6 flex justify-end gap-3">
          <button onclick="Billing.showInvoice(${JSON.stringify(order).replace(/"/g, '&quot;')}); document.getElementById('orderTrackingModal').classList.add('hidden')" class="btn-primary text-xs py-2 px-4">
            <i class="fa-solid fa-receipt"></i> View Official Bill
          </button>
        </div>
      </div>
    `;

    modal.classList.remove('hidden');
  },

  renderCustomerOrders() {
    const container = document.getElementById('customerOrdersContainer');
    if (!container) return;

    const user = Store.data.currentUser;
    let orders = Store.data.orders;
    if (user && user.role !== 'admin') {
      orders = orders.filter(o => o.customerId === user.id || o.customerEmail === user.email);
    }

    if (orders.length === 0) {
      container.innerHTML = `
        <div class="text-center py-12">
          <div class="w-16 h-16 mx-auto mb-3 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center text-2xl">
            <i class="fa-solid fa-receipt"></i>
          </div>
          <p class="font-bold text-slate-700">No previous orders found</p>
          <p class="text-xs text-slate-400 mt-1">Your delicious dining history will appear here once you place an order.</p>
        </div>
      `;
      return;
    }

    container.innerHTML = orders.map(order => `
      <div class="glass-card p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div class="flex items-center gap-2 mb-1">
            <span class="font-black font-mono text-slate-900">${order.id}</span>
            <span class="badge-status badge-${order.orderStatus.toLowerCase()}">${order.orderStatus}</span>
            <span class="text-xs text-slate-400">&bull; ${new Date(order.createdAt).toLocaleDateString()}</span>
          </div>
          <p class="text-xs text-slate-600 mb-1">
            ${order.items.map(i => `${i.quantity}x ${i.name}`).join(', ')}
          </p>
          <p class="text-xs text-slate-400">
            ${order.orderType} ${order.tableNumber ? `&bull; Table ${order.tableNumber}` : ''} &bull; Total: <strong class="text-slate-800">$${order.total.toFixed(2)}</strong>
          </p>
        </div>

        <div class="flex items-center gap-2 flex-shrink-0">
          <button onclick="Order.trackOrder('${order.id}')" class="btn-secondary text-xs py-2 px-3">
            <i class="fa-solid fa-location-crosshairs"></i> Track
          </button>
          <button onclick="Billing.showInvoice(${JSON.stringify(order).replace(/"/g, '&quot;')})" class="btn-secondary text-xs py-2 px-3">
            <i class="fa-solid fa-receipt"></i> Bill
          </button>
          <button onclick="Order.reorder('${order.id}')" class="btn-primary text-xs py-2 px-3">
            <i class="fa-solid fa-rotate-right"></i> Re-order
          </button>
        </div>
      </div>
    `).join('');
  },

  reorder(orderId) {
    const order = Store.data.orders.find(o => o.id === orderId);
    if (!order || !order.items) return;

    order.items.forEach(item => {
      Cart.addItem(item, item.quantity);
    });

    App.toast('All items added back to cart!', 'success');
    App.navigate('cart');
  }
};
