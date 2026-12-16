/**
 * SAVORIA RESTAURANT MANAGEMENT SYSTEM - BILLING & PAYMENT MODULE
 */

const Billing = {
  currentOrder: null,

  showInvoice(order) {
    this.currentOrder = order;
    const container = document.getElementById('billingViewContainer');
    if (!container) return;

    const subtotal = order.subtotal || order.items.reduce((sum, i) => sum + (i.price * i.quantity), 0);
    const tax = order.tax !== undefined ? order.tax : (subtotal * 0.05);
    const discount = order.discount || 0;
    const total = order.total || (subtotal - discount + tax);

    container.innerHTML = `
      <div class="max-w-3xl mx-auto">
        <!-- Action Toolbar -->
        <div class="flex items-center justify-between mb-6 no-print">
          <button onclick="App.navigate('order')" class="btn-secondary text-xs">
            <i class="fa-solid fa-arrow-left"></i> Back to Orders
          </button>
          <div class="flex gap-2">
            <button onclick="Billing.printInvoice()" class="btn-primary text-xs py-2 px-4 shadow-sm">
              <i class="fa-solid fa-print"></i> Print Invoice
            </button>
            <button onclick="Billing.downloadReceipt()" class="btn-secondary text-xs py-2 px-4">
              <i class="fa-solid fa-download"></i> Download PDF
            </button>
          </div>
        </div>

        <!-- Printable Invoice Card -->
        <div id="printableInvoice" class="bg-white rounded-2xl shadow-lg border border-slate-200 p-8 sm:p-12 relative overflow-hidden">
          <!-- Decorative Top Accent -->
          <div class="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-orange-500 via-rose-500 to-amber-500"></div>

          <!-- Header -->
          <div class="flex flex-col sm:flex-row justify-between items-start sm:items-center pb-8 border-b border-slate-200 gap-4">
            <div>
              <div class="flex items-center gap-2 mb-1">
                <span class="w-8 h-8 rounded-lg bg-orange-600 text-white flex items-center justify-center font-bold text-lg font-serif">S</span>
                <span class="text-2xl font-black font-serif tracking-tight text-slate-900">SAVORIA</span>
              </div>
              <p class="text-xs text-slate-500">Bistro & Culinary Lounge &bull; Lic #NY-REST-8921</p>
              <p class="text-xs text-slate-500">${Store.data.restaurant.address}</p>
              <p class="text-xs text-slate-500">Tel: ${Store.data.restaurant.phone} &bull; GSTIN: 36AAACS1429B1Z8</p>
            </div>

            <div class="sm:text-right">
              <span class="text-xs font-bold uppercase tracking-wider text-orange-600 block mb-1">Tax Invoice / Receipt</span>
              <h2 class="text-2xl font-black font-mono text-slate-900">${order.id}</h2>
              <p class="text-xs text-slate-500 mt-1">Date: ${new Date(order.createdAt).toLocaleDateString()} ${new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
              <span class="inline-block mt-2 text-[11px] font-bold px-2.5 py-1 rounded-full ${order.paymentStatus === 'Paid' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}">
                Payment: ${order.paymentStatus} (${order.paymentMethod})
              </span>
            </div>
          </div>

          <!-- Customer & Order Meta -->
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 py-6 border-b border-slate-200 text-xs">
            <div>
              <p class="font-bold text-slate-400 uppercase tracking-wider text-[10px] mb-1">Billed To</p>
              <p class="text-sm font-bold text-slate-900">${order.customerName}</p>
              <p class="text-slate-500">${order.customerPhone}</p>
            </div>
            <div class="sm:text-right">
              <p class="font-bold text-slate-400 uppercase tracking-wider text-[10px] mb-1">Dining Details</p>
              <p class="text-sm font-bold text-slate-900">${order.orderType}</p>
              ${order.tableNumber ? `<p class="text-orange-600 font-semibold">Table: ${order.tableNumber}</p>` : '<p class="text-slate-500">Takeaway Counter</p>'}
              ${order.notes ? `<p class="text-slate-400 italic">"${order.notes}"</p>` : ''}
            </div>
          </div>

          <!-- Items Table -->
          <div class="py-6">
            <table class="w-full text-left text-sm">
              <thead>
                <tr class="text-xs font-bold text-slate-400 uppercase tracking-wider border-b border-slate-200">
                  <th class="pb-3">Item Description</th>
                  <th class="pb-3 text-center">Qty</th>
                  <th class="pb-3 text-right">Unit Price</th>
                  <th class="pb-3 text-right">Total</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100">
                ${order.items.map(item => `
                  <tr>
                    <td class="py-3">
                      <span class="font-bold text-slate-800">${item.name}</span>
                    </td>
                    <td class="py-3 text-center text-slate-600 font-medium">${item.quantity}</td>
                    <td class="py-3 text-right text-slate-600">$${item.price.toFixed(2)}</td>
                    <td class="py-3 text-right font-bold text-slate-900">$${(item.price * item.quantity).toFixed(2)}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>

          <!-- Calculation Totals -->
          <div class="pt-4 border-t border-slate-200 flex justify-end">
            <div class="w-full sm:w-72 space-y-2 text-sm text-slate-600">
              <div class="flex justify-between">
                <span>Subtotal</span>
                <span class="font-semibold text-slate-800">$${subtotal.toFixed(2)}</span>
              </div>
              ${discount > 0 ? `
                <div class="flex justify-between text-green-600">
                  <span>Discount Applied</span>
                  <span class="font-semibold">-$${discount.toFixed(2)}</span>
                </div>
              ` : ''}
              <div class="flex justify-between">
                <span>VAT / GST (5.0%)</span>
                <span class="font-semibold text-slate-800">$${tax.toFixed(2)}</span>
              </div>
              <div class="flex justify-between pt-2 border-t border-slate-200 text-base font-extrabold text-slate-900">
                <span>Total Amount</span>
                <span class="text-orange-600 text-xl font-black">$${total.toFixed(2)}</span>
              </div>
            </div>
          </div>

          <!-- Footer Notes -->
          <div class="mt-10 pt-6 border-t border-dashed border-slate-200 text-center">
            <p class="text-xs font-semibold text-slate-700">Thank you for dining with SAVORIA Bistro & Lounge!</p>
            <p class="text-[11px] text-slate-400 mt-1">Please retain this receipt for your records. For feedback, email us at concierge@savoriabistro.com</p>
          </div>
        </div>
      </div>
    `;

    App.navigate('billing');
  },

  printInvoice() {
    window.print();
  },

  downloadReceipt() {
    App.toast('Preparing invoice download...', 'info');
    setTimeout(() => {
      window.print();
    }, 500);
  }
};
