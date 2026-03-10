# 🏨 Hotel Shauryawada Management System

> Full-stack Hotel Management System for **Hotel Shauryawada** — Famous Non-Veg Restaurant & Hotel, Pune, Maharashtra.

---

## 🗂️ Project Structure

```
yash/
├── frontend/              # HTML + CSS + JS frontend
│   ├── index.html         # Redirects to login
│   ├── seating.html       # Floor plan & table management
│   ├── booking.html       # Guest reservations
│   ├── parking.html       # Parking slot management
│   ├── menu.html          # Menu CRUD
│   ├── orders.html        # Table-wise ordering + KOT
│   ├── billing.html       # GST invoicing + PDF
│   ├── location.html      # Google Maps + contact info
│   ├── admin/
│   │   ├── login.html     # JWT staff login
│   │   └── dashboard.html # Analytics dashboard
│   ├── css/global.css     # Maharashtrian design system
│   └── js/main.js         # Auth, API helpers, Toast
├── backend/               # Node.js + Express.js API
│   ├── server.js          # Express entry point (Port 3000)
│   ├── .env               # Environment variables
│   ├── config/db.js       # MySQL connection pool
│   ├── middleware/auth.js # JWT + role-based middleware
│   └── routes/            # All 8 API route files
└── database/
    └── schema.sql         # MySQL schema + seed data
```

---

## ⚙️ Setup Instructions

### Prerequisites
- **Node.js** v18+ — [nodejs.org](https://nodejs.org)
- **MySQL** 8.x — [mysql.com](https://dev.mysql.com/downloads/)

### Step 1 — MySQL Database Setup

```bash
# Open MySQL shell
mysql -u root -p

# Run the schema file
source C:/Users/Raghav Maske/OneDrive/Desktop/yash/database/schema.sql
```

Or import in **phpMyAdmin** / **MySQL Workbench**.

### Step 2 — Configure Environment

Edit `backend/.env`:
```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password   # Change this!
DB_NAME=shauryawada_db
JWT_SECRET=shauryawada_secret_key_2024
PORT=3000
```

### Step 3 — Install Dependencies

```bash
cd backend
npm install
```

### Step 4 — Start the Server

```bash
npm start
```

Server starts at → http://localhost:3000

### Step 5 — Open the App

Open your browser and go to:

```
http://localhost:3000/admin/login.html
```

---

## 🔐 Default Login Credentials

| Role | Email | Password |
|------|-------|----------|
| **Admin** | admin@shauryawada.com | `Admin@1234` |
| **Manager** | manager@shauryawada.com | `Admin@1234` |
| **Waiter** | waiter@shauryawada.com | `Admin@1234` |
| **Parking Attendant** | parking@shauryawada.com | `Admin@1234` |

---

## 🌐 API Endpoints Reference

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/login` | Staff login → JWT token |
| GET | `/api/tables` | All tables with status |
| PATCH | `/api/tables/:id` | Update table status |
| POST | `/api/bookings` | Create reservation |
| GET | `/api/bookings` | List bookings (filter by date/status) |
| GET | `/api/menu` | Menu items (filter by category) |
| POST | `/api/menu` | Add menu item *(Admin/Manager)* |
| PATCH | `/api/menu/:id` | Edit menu item |
| DELETE | `/api/menu/:id` | Delete menu item |
| POST | `/api/orders` | Create order with items |
| PATCH | `/api/orders/:id` | Update order status |
| GET | `/api/parking/slots` | All parking slots |
| POST | `/api/parking/assign` | Assign vehicle to slot |
| POST | `/api/parking/release` | Release parking slot |
| POST | `/api/billing/generate` | Generate PDF invoice + save bill |
| GET | `/api/dashboard/stats` | Admin analytics |
| GET | `/api/dashboard/sales-report` | Shift-wise sales |

---

## 🎨 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | HTML5, CSS3 (Vanilla), JavaScript (ES6+) |
| Backend | Node.js, Express.js |
| Database | MySQL 8 |
| Auth | JWT (jsonwebtoken + bcryptjs) |
| PDF | PDFKit |
| Icons | Font Awesome 6 |
| Maps | Google Maps Embed API |
| Fonts | Yatra One, Poppins (Google Fonts) |

---

## 📦 Modules Built

1. **🗺️ Hotel Location** — Google Maps embed, contact, working hours, directions
2. **🪑 Seating Management** — Visual floor plan: Indoor (T01-T15), Outdoor (T16-T24), VIP (T25-T30)
3. **📅 Booking & Reservations** — Guest form, date filter, status workflow (Pending→Confirmed→Cancelled)
4. **🚗 Parking Management** — 20 two-wheeler + 10 four-wheeler slots with entry/exit timestamps
5. **🍖 Menu Management** — 6 categories, popular badges, CRUD (Admin/Manager only)
6. **🍽️ Order Management** — Table-wise ordering, cart, KOT printing, status pipeline
7. **🧾 Billing & Invoicing** — Auto GST (5%), PDF download, HTML preview, Cash/UPI/Card
8. **📊 Admin Dashboard** — Revenue, table occupancy, active orders, sales by category, staff directory

---

## 🛠️ Development

```bash
# Run with auto-reload (nodemon)
cd backend
npm run dev
```

---

*Built with ❤️ for Hotel Shauryawada — Pune, Maharashtra*
