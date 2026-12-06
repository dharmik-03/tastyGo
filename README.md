# TastyGo — Full-Stack Food Ordering & Delivery Platform

**Live Application:**
- **Frontend (Vercel):** https://tastygo-project.vercel.app/
- **Backend API (Render):** https://tastygo-w47e.onrender.com/

---

## Tech Stack

- **Frontend:** React 19, Vite, React Router DOM, React Bootstrap, Bootstrap 5, Custom CSS, Redux Toolkit, Axios, Lucide React
- **Backend:** Node.js, Express 5, MongoDB, Mongoose, JWT, Bcryptjs, Joi, Multer, Cloudinary, Nodemailer, Helmet, Express Rate Limit

---

## Project Structure

```text
TastyGo/
├── backend/
│   ├── config/
│   │   ├── cloudinary.js
│   │   ├── DB.js
│   │   └── email.js
│   ├── controller/
│   │   ├── admin.Controller.js
│   │   ├── category.Controller.js
│   │   ├── coupon.Controller.js
│   │   ├── food.Controller.js
│   │   ├── notification.Controller.js
│   │   ├── order.Controller.js
│   │   ├── payment.Controller.js
│   │   ├── provider.Controller.js
│   │   ├── restaurant.Controller.js
│   │   ├── review.Controller.js
│   │   └── user.Controller.js
│   ├── middlewares/
│   │   ├── auth.js
│   │   ├── checkRole.js
│   │   ├── httpError.js
│   │   ├── rateLimit.js
│   │   ├── upload.js
│   │   └── validate.js
│   ├── model/
│   │   ├── categoryModel.js
│   │   ├── coupon.model.js
│   │   ├── FoodModel.js
│   │   ├── notification.model.js
│   │   ├── order.Model.js
│   │   ├── payment.model.js
│   │   ├── provider.model.js
│   │   ├── restaurant.model.js
│   │   ├── review.model.js
│   │   ├── setting.model.js
│   │   └── user.model.js
│   ├── routes/
│   │   ├── admin.route.js
│   │   ├── category.route.js
│   │   ├── coupon.route.js
│   │   ├── food.route.js
│   │   ├── notification.route.js
│   │   ├── order.route.js
│   │   ├── payment.route.js
│   │   ├── provider.route.js
│   │   ├── restaurant.route.js
│   │   ├── review.route.js
│   │   └── user.route.js
│   ├── templates/
│   │   ├── emailtemplate.js
│   │   └── loginEmail.js
│   ├── utils/
│   │   ├── helpers.js
│   │   └── sendMail.js
│   ├── validation/
│   │   ├── providerSchema.js
│   │   ├── restaurantSchema.js
│   │   └── UserSchema.js
│   ├── .env.example
│   ├── package.json
│   ├── seed.js
│   └── server.js
│
├── frontend/
│   ├── public/
│   │   └── favicon.svg
│   ├── src/
│   │   ├── api/
│   │   │   └── axios.js
│   │   ├── components/
│   │   │   ├── admin/
│   │   │   ├── partner/
│   │   │   ├── CartDrawer.jsx
│   │   │   ├── FoodCard.jsx
│   │   │   ├── Footer.jsx
│   │   │   ├── LoadingSpinner.jsx
│   │   │   ├── Navbar.jsx
│   │   │   ├── PagePagination.jsx
│   │   │   ├── ProtectedRoute.jsx
│   │   │   ├── RestaurantCard.jsx
│   │   │   ├── RevenueBarChart.jsx
│   │   │   └── ToastContainer.jsx
│   │   ├── pages/
│   │   │   ├── AdminDashboardPage.jsx
│   │   │   ├── CartPage.jsx
│   │   │   ├── CheckoutPage.jsx
│   │   │   ├── FoodDetailsPage.jsx
│   │   │   ├── FoodsPage.jsx
│   │   │   ├── ForgotPasswordPage.jsx
│   │   │   ├── HomePage.jsx
│   │   │   ├── LoginPage.jsx
│   │   │   ├── OrdersPage.jsx
│   │   │   ├── PartnerRegisterPage.jsx
│   │   │   ├── ProfilePage.jsx
│   │   │   ├── RegisterPage.jsx
│   │   │   ├── RestaurantDashboardPage.jsx
│   │   │   ├── RestaurantDetailsPage.jsx
│   │   │   ├── RestaurantsPage.jsx
│   │   │   └── WishlistPage.jsx
│   │   ├── store/
│   │   │   ├── authSlice.js
│   │   │   ├── cartSlice.js
│   │   │   ├── store.js
│   │   │   └── toastSlice.js
│   │   ├── styles/
│   │   │   ├── cards.css
│   │   │   ├── dashboard.css
│   │   │   ├── global.css
│   │   │   ├── navbar.css
│   │   │   ├── pages.css
│   │   │   └── variables.css
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   ├── vercel.json
│   └── vite.config.js
│
├── .gitignore
└── README.md
```

---

## Features

