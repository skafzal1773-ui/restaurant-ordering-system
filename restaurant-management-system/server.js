const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(__dirname));

// Path to data file
const DATA_FILE = path.join(__dirname, 'data', 'sample-data.json');

// Helper to read data
function getDatabase() {
  try {
    const rawData = fs.readFileSync(DATA_FILE, 'utf8');
    return JSON.parse(rawData);
  } catch (err) {
    console.error('Error reading database file:', err);
    return { restaurant: {}, menu: [], tables: [], users: [], orders: [], reservations: [] };
  }
}

// Helper to save data
function saveDatabase(data) {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), 'utf8');
    return true;
  } catch (err) {
    console.error('Error writing to database file:', err);
    return false;
  }
}

// --- AUTHENTICATION ENDPOINTS ---
app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ success: false, message: 'Email and password are required' });
  }

  const db = getDatabase();
  const user = db.users.find(u => u.email.toLowerCase() === email.toLowerCase() && u.password === password);

  if (!user) {
    return res.status(401).json({ success: false, message: 'Invalid email or password' });
  }

  // Safe user without password
  const safeUser = { ...user };
  delete safeUser.password;

  res.json({
    success: true,
    message: 'Login successful',
    user: safeUser,
    token: `token_${user.id}_${Date.now()}`
  });
});

