/**
 * SAVORIA RESTAURANT MANAGEMENT SYSTEM - ADMIN DASHBOARD MODULE
 */

const Admin = {
  currentTab: 'overview',
  salesChart: null,
  categoryChart: null,

  init() {
    this.renderKPIs();
    this.renderOrdersTable();
    this.renderMenuTable();
    this.renderReservationsTable();
    this.renderCustomersTable();
    this.renderCharts();
  },

  switchTab(tabId) {
    this.currentTab = tabId;

    document.querySelectorAll('.admin-tab-btn').forEach(btn => {
      if (btn.dataset.tab === tabId) {
        btn.classList.add('bg-orange-600', 'text-white');
        btn.classList.remove('bg-white', 'text-slate-700');
      } else {
        btn.classList.remove('bg-orange-600', 'text-white');
        btn.classList.add('bg-white', 'text-slate-700');
      }
    });

    document.querySelectorAll('.admin-tab-pane').forEach(pane => {
      pane.style.display = pane.id === `adminTab-${tabId}` ? 'block' : 'none';
    });

    if (tabId === 'overview') {
      this.renderCharts();
    }
  },

  renderKPIs() {
    const totalOrders = Store.data.orders.length;
    const totalRevenue = Store.data.orders.reduce((sum, o) => o.paymentStatus === 'Paid' ? sum + o.total : sum, 0);
    const activeOrders = Store.data.orders.filter(o => ['Pending', 'Preparing', 'Ready'].includes(o.orderStatus)).length;
    const activeReservations = Store.data.reservations.filter(r => r.status === 'Confirmed').length;
    const totalCustomers = Store.data.users.filter(u => u.role === 'customer').length || 24;

    const elRevenue = document.getElementById('kpiRevenue');
    const elOrders = document.getElementById('kpiOrders');
    const elCustomers = document.getElementById('kpiCustomers');
    const elReservations = document.getElementById('kpiReservations');

    if (elRevenue) elRevenue.textContent = `$${totalRevenue.toFixed(2)}`;
    if (elOrders) elOrders.textContent = totalOrders;
    if (elCustomers) elCustomers.textContent = totalCustomers;
    if (elReservations) elReservations.textContent = activeReservations;
  },

  renderCharts() {
    // 1. Revenue Trends Chart
    const ctxSales = document.getElementById('adminSalesChart');
    if (ctxSales && typeof Chart !== 'undefined') {
      if (this.salesChart) this.salesChart.destroy();

      this.salesChart = new Chart(ctxSales, {
        type: 'line',
        data: {
          labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
          datasets: [{
            label: 'Daily Revenue ($)',
            data: [420, 680, 590, 850, 1240, 1680, 1420],
            borderColor: '#ea580c',
            backgroundColor: 'rgba(234, 88, 12, 0.1)',
            fill: true,
            tension: 0.35,
            borderWidth: 3
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { display: false } },
          scales: {
            y: { grid: { color: '#f1f5f9' } },
            x: { grid: { display: false } }
          }
        }
      });
    }

    // 2. Category Share Doughnut
    const ctxCat = document.getElementById('adminCategoryChart');
    if (ctxCat && typeof Chart !== 'undefined') {
      if (this.categoryChart) this.categoryChart.destroy();

      const counts = { 'Starters': 0, 'Main Course': 0, 'Fast Food': 0, 'Desserts': 0, 'Beverages': 0 };
      Store.data.menu.forEach(item => {
        if (counts[item.category] !== undefined) counts[item.category]++;
      });

      this.categoryChart = new Chart(ctxCat, {
        type: 'doughnut',
        data: {
          labels: Object.keys(counts),
          datasets: [{
            data: Object.values(counts),
            backgroundColor: ['#f97316', '#dc2626', '#eab308', '#ec4899', '#06b6d4'],
            borderWidth: 2
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { position: 'bottom', labels: { boxWidth: 12 } } }
        }
      });
    }
  },

  // --- ORDERS MANAGEMENT ---
  renderOrdersTable(filterStatus = 'All') {
    const tbody = document.getElementById('adminOrdersTableBody');
    if (!tbody) return;

    let orders = [...Store.data.orders];
    if (filterStatus !== 'All') {
      orders = orders.filter(o => o.orderStatus === filterStatus);
    }

    tbody.innerHTML = orders.map(order => `
      <tr class="hover:bg-slate-50 transition">
        <td class="p-3 font-mono font-bold text-slate-800 text-xs">${order.id}</td>
        <td class="p-3">
          <p class="font-bold text-slate-900 text-xs">${order.customerName}</p>
          <p class="text-[11px] text-slate-400">${order.customerPhone}</p>
        </td>
        <td class="p-3 text-xs text-slate-600">
          <span class="font-semibold text-slate-800">${order.orderType}</span>
          ${order.tableNumber ? `<span class="text-orange-600 font-bold block text-[11px]">${order.tableNumber}</span>` : ''}
        </td>
        <td class="p-3 text-xs text-slate-600 max-w-xs truncate">
          ${order.items.map(i => `${i.quantity}x ${i.name}`).join(', ')}
        </td>
        <td class="p-3 font-bold text-slate-900 text-xs">$${order.total.toFixed(2)}</td>
        <td class="p-3">
          <select onchange="Admin.updateOrderStatus('${order.id}', this.value)" 
            class="text-xs font-bold py-1 px-2.5 rounded-full border border-slate-200 outline-none cursor-pointer bg-white">
            <option value="Pending" ${order.orderStatus === 'Pending' ? 'selected' : ''}>Pending</option>
            <option value="Preparing" ${order.orderStatus === 'Preparing' ? 'selected' : ''}>Preparing</option>
            <option value="Ready" ${order.orderStatus === 'Ready' ? 'selected' : ''}>Ready</option>
            <option value="Completed" ${order.orderStatus === 'Completed' ? 'selected' : ''}>Completed</option>
            <option value="Cancelled" ${order.orderStatus === 'Cancelled' ? 'selected' : ''}>Cancelled</option>
          </select>
        </td>
        <td class="p-3 text-right">
          <button onclick="Billing.showInvoice(${JSON.stringify(order).replace(/"/g, '&quot;')})" class="text-xs text-orange-600 hover:text-orange-700 font-bold">
            <i class="fa-solid fa-file-invoice"></i> Bill
          </button>
        </td>
      </tr>
    `).join('');
  },

  async updateOrderStatus(orderId, newStatus) {
    const order = Store.data.orders.find(o => o.id === orderId);
    if (!order) return;

    order.orderStatus = newStatus;
    if (newStatus === 'Completed' && order.paymentMethod === 'Cash') {
      order.paymentStatus = 'Paid';
    }

    if (Store.isOnlineApi) {
      try {
        await fetch(`/api/orders/${orderId}/status`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ status: newStatus })
        });
      } catch (err) {
        console.warn('API error updating order status', err);
      }
    }

    Store.persistLocalDb();
    this.renderKPIs();
    this.renderOrdersTable();
    App.toast(`Order ${orderId} updated to ${newStatus}`, 'success');
  },

  // --- MENU CRUD MANAGEMENT ---
  renderMenuTable() {
    const tbody = document.getElementById('adminMenuTableBody');
    if (!tbody) return;

    tbody.innerHTML = Store.data.menu.map(item => `
      <tr class="hover:bg-slate-50 transition">
        <td class="p-3">
          <img src="${item.image}" alt="${item.name}" class="w-12 h-12 rounded-lg object-cover" onerror="this.src='https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=200&q=80'">
        </td>
        <td class="p-3">
          <div class="flex items-center gap-1.5">
            <span class="${item.isVeg ? 'badge-veg' : 'badge-nonveg'}"></span>
            <p class="font-bold text-slate-900 text-xs">${item.name}</p>
          </div>
          <p class="text-[11px] text-slate-400 line-clamp-1">${item.description}</p>
        </td>
        <td class="p-3 text-xs font-semibold text-slate-600">${item.category}</td>
        <td class="p-3 font-bold text-slate-900 text-xs">$${item.price.toFixed(2)}</td>
        <td class="p-3 text-xs">
          <span class="px-2 py-0.5 rounded text-[10px] font-bold ${item.isChefSpecial ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-600'}">
            ${item.isChefSpecial ? 'Chef Special' : 'Standard'}
          </span>
        </td>
        <td class="p-3 text-right space-x-2">
          <button onclick="Admin.openEditFoodModal('${item.id}')" class="text-xs text-blue-600 hover:underline font-bold">
            <i class="fa-solid fa-pen-to-square"></i> Edit
          </button>
          <button onclick="Admin.deleteFoodItem('${item.id}')" class="text-xs text-red-600 hover:underline font-bold">
            <i class="fa-solid fa-trash-can"></i> Delete
          </button>
        </td>
      </tr>
    `).join('');
  },

  openAddFoodModal() {
    const modal = document.getElementById('foodFormModal');
    const title = document.getElementById('foodFormModalTitle');
    const form = document.getElementById('foodItemForm');
    if (!modal || !form) return;

    title.textContent = 'Add New Culinary Dish';
    form.reset();
    document.getElementById('foodFormItemId').value = '';

    modal.classList.remove('hidden');
  },

  openEditFoodModal(itemId) {
    const item = Store.data.menu.find(i => i.id === itemId);
    if (!item) return;

    const modal = document.getElementById('foodFormModal');
    const title = document.getElementById('foodFormModalTitle');
    if (!modal) return;

    title.textContent = `Edit Food Item: ${item.name}`;
    document.getElementById('foodFormItemId').value = item.id;
    document.getElementById('foodFormName').value = item.name;
    document.getElementById('foodFormCategory').value = item.category;
    document.getElementById('foodFormPrice').value = item.price;
    document.getElementById('foodFormImage').value = item.image;
    document.getElementById('foodFormDesc').value = item.description;
    document.getElementById('foodFormVeg').checked = item.isVeg;
    document.getElementById('foodFormSpicy').checked = item.isSpicy;
    document.getElementById('foodFormSpecial').checked = item.isChefSpecial;

    modal.classList.remove('hidden');
  },

  async saveFoodItem(e) {
    if (e) e.preventDefault();

    const id = document.getElementById('foodFormItemId').value;
    const name = document.getElementById('foodFormName').value.trim();
    const category = document.getElementById('foodFormCategory').value;
    const price = parseFloat(document.getElementById('foodFormPrice').value);
    const image = document.getElementById('foodFormImage').value.trim() || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80';
    const description = document.getElementById('foodFormDesc').value.trim();
    const isVeg = document.getElementById('foodFormVeg').checked;
    const isSpicy = document.getElementById('foodFormSpicy').checked;
    const isChefSpecial = document.getElementById('foodFormSpecial').checked;

    if (!name || !price) {
      App.toast('Name and Price are required', 'error');
      return;
    }

    const payload = {
      name,
      category,
      price,
      image,
      description,
      isVeg,
      isSpicy,
      isChefSpecial,
      prepTime: '15 min',
      calories: 450
    };

    if (id) {
      // Update existing item
      const index = Store.data.menu.findIndex(i => i.id === id);
      if (index !== -1) {
        Store.data.menu[index] = { ...Store.data.menu[index], ...payload };
      }
      if (Store.isOnlineApi) {
        try {
          await fetch(`/api/menu/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
          });
        } catch (err) {
          console.warn('API update error', err);
        }
      }
      App.toast('Food item updated successfully!', 'success');
    } else {
      // Add new item
      const newItem = {
        id: `item-${Date.now().toString().slice(-4)}`,
        rating: 5.0,
        reviewsCount: 1,
        ...payload
      };
      Store.data.menu.unshift(newItem);
      if (Store.isOnlineApi) {
        try {
          await fetch('/api/menu', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(newItem)
          });
        } catch (err) {
          console.warn('API add error', err);
        }
      }
      App.toast('New food item added to menu!', 'success');
    }

    Store.persistLocalDb();
    this.renderMenuTable();
    Menu.renderMenu();
    document.getElementById('foodFormModal').classList.add('hidden');
  },

  async deleteFoodItem(itemId) {
    if (!confirm('Are you sure you want to remove this dish from the menu?')) return;

    Store.data.menu = Store.data.menu.filter(i => i.id !== itemId);
    if (Store.isOnlineApi) {
      try {
        await fetch(`/api/menu/${itemId}`, { method: 'DELETE' });
      } catch (err) {
        console.warn('API delete error', err);
      }
    }

    Store.persistLocalDb();
    this.renderMenuTable();
    Menu.renderMenu();
    App.toast('Dish removed from menu', 'info');
  },

  // --- RESERVATIONS MANAGEMENT ---
  renderReservationsTable() {
    const tbody = document.getElementById('adminReservationsTableBody');
    if (!tbody) return;

    tbody.innerHTML = Store.data.reservations.map(resv => `
      <tr class="hover:bg-slate-50 transition">
        <td class="p-3 font-mono font-bold text-slate-800 text-xs">${resv.id}</td>
        <td class="p-3">
          <p class="font-bold text-slate-900 text-xs">${resv.customerName}</p>
          <p class="text-[11px] text-slate-400">${resv.customerPhone}</p>
        </td>
        <td class="p-3 text-xs font-bold text-orange-600">${resv.tableNumber}</td>
        <td class="p-3 text-xs text-slate-700 font-medium">${resv.date} &bull; ${resv.time}</td>
        <td class="p-3 text-xs text-slate-600">${resv.guests} Guests (${resv.occasion})</td>
        <td class="p-3">
          <span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
            resv.status === 'Confirmed' ? 'bg-emerald-100 text-emerald-800' :
            resv.status === 'Seated' ? 'bg-blue-100 text-blue-800' : 'bg-slate-100 text-slate-600'
          }">
            ${resv.status}
          </span>
        </td>
        <td class="p-3 text-right space-x-1">
          <button onclick="Admin.updateReservationStatus('${resv.id}', 'Seated')" class="px-2 py-1 rounded bg-blue-50 text-blue-600 hover:bg-blue-100 text-[11px] font-bold">
            Seat
          </button>
          <button onclick="Admin.updateReservationStatus('${resv.id}', 'Completed')" class="px-2 py-1 rounded bg-emerald-50 text-emerald-600 hover:bg-emerald-100 text-[11px] font-bold">
            Complete
          </button>
          <button onclick="Admin.updateReservationStatus('${resv.id}', 'Cancelled')" class="px-2 py-1 rounded bg-rose-50 text-rose-600 hover:bg-rose-100 text-[11px] font-bold">
            Cancel
          </button>
        </td>
      </tr>
    `).join('');
  },

  async updateReservationStatus(resvId, newStatus) {
    const resv = Store.data.reservations.find(r => r.id === resvId);
    if (!resv) return;

    resv.status = newStatus;
    const table = Store.data.tables.find(t => t.id === resv.tableId);
    if (table) {
      if (newStatus === 'Seated') table.status = 'Occupied';
      if (newStatus === 'Completed' || newStatus === 'Cancelled') table.status = 'Available';
    }

    if (Store.isOnlineApi) {
      try {
        await fetch(`/api/reservations/${resvId}/status`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ status: newStatus })
        });
      } catch (err) {
        console.warn('API reservation status error', err);
      }
    }

    Store.persistLocalDb();
    this.renderKPIs();
    this.renderReservationsTable();
    Reservation.renderTablesGrid();
    App.toast(`Reservation ${resvId} marked as ${newStatus}`, 'success');
  },

  // --- CUSTOMERS MANAGEMENT ---
  renderCustomersTable() {
    const tbody = document.getElementById('adminCustomersTableBody');
    if (!tbody) return;

    const customers = Store.data.users.filter(u => u.role === 'customer').map(c => {
      const userOrders = Store.data.orders.filter(o => o.customerId === c.id || o.customerName === c.name);
      const spent = userOrders.reduce((sum, o) => o.paymentStatus === 'Paid' ? sum + o.total : sum, 0);
      return {
        ...c,
        orderCount: userOrders.length,
        totalSpent: spent
      };
    });

    tbody.innerHTML = customers.map(cust => `
      <tr class="hover:bg-slate-50 transition">
        <td class="p-3 font-mono font-bold text-slate-800 text-xs">${cust.id}</td>
        <td class="p-3 font-bold text-slate-900 text-xs">${cust.name}</td>
        <td class="p-3 text-xs text-slate-600">${cust.email}</td>
        <td class="p-3 text-xs text-slate-600">${cust.phone || 'N/A'}</td>
        <td class="p-3 text-xs font-semibold text-slate-800">${cust.orderCount} orders</td>
        <td class="p-3 font-bold text-emerald-600 text-xs">$${cust.totalSpent.toFixed(2)}</td>
      </tr>
    `).join('');
  },

  exportSalesReport() {
    App.toast('Generating Sales & Revenue Report...', 'info');
    setTimeout(() => {
      window.print();
    }, 400);
  }
};