### Customer
- Browse restaurants and menu items with search, live suggestions, category/veg/price filters, sorting, and pagination
- Restaurant and food detail pages with ratings, reviews, and related dishes
- Cart drawer and cart page persisted in `localStorage`
- Checkout with saved addresses, promo coupon validation, GST/delivery calculation, and payment methods (UPI, Card, COD)
- Live order status tracker, order history, and order cancellation
- Wishlist, notifications, profile updates, address book CRUD, and email OTP password reset

### Restaurant Partner (`/restaurant-dashboard`)
- Kitchen analytics (total earnings, 7-day revenue chart, top selling dishes, average rating)
- Incoming orders queue (accept, reject, preparing, out for delivery, delivered)
- Menu item management (add, edit, delete, toggle availability, image upload)
- Restaurant profile editing and Open/Closed toggle
- Earnings payouts and review replies

### Admin (`/admin`)
- Platform overview, 7-day revenue chart, top restaurants, and order status breakdown
- User management (search, verify, block/unblock, delete)
- Partner application approval/rejection/deletion and restaurant verification
- Food, category, order, coupon, payment, and review management
- Monthly reports with CSV export and global platform settings

---

## API Routes Summary

| Base Path | Key Endpoints |
|---|---|
| `/user` | `POST /add`, `POST /login`, `POST /authLogin`, `GET /me`, `PATCH /update`, `PATCH /change-password`, `POST /forgot-password`, `POST /reset-password`, `POST /logout`, `POST /logoutAll`, `/addresses`, `/wishlist` |
| `/restaurant` | `GET /getAllrestaurant`, `GET /:id`, `GET /my`, `POST /addRestaurant`, `PATCH /update/:id`, `PATCH /toggle-open/:id`, `DELETE /delete/:id`, `GET /analytics/summary` |
| `/food` | `GET /allFood`, `GET /suggestions`, `GET /:id`, `GET /my`, `POST /add`, `PATCH /update/:id`, `PATCH /toggle-availability/:id`, `DELETE /delete/:id` |
| `/category` | `GET /all`, `POST /add`, `PATCH /update/:id`, `DELETE /delete/:id` |
| `/order` | `POST /add`, `GET /my-orders`, `GET /restaurant-orders`, `GET /all`, `GET /:id`, `PATCH /status/:id`, `PATCH /cancel/:id` |
| `/provider` | `POST /registerProvider`, `GET /me`, `GET /getAll`, `PATCH /verify/:id`, `DELETE /delete/:id` |
| `/coupon` | `GET /active`, `POST /validate`, `GET /all`, `POST /add`, `PATCH /update/:id`, `DELETE /delete/:id` |
| `/review` | `POST /add`, `GET /restaurant/:restaurantId`, `GET /food/:foodId`, `GET /my-restaurant`, `PATCH /reply/:id`, `GET /all`, `DELETE /delete/:id` |
| `/payment` | `POST /process`, `GET /my`, `GET /all`, `PATCH /update/:id` |
| `/notification` | `GET /my`, `PATCH /read/:id`, `PATCH /read-all`, `DELETE /:id` |
| `/admin` | `GET /getAll`, `PATCH /update/:id`, `DELETE /delete/:id`, `GET /stats`, `GET /reports`, `GET /settings`, `PATCH /settings`, `PATCH /restaurant/verify/:id` |

---

## Local Setup

### 1. Backend

```bash
cd backend
npm install
```

Create `backend/.env`:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_super_secret_jwt_key
CLOUDINARY_NAME=your_cloudinary_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUD_API_SECRET=your_cloudinary_api_secret
SMTP_USER=your_smtp_email
SMTP_PASS=your_smtp_app_password
FRONTEND_URL=https://tastygo-project.vercel.app
NODE_ENV=development
```

Optional — Seed sample data:

```bash
npm run seed -- --force
```

Start backend:

```bash
npm run dev
```

### 2. Frontend

```bash
cd frontend
npm install
```

Create `frontend/.env`:

```env
VITE_API_URL=http://localhost:5000
```

Start frontend:

```bash
npm run dev
```

Build frontend:

```bash
npm run build
```

---

## Deployment

### Backend (Render)
- **Live URL:** https://tastygo-w47e.onrender.com/
- **Root Directory:** `backend`
- **Build Command:** `npm install`
- **Start Command:** `npm start`
- **Environment Variables:** `MONGO_URI`, `JWT_SECRET`, `CLOUDINARY_NAME`, `CLOUDINARY_API_KEY`, `CLOUD_API_SECRET`, `SMTP_USER`, `SMTP_PASS`, `FRONTEND_URL=https://tastygo-project.vercel.app`, `NODE_ENV=production`

### Frontend (Vercel)
- **Live URL:** https://tastygo-project.vercel.app/
- **Root Directory:** `frontend`
- **Framework Preset:** `Vite`
- **Build Command:** `npm run build`
- **Output Directory:** `dist`
- **Environment Variable:** `VITE_API_URL=https://tastygo-w47e.onrender.com`
