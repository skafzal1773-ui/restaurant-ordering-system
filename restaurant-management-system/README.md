# SAVORIA Bistro & Lounge - Restaurant Management System

A modern, responsive, and full-featured **Restaurant Management System** designed for high-end dining, casual bistros, and modern food operations. The system automates operations across customers, front-of-house staff, and administrative management.

---

## 🌟 Key Features & Modules

### 1. Home Page (`#home`)
- **Luxury Gourmet Theme**: Warm terracotta orange, crimson red, slate charcoal, and gold palette.
- **Hero Banner**: Compelling headline, call-to-actions (*Order Online*, *Reserve a Table*, *Explore Menu*), and trust metrics (4.9★ rating, 25-min prep time, 100% organic ingredients).
- **Promotional Special**: Weekend tasting menu banner with coupon `FEAST20` (20% off).
- **Curated Category Shortcuts**: Starters, Main Course, Fast Food, Desserts, Beverages.
- **Signature Highlights**: Live carousel/grid of chef's special dishes with quick 1-click "*Add to Cart*".

### 2. Customer Authentication & Profiles (`#auth`)
- **Switchable Authentication**: Fast toggle between Sign In and Registration.
- **1-Click Demo Logins**:
  - **Customer Demo**: `alex@example.com` / `pass123`
  - **Admin Demo**: `admin@savoria.com` / `admin123`
- **Role-Based Navigation**: Admin features are protected and restricted to administrators.

### 3. Food Menu Management (`#menu`)
- **5 Core Categories**: Starters, Main Course, Fast Food, Desserts, Beverages.
- **Live Search & Filtering**: Real-time search by dish title, ingredients, or category.
- **Dietary Badges & Filters**: Pure Veg, Non-Veg, Spicy indicator, and Chef's Special crown.
- **Sorting**: Recommended, Price: Low to High, Price: High to Low, Highest Rated.
- **Dish Detail Modal**: Displays high-resolution photos, nutritional calories, prep time, and chef notes.

### 4. Interactive Shopping Cart (`#cart`)
- **Itemized List**: Thumbnail, dish name, dietary badge, unit price, quantity controls (`+` / `-`).
- **Chef Instructions**: Custom cooking notes for individual dishes (e.g. *"less salt"*, *"extra napkins"*).
- **Coupon System**:
  - `WELCOME10`: 10% discount on order
  - `FEAST20`: 20% discount on order
- **Automatic Calculations**: Subtotal, discount deduction, 5% GST/VAT tax, grand total.

### 5. Order Placement & Checkout (`#order`)
- **Dining Preference Selection**:
  - **Dine-in**: Table number selector with capacities and locations.
  - **Takeaway / Pickup**: Preferred pickup time selector.
- **Payment Method Flexibility**:
  - **Credit / Debit Card**: Form with card number, MM/YY expiry, CVV validation.
  - **UPI / Online**: QR code & UPI ID payment simulator.
  - **Cash**: Pay at counter / cash on service.
- **Live Order Tracking**: Interactive 4-step progress timeline (*Pending* ➔ *Preparing* ➔ *Ready* ➔ *Completed*).
- **1-Click Re-order**: Instant re-population of previous orders into cart.

### 6. Table Reservation System (`#reservation`)
- **Interactive Visual Floor Plan**: 12 tables with varied seating capacities:
  - Tables 1–3: Romantic Window Booths (2 guests)
  - Tables 4–6: Family Dining (4 guests)
  - Tables 7–8: Fireplace Group Banquets (6 guests)
  - Tables 9–10: Private VIP Mezzanine Lounges (8 guests)
  - Table 11: Royal Suite (12 guests)
  - Table 12: Cocktail Lounge High Top (4 guests)
- **Live Status Indicators**:
  - 🟢 **Available** (Selectable)
  - 🟡 **Reserved** (Pending party)
  - 🔴 **Occupied** (Currently dining)
- **Booking Form**: Date picker, Lunch/Dinner time slots, guest count, occasion selector, and special requests.
- **Instant Confirmation**: Reference code (`RES-XXX`) with reservation summary card.

