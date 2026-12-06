# TastyGo — Full-Stack Food Delivery Platform

TastyGo is a modern, full-stack food ordering and delivery platform built with **Node.js**, **Express.js**, **MongoDB**, **React**, **Vite**, **React Bootstrap**, **Custom CSS**, and **Redux Toolkit**. It includes a complete Customer Website, a Restaurant Partner Studio, and an Admin Control Center.

---

## Project Structure

```text
TastyGo/
├── backend/                  # Node.js + Express REST API
│   ├── config/               # MongoDB, Cloudinary, Nodemailer configuration
│   ├── controller/           # Business logic controllers
│   ├── middlewares/          # Auth, RBAC, upload, rate-limiting, validation, error handler
│   ├── model/                # Mongoose schemas (User, Restaurant, Food, Category, Order, Provider, Coupon, Review, Payment, Notification, Setting)
│   ├── routes/               # Express API routes
│   ├── templates/            # HTML email templates
│   ├── utils/                # Email sender utility
│   ├── validation/           # Joi validation schemas
│   ├── .env.example          # Environment variables template
│   ├── package.json
│   ├── seed.js               # Sample database seeder
│   └── server.js             # Entry point
│
├── frontend/                 # React + Vite + React Bootstrap application
│   ├── public/
│   ├── src/
│   │   ├── api/              # Axios instance with JWT interceptor
│   │   ├── components/       # Navbar, Footer, FoodCard, RestaurantCard, CartDrawer, ProtectedRoute, ToastContainer
│   │   ├── pages/            # Customer, Auth, Admin Dashboard, and Restaurant Partner Dashboard pages
│   │   ├── store/            # Redux Toolkit slices (auth, cart, toast)
│   │   ├── styles/           # Custom CSS variables, global styles, navbar, cards, pages, dashboard styles
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   ├── package.json
│   ├── vercel.json           # SPA routing rewrite config for Vercel
│   └── vite.config.js
│
├── .gitignore
└── README.md
```

---

## Features Overview

### Customer Website
- Browse restaurants and dishes with search, live search suggestions, category filters, veg/non-veg filter, price filter, sorting, and pagination
- Restaurant detail pages with full menus, ratings, and customer reviews
- Dish detail pages with image gallery, related items, and reviews
- Shopping cart drawer & full cart page persisted in `localStorage`
- Checkout with saved delivery addresses, promo coupon validation, tax/delivery calculation, and COD/UPI/Card payment selection
- Live order status tracking timeline (`pending` → `confirmed` → `preparing` → `out_for_delivery` → `delivered`) and order cancellation
- Wishlist, notifications, user profile editing, address book CRUD, and password reset via email OTP

### Restaurant Partner Dashboard (`/restaurant-dashboard`)
- Kitchen analytics (total earnings, 7-day revenue chart, top selling dishes, average rating)
- Incoming orders queue with Accept / Reject and step-by-step status updates
- Food menu management (add, edit, delete, toggle availability, image upload)
- Restaurant profile management & instant Open/Closed toggle
- Earnings history & customer review replies

### Admin Dashboard (`/admin`)
- Platform overview, 7-day revenue & orders chart, top restaurants, and order status breakdown
- User management (search, verify, block/unblock, delete)
- Partner applications approval & restaurant verification
- Food, category, order, coupon, payment, and review management
- Monthly reports with CSV export & global platform settings

---

## Installation & Setup

### Prerequisites
- **Node.js** v18+ and **npm**
- **MongoDB** (Atlas cluster or local MongoDB)
- **Cloudinary** account (for image/document uploads)
- **Gmail / SMTP** credentials (for welcome, login, and password-reset emails)

### 1. Backend Setup

```bash
cd backend
npm install
```

Create `backend/.env` (use `backend/.env.example` as reference):

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_super_secret_jwt_key
CLOUDINARY_NAME=your_cloudinary_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUD_API_SECRET=your_cloudinary_api_secret
SMTP_USER=your_smtp_email
SMTP_PASS=your_smtp_app_password
FRONTEND_URL=http://localhost:5173
NODE_ENV=development
```

Optional — Seed sample restaurants, categories, dishes, coupons, and demo accounts:

```bash
npm run seed -- --force
```

Demo accounts created by `seed.js`:
- **Customer:** `customer@tastygo.com` / `password123`
- **Restaurant Partner:** `partner@tastygo.com` / `password123`
- **Admin:** `admin@tastygo.com` / `password123`

Start the backend server:

```bash
# Development (with nodemon)
npm run dev

# Production
npm start
```

### 2. Frontend Setup

```bash
cd frontend
npm install
```

Create `frontend/.env` (or copy `frontend/.env.example`):

```env
VITE_API_URL=http://localhost:5000
```

Start the frontend development server:

```bash
npm run dev
```

The frontend runs on `http://localhost:5173` and connects to the backend at `http://localhost:5000`.

Build for production:

```bash
npm run build
```

---

## Deployment Instructions

### Deploy Backend on Render
1. Push your repository to GitHub (make sure `.env` is ignored by `.gitignore`).
2. Log in to [Render](https://render.com) → **New +** → **Web Service**.
3. Connect your repository and configure:
   - **Root Directory:** `backend`
   - **Environment:** `Node`
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
4. Add all required **Environment Variables** in Render:
   - `MONGO_URI`
   - `JWT_SECRET`
   - `CLOUDINARY_NAME`
   - `CLOUDINARY_API_KEY`
   - `CLOUD_API_SECRET`
   - `SMTP_USER`
   - `SMTP_PASS`
   - `FRONTEND_URL` (set to your Vercel production URL, e.g. `https://tastygo.vercel.app`)
   - `NODE_ENV=production`
5. Deploy and copy your live Render backend URL (e.g. `https://tastygo-api.onrender.com`).

### Deploy Frontend on Vercel
1. Log in to [Vercel](https://vercel.com) → **Add New Project**.
2. Select your repository and configure:
   - **Root Directory:** `frontend`
   - **Framework Preset:** `Vite`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
3. Add **Environment Variable**:
   - `VITE_API_URL` = your live Render backend URL (e.g. `https://tastygo-api.onrender.com`)
4. Deploy! `frontend/vercel.json` is already included so client-side React Router paths work on page refresh.

---

## Security Notes
- Never commit `.env` files, database URIs, JWT secrets, or SMTP passwords to Git.
- Always set `FRONTEND_URL` in Render to restrict CORS to your deployed frontend origin(s).
