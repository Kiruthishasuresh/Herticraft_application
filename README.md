# 🎨 HERITCRAFT – Where Heritage Meets Creativity

A complete full-stack artisan e-commerce marketplace built with React, Node.js, Express, MongoDB, and Tailwind CSS.

## 🚀 Quick Start

### Prerequisites
- **Node.js** (v18+)
- **MongoDB** (running locally on port 27017, or use MongoDB Atlas)

### 1. Start MongoDB
Make sure MongoDB is running on `mongodb://localhost:27017`

### 2. Backend Setup
```bash
cd backend
npm install
node seed.js        # Seed the database with sample data
npm run dev         # Start backend on port 5000
```

### 3. Frontend Setup
```bash
cd frontend
npm install
npm run dev         # Start frontend on port 3000
```

### 4. Open in Browser
Navigate to `http://localhost:3000`

---

## 🔐 Login Credentials (After Seeding)

| Role   | Email                    | Password   |
|--------|--------------------------|------------|
| Admin  | admin@heritcraft.com     | admin123   |
| Seller | seller1@heritcraft.com   | seller123  |
| Seller | seller2@heritcraft.com   | seller123  |
| Buyer  | buyer@heritcraft.com     | buyer123   |

---

## 📁 Project Structure

```
Herticraft/
├── backend/
│   ├── config/          # Database configuration
│   ├── controllers/     # Route handlers (auth, product, order, cart, review, admin, report)
│   ├── middleware/       # Auth (JWT) & error handling
│   ├── models/          # Mongoose schemas (User, Product, Order, Review, Cart, ActivityLog)
│   ├── routes/          # Express routes
│   ├── seed.js          # Database seeder
│   └── server.js        # Express app entry point
│
├── frontend/
│   ├── src/
│   │   ├── components/  # Navbar, Footer, ProductCard, AuthModal, StarRating, OrderTimeline
│   │   ├── pages/       # HomePage, ProductsPage, ProductDetailPage, CartPage, CheckoutPage
│   │   ├── dashboards/  # BuyerDashboard, SellerDashboard, AdminDashboard
│   │   ├── context/     # AuthContext, CartContext
│   │   ├── services/    # API service (axios)
│   │   ├── utils/       # Helpers (PDF/Excel/CSV export, formatting)
│   │   ├── i18n.js      # Multilingual support (EN/Tamil)
│   │   ├── index.css    # Tailwind + custom gold/black theme
│   │   ├── App.jsx      # Router & layout
│   │   └── main.jsx     # Entry point
│   └── index.html
└── README.md
```

---

## ✨ Features

### Authentication (JWT + Role-Based)
- Separate login modals for Buyer, Seller, Admin
- JWT token storage & route protection
- Role-based access control

### Homepage (Amazon-Style)
- Hero slider with auto-rotation
- Category image cards
- Featured & trending product grids

### Product Module
- Full CRUD for sellers (add/edit/delete with image + video URL)
- Search, filter by category/price/rating, sort, pagination
- Product detail page with seller info

### Cart & Checkout
- Add/remove/update cart items
- Multi-step checkout (Address → Payment → Success)
- Mock payment with success popup

### Order System
- Order creation with stock management
- Visual tracking timeline (Placed → Packed → Shipped → Delivered)
- Status updates by seller/admin

### Dashboards
- **Buyer**: Order history + tracking
- **Seller**: Overview, Products CRUD, Orders management, Inventory, Reports with charts
- **Admin**: Overview, Users, Sellers (approve), Products, Reviews (moderate), Reports, Activity Logs

### Report System
- Sales/revenue/product performance reports
- Date/period filters (daily/monthly/yearly)
- Download as PDF, Excel, CSV (jsPDF + xlsx)

### Review System
- Star ratings + written reviews
- Average rating calculation
- Admin moderation

### Multilingual (i18next)
- English & Tamil support
- Toggle from navbar

### UI/UX
- Gold (#D4AF37) & Black (#111111) premium theme
- Serif headings (Playfair Display) + clean body (Inter)
- Smooth animations, hover effects, responsive design
