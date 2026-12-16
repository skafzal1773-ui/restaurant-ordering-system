/**
 * SAVORIA RESTAURANT MANAGEMENT SYSTEM - TABLE RESERVATION MODULE
 */

const Reservation = {
  selectedTableId: null,

  init() {
    this.renderTablesGrid();
    this.setDefaultDateTime();
  },

  setDefaultDateTime() {
    const dateInput = document.getElementById('resvDateInput');
    if (dateInput) {
      const today = new Date().toISOString().split('T')[0];
      dateInput.value = today;
      dateInput.min = today;
    }
  },

  selectTable(tableId) {
    const table = Store.data.tables.find(t => t.id === tableId);
    if (!table) return;

    if (table.status === 'Occupied') {
      App.toast(`Table ${table.number} is currently occupied by dining guests.`, 'warning');
      return;
    }

    if (table.status === 'Reserved') {
      App.toast(`Table ${table.number} is already reserved for this slot. Please select another table.`, 'warning');
      return;
    }

    this.selectedTableId = tableId;
    this.renderTablesGrid();

    // Auto update form inputs if available
    const tableDisplay = document.getElementById('selectedTableDisplay');
    if (tableDisplay) {
      tableDisplay.innerHTML = `
        <div class="p-3 bg-orange-50 border border-orange-200 rounded-xl flex items-center justify-between">
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 rounded-lg bg-orange-500 text-white flex items-center justify-center font-bold">
              ${table.number}
            </div>
            <div>
              <p class="font-bold text-slate-800 text-sm">${table.type}</p>
              <p class="text-xs text-slate-500">${table.location} &bull; Capacity: ${table.capacity} Guests</p>
            </div>
          </div>
          <span class="text-xs bg-green-100 text-green-700 font-bold px-2.5 py-1 rounded-full">Selected</span>
        </div>
      `;
    }

    const guestsInput = document.getElementById('resvGuestsInput');
    if (guestsInput && (!guestsInput.value || parseInt(guestsInput.value) > table.capacity)) {
      guestsInput.value = table.capacity;
    }

    App.toast(`Table ${table.number} selected (${table.type})`, 'success');
  },

  renderTablesGrid() {
    const container = document.getElementById('tablesGridContainer');
    if (!container) return;

    container.innerHTML = Store.data.tables.map(table => {
      const isSelected = this.selectedTableId === table.id;
      let statusClass = 'available';
      let statusBadge = '<span class="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full"><i class="fa-solid fa-circle text-[6px]"></i> Available</span>';

      if (table.status === 'Reserved') {
        statusClass = 'reserved';
        statusBadge = '<span class="text-[10px] font-bold text-amber-700 bg-amber-100 px-2 py-0.5 rounded-full"><i class="fa-solid fa-clock text-[8px]"></i> Reserved</span>';
      } else if (table.status === 'Occupied') {
        statusClass = 'occupied';
        statusBadge = '<span class="text-[10px] font-bold text-rose-700 bg-rose-100 px-2 py-0.5 rounded-full"><i class="fa-solid fa-user-group text-[8px]"></i> Dining</span>';
      }

      return `
        <div onclick="Reservation.selectTable(${table.id})" 
          class="table-node ${statusClass} ${isSelected ? 'selected' : ''}">
          <div class="flex items-start justify-between">
            <div>
              <span class="font-black text-lg text-slate-900">${table.number}</span>
              <p class="text-xs font-semibold text-slate-600">${table.type}</p>
            </div>
            ${statusBadge}
          </div>

          <div class="mt-3 flex items-center justify-between text-xs text-slate-500 pt-2 border-t border-slate-100">
            <span class="flex items-center gap-1">
              <i class="fa-solid fa-users text-slate-400"></i> ${table.capacity} Seats
            </span>
            <span class="truncate max-w-[100px] text-[11px] text-slate-400">
              ${table.location}
            </span>
          </div>
        </div>
      `;
    }).join('');
  },

  async bookReservation(formData) {
    const { name, email, phone, date, time, guests, occasion, notes } = formData;

    if (!name || !phone || !date || !time) {
      App.toast('Please provide your name, phone, date and time', 'error');
      return false;
    }

    const selectedTable = Store.data.tables.find(t => t.id === this.selectedTableId) || Store.data.tables.find(t => t.status === 'Available') || Store.data.tables[0];

    const customer = Store.data.currentUser;

    const payload = {
      customerId: customer ? customer.id : 'guest',
      customerName: name,
      customerEmail: email || (customer ? customer.email : ''),
      customerPhone: phone,
      tableId: selectedTable.id,
      tableNumber: selectedTable.number,
      date,
      time,
      guests: guests ? parseInt(guests, 10) : 2,
      occasion: occasion || 'Casual Dining',
      specialRequests: notes || ''
    };

    if (Store.isOnlineApi) {
      try {
        const res = await fetch('/api/reservations', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        const result = await res.json();
        if (result.success) {
          this.handleReservationSuccess(result.data);
          return true;
        }
      } catch (err) {
        console.warn('API reservation error, using local fallback', err);
      }
    }

    // Local Fallback
    const newReservation = {
      id: `RES-${Math.floor(100 + Math.random() * 900)}`,
      ...payload,
      status: 'Confirmed',
      createdAt: new Date().toISOString()
    };

    selectedTable.status = 'Reserved';
    Store.data.reservations.unshift(newReservation);
    Store.persistLocalDb();

    this.handleReservationSuccess(newReservation);
    return true;
  },

  handleReservationSuccess(reservation) {
    this.selectedTableId = null;
    this.renderTablesGrid();

    const successContainer = document.getElementById('reservationSuccessModal');
    const content = document.getElementById('reservationSuccessContent');
    if (!successContainer || !content) {
      App.toast(`Reservation ${reservation.id} confirmed!`, 'success');
      App.navigate('customer-dashboard');
      return;
    }

    content.innerHTML = `
      <div class="text-center p-6">
        <div class="w-16 h-16 mx-auto mb-4 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center text-2xl">
          <i class="fa-solid fa-check"></i>
        </div>
        <span class="text-xs font-bold uppercase tracking-widest text-emerald-600">Booking Confirmed</span>
        <h2 class="text-2xl font-bold text-slate-900 mt-1 mb-2">We Look Forward to Welcoming You!</h2>
        <p class="text-slate-500 text-sm max-w-sm mx-auto mb-6">Your table has been reserved. A confirmation SMS and email have been prepared for you.</p>

        <div class="bg-slate-50 border border-slate-200 rounded-xl p-4 text-left max-w-md mx-auto space-y-2 text-sm mb-6">
          <div class="flex justify-between pb-2 border-b border-slate-200">
            <span class="text-slate-500">Reservation Ref:</span>
            <span class="font-bold text-slate-900 font-mono">${reservation.id}</span>
          </div>
          <div class="flex justify-between">
            <span class="text-slate-500">Guest Name:</span>
            <span class="font-semibold text-slate-800">${reservation.customerName}</span>
          </div>
          <div class="flex justify-between">
            <span class="text-slate-500">Reserved Table:</span>
            <span class="font-semibold text-orange-600">${reservation.tableNumber}</span>
          </div>
          <div class="flex justify-between">
            <span class="text-slate-500">Date & Time:</span>
            <span class="font-semibold text-slate-800">${reservation.date} at ${reservation.time}</span>
          </div>
          <div class="flex justify-between">
            <span class="text-slate-500">Party Size:</span>
            <span class="font-semibold text-slate-800">${reservation.guests} Guests (${reservation.occasion})</span>
          </div>
        </div>

        <div class="flex gap-3 justify-center">
          <button onclick="document.getElementById('reservationSuccessModal').classList.add('hidden'); App.navigate('customer-dashboard')" class="btn-primary">
            <i class="fa-solid fa-user-circle"></i> View My Reservations
          </button>
          <button onclick="document.getElementById('reservationSuccessModal').classList.add('hidden'); App.navigate('menu')" class="btn-secondary">
            <i class="fa-solid fa-utensils"></i> Order Food Ahead
          </button>
        </div>
      </div>
    `;

    successContainer.classList.remove('hidden');
    App.toast(`Reservation confirmed: ${reservation.id}`, 'success');
  }
};