### 7. Automatic Payment & Billing (`#billing`)
- **Formal Tax Invoice**:
  - Restaurant metadata (license #, GSTIN, phone, address).
  - Itemized table with quantities, unit price, total.
  - Tax calculation breakdown (5% GST/VAT), applied coupon discounts, final amount.
- **Print & Download**: Native `@media print` styling for clean physical paper or PDF invoices.

### 8. Customer Dashboard (`#customer-dashboard`)
- Patron profile overview with VIP status.
- **Active & Previous Orders**: Status badges, item breakdown, invoice preview, and re-order.
- **Table Reservations**: List of booked dining slots.

### 9. Admin Dashboard (`#admin-dashboard`)
- **Top Metric KPI Cards**:
  - Total Revenue ($)
  - Total Orders Count
  - Active Table Reservations
  - Total Registered Customers
- **Interactive Visual Charts (Chart.js)**:
  - 7-Day Revenue Trend (Area line chart)
  - Menu Category Share (Doughnut chart)
- **Tabbed Management Modules**:
  1. **Menu CRUD**: Add new dish modal with image URL, edit prices/names, and delete dishes.
  2. **Orders Feed**: Filter by status (*All, Pending, Preparing, Ready, Completed, Cancelled*), live status dropdown updater, invoice viewer.
  3. **Reservations Manager**: Seat guests, complete, or cancel table bookings.
  4. **Customers Directory**: Patron lifetime spend and order count.
  5. **Sales Reports**: Printable executive report export.

### 10. Contact & Operating Hours (`#contact`)
- Contact form with validation and instant feedback.
- Detailed restaurant hours (Weekdays 11am-11pm, Weekends 10am-12am).
- Valet parking information and reservation hotlines.

---

## 🛠️ Technology Architecture

- **Backend**: Node.js & Express.js (`server.js`)
- **Frontend**: HTML5, CSS3, Modern Vanilla JavaScript (ES6+ modular controllers)
- **Styling**: Tailwind CSS & Custom Restaurant Design System (`css/style.css`)
- **Icons & Graphics**: Font Awesome 6 & High-Res Unsplash Culinary Photography
- **Analytics Visuals**: Chart.js
- **Data Persistence**:
  - **GitHub Pages / Static Mode**: Automatically runs on static hosts via `./data/sample-data.json` and `localStorage` without backend API errors.
  - **Optional REST API Backend**: Express endpoints (`server.js`) reading/writing to `data/sample-data.json` when running locally.

---

## 🚀 Publishing to GitHub Pages (Recommended)

This project is formatted at the **root directory (`/`)** specifically for GitHub Pages static deployment:
- `index.html`, `404.html`, and `.nojekyll` sit directly in the root directory.
- All asset and data paths (`./css/style.css`, `./js/*.js`, `./data/sample-data.json`) are relative so the site works on both user sites (`https://<username>.github.io/`) and project subpaths (`https://<username>.github.io/<repo-name>/`).

### Steps to Publish on GitHub Pages:
1. Create a new repository on GitHub (or open an existing repository).
2. Upload all files from the publishing ZIP directly to the **root** of your `main` branch (preserving `.nojekyll`, `index.html`, `404.html`, `css/`, `js/`, `data/`, and `README.md`).
3. In your GitHub repository, go to **Settings → Pages**.
4. Under **Build and deployment → Source**, select **Deploy from a branch**.
5. Under **Branch**, select **`main`** and **`/ (root)`**, then click **Save**.
6. Wait 1–2 minutes for deployment and open your live GitHub Pages URL!

---

## 💻 Running Locally with Node.js (Optional)

1. Open a terminal in the project root directory:
   ```bash
   cd restaurant-management-system
   npm install
   npm start
   ```
2. Open your browser and navigate to:
   ```
   http://localhost:3000
   ```

---

## 🔑 Demo Credentials

| Role | Email | Password | Access Level |
|---|---|---|---|
| **Admin** | `admin@savoria.com` | `admin123` | Full Admin Dashboard & Menu CRUD |
| **Customer** | `alex@example.com` | `pass123` | Customer Dashboard, Orders & Cart |

*(Quick 1-click login buttons are also available on the `#auth` page for instant testing).*