app.post('/api/auth/register', (req, res) => {
  const { name, email, password, phone } = req.body;
  if (!name || !email || !password) {
    return res.status(400).json({ success: false, message: 'Name, email, and password are required' });
  }

  const db = getDatabase();
  const existing = db.users.find(u => u.email.toLowerCase() === email.toLowerCase());
  if (existing) {
    return res.status(409).json({ success: false, message: 'An account with this email already exists' });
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

  db.users.push(newUser);
  saveDatabase(db);

  const safeUser = { ...newUser };
  delete safeUser.password;

  res.status(201).json({
    success: true,
    message: 'Registration successful',
    user: safeUser,
    token: `token_${newUser.id}_${Date.now()}`
  });
});

// --- MENU ENDPOINTS ---
app.get('/api/menu', (req, res) => {
  const db = getDatabase();
  const { category, search, vegOnly } = req.query;

  let items = [...db.menu];

  if (category && category.toLowerCase() !== 'all') {
    items = items.filter(item => item.category.toLowerCase() === category.toLowerCase());
  }

  if (search) {
    const s = search.toLowerCase();
    items = items.filter(item => item.name.toLowerCase().includes(s) || item.description.toLowerCase().includes(s));
  }

  if (vegOnly === 'true') {
    items = items.filter(item => item.isVeg);
  }

  res.json({ success: true, count: items.length, data: items });
});

app.post('/api/menu', (req, res) => {
  const { name, category, price, description, image, isVeg, isSpicy, isChefSpecial, prepTime, calories } = req.body;

  if (!name || !category || price === undefined) {
    return res.status(400).json({ success: false, message: 'Name, category, and price are required' });
  }

  const db = getDatabase();
  const newItem = {
    id: `item-${Date.now().toString().slice(-4)}`,
    name,
    category,
    price: parseFloat(price),
    description: description || '',
    image: image || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80',
    isVeg: Boolean(isVeg),
    isSpicy: Boolean(isSpicy),
    isChefSpecial: Boolean(isChefSpecial),
    prepTime: prepTime || '15 min',
    calories: parseInt(calories, 10) || 450,
    rating: 5.0,
    reviewsCount: 1
  };

  db.menu.unshift(newItem);
  saveDatabase(db);

  res.status(201).json({ success: true, message: 'Food item added successfully', data: newItem });
});

app.put('/api/menu/:id', (req, res) => {
  const { id } = req.params;
  const db = getDatabase();
  const index = db.menu.findIndex(item => item.id === id);

  if (index === -1) {
    return res.status(404).json({ success: false, message: 'Item not found' });
  }

  db.menu[index] = {
    ...db.menu[index],
    ...req.body,
    price: req.body.price !== undefined ? parseFloat(req.body.price) : db.menu[index].price,
    calories: req.body.calories !== undefined ? parseInt(req.body.calories, 10) : db.menu[index].calories
  };

  saveDatabase(db);
  res.json({ success: true, message: 'Food item updated', data: db.menu[index] });
});

app.delete('/api/menu/:id', (req, res) => {
  const { id } = req.params;
  const db = getDatabase();
  const index = db.menu.findIndex(item => item.id === id);

  if (index === -1) {
    return res.status(404).json({ success: false, message: 'Item not found' });
  }

  const removed = db.menu.splice(index, 1)[0];
  saveDatabase(db);
  res.json({ success: true, message: 'Food item deleted', data: removed });
});

// --- ORDERS ENDPOINTS ---
app.get('/api/orders', (req, res) => {
  const db = getDatabase();
  const { customerId, status } = req.query;

  let orders = [...db.orders];

  if (customerId) {
    orders = orders.filter(o => o.customerId === customerId);
  }

  if (status && status !== 'All') {
    orders = orders.filter(o => o.orderStatus.toLowerCase() === status.toLowerCase());
  }

  // Sort latest first
  orders.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  res.json({ success: true, count: orders.length, data: orders });
});

app.post('/api/orders', (req, res) => {
  const { customerId, customerName, customerPhone, orderType, tableNumber, items, paymentMethod, notes, discountCode } = req.body;

  if (!items || !items.length) {
    return res.status(400).json({ success: false, message: 'Order must contain at least one item' });
  }

  const db = getDatabase();

  const subtotal = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  let discount = 0;
  if (discountCode === 'WELCOME10') discount = subtotal * 0.10;
  if (discountCode === 'FEAST20') discount = subtotal * 0.20;

  const tax = (subtotal - discount) * 0.05;
  const total = (subtotal - discount) + tax;

  const newOrder = {
    id: `ORD-${Math.floor(1000 + Math.random() * 9000)}`,
    customerId: customerId || 'guest',
    customerName: customerName || 'Valued Guest',
    customerPhone: customerPhone || '+1 (555) 000-0000',
    orderType: orderType || 'Dine-in',
    tableNumber: orderType === 'Dine-in' ? (tableNumber || 'T-01') : null,
    items,
    subtotal: parseFloat(subtotal.toFixed(2)),
    tax: parseFloat(tax.toFixed(2)),
    discount: parseFloat(discount.toFixed(2)),
    total: parseFloat(total.toFixed(2)),
    paymentMethod: paymentMethod || 'Cash',
    paymentStatus: paymentMethod === 'Cash' ? 'Pending' : 'Paid',
    orderStatus: 'Pending',
    notes: notes || '',
    createdAt: new Date().toISOString()
  };

  db.orders.unshift(newOrder);
  saveDatabase(db);

  res.status(201).json({ success: true, message: 'Order placed successfully', data: newOrder });
});

app.patch('/api/orders/:id/status', (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  const validStatuses = ['Pending', 'Preparing', 'Ready', 'Completed', 'Cancelled'];
  if (!validStatuses.includes(status)) {
    return res.status(400).json({ success: false, message: 'Invalid order status' });
  }

  const db = getDatabase();
  const order = db.orders.find(o => o.id === id);

  if (!order) {
    return res.status(404).json({ success: false, message: 'Order not found' });
  }

  order.orderStatus = status;
  if (status === 'Completed' && order.paymentMethod === 'Cash') {
    order.paymentStatus = 'Paid';
  }

  saveDatabase(db);
  res.json({ success: true, message: `Order status updated to ${status}`, data: order });
});

// --- TABLE & RESERVATION ENDPOINTS ---
app.get('/api/tables', (req, res) => {
  const db = getDatabase();
  res.json({ success: true, data: db.tables });
});

app.get('/api/reservations', (req, res) => {
  const db = getDatabase();
  const { customerId } = req.query;

  let reservations = [...db.reservations];
  if (customerId) {
    reservations = reservations.filter(r => r.customerId === customerId);
  }

  reservations.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  res.json({ success: true, data: reservations });
});

app.post('/api/reservations', (req, res) => {
  const { customerId, customerName, customerEmail, customerPhone, tableId, tableNumber, date, time, guests, occasion, specialRequests } = req.body;

  if (!customerName || !customerPhone || !date || !time) {
    return res.status(400).json({ success: false, message: 'Customer name, phone, date, and time are required' });
  }

  const db = getDatabase();

  const newReservation = {
    id: `RES-${Math.floor(100 + Math.random() * 900)}`,
    customerId: customerId || 'guest',
    customerName,
    customerEmail: customerEmail || 'guest@example.com',
    customerPhone,
    tableId: tableId ? parseInt(tableId, 10) : 1,
    tableNumber: tableNumber || 'T-01',
    date,
    time,
    guests: guests ? parseInt(guests, 10) : 2,
    occasion: occasion || 'Casual Dining',
    specialRequests: specialRequests || '',
    status: 'Confirmed',
    createdAt: new Date().toISOString()
  };

  // Mark table as reserved in database
  const table = db.tables.find(t => t.id === newReservation.tableId);
  if (table) {
    table.status = 'Reserved';
  }

  db.reservations.unshift(newReservation);
  saveDatabase(db);

  res.status(201).json({ success: true, message: 'Table reservation confirmed', data: newReservation });
});

app.patch('/api/reservations/:id/status', (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  const db = getDatabase();
  const resv = db.reservations.find(r => r.id === id);

  if (!resv) {
    return res.status(404).json({ success: false, message: 'Reservation not found' });
  }

  resv.status = status;

  // Sync table status
  const table = db.tables.find(t => t.id === resv.tableId);
  if (table) {
    if (status === 'Seated') table.status = 'Occupied';
    else if (status === 'Cancelled' || status === 'Completed') table.status = 'Available';
    else if (status === 'Confirmed') table.status = 'Reserved';
  }

  saveDatabase(db);
  res.json({ success: true, message: `Reservation status updated to ${status}`, data: resv });
});

// --- ADMIN ANALYTICS & CUSTOMERS ENDPOINTS ---
app.get('/api/analytics', (req, res) => {
  const db = getDatabase();

  const totalOrders = db.orders.length;
  const totalRevenue = db.orders.reduce((sum, o) => o.paymentStatus === 'Paid' ? sum + o.total : sum, 0);
  const activeOrders = db.orders.filter(o => ['Pending', 'Preparing', 'Ready'].includes(o.orderStatus)).length;
  const activeReservations = db.reservations.filter(r => r.status === 'Confirmed').length;
  const totalCustomers = db.users.filter(u => u.role === 'customer').length;

  // Today's orders
  const today = new Date().toISOString().split('T')[0];
  const todaysOrders = db.orders.filter(o => o.createdAt && o.createdAt.startsWith(today));
  const todaysSales = todaysOrders.reduce((sum, o) => sum + o.total, 0);

  // Category breakdown
  const categoryCounts = {};
  db.menu.forEach(item => {
    categoryCounts[item.category] = (categoryCounts[item.category] || 0) + 1;
  });

  // Recent 5 orders
  const recentOrders = [...db.orders].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 5);

  res.json({
    success: true,
    data: {
      kpis: {
        totalRevenue: parseFloat(totalRevenue.toFixed(2)),
        totalOrders,
        activeOrders,
        totalCustomers,
        activeReservations,
        todaysSales: parseFloat(todaysSales.toFixed(2))
      },
      categoryCounts,
      recentOrders
    }
  });
});

app.get('/api/customers', (req, res) => {
  const db = getDatabase();
  const customers = db.users.filter(u => u.role === 'customer').map(c => {
    const userOrders = db.orders.filter(o => o.customerId === c.id);
    const totalSpent = userOrders.reduce((sum, o) => o.paymentStatus === 'Paid' ? sum + o.total : sum, 0);
    return {
      id: c.id,
      name: c.name,
      email: c.email,
      phone: c.phone,
      joinedDate: c.joinedDate,
      orderCount: userOrders.length,
      totalSpent: parseFloat(totalSpent.toFixed(2))
    };
  });

  res.json({ success: true, count: customers.length, data: customers });
});

// Fallback to index.html for SPA routing
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

// Start Server
app.listen(PORT, () => {
  console.log(`=======================================================`);
  console.log(` SAVORIA Restaurant Management System Server Running!`);
  console.log(` Port: http://localhost:${PORT}`);
  console.log(` Default Admin: admin@savoria.com / admin123`);
  console.log(` Default Customer: alex@example.com / pass123`);
  console.log(`=======================================================`);
});
