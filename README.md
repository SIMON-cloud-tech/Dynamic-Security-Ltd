# Dynamic Shield Technologies Ltd — Security & Smart Automation Platform

Dynamic Shield Technologies Ltd (`#BESTINCLASS`) is a full-stack MERN + SSR web platform combining a database-driven public storefront with a gated admin CMS dashboard. It is built for integrated security, surveillance, networking, access control, and gate automation — centralizing brand copy, contact details, navigation dropdowns, and the 10 core service offerings in a single MongoDB `customizations` document (`key: 'site_config'`), while retaining e-commerce catalog, cart, WhatsApp quote/order flows, and M-Pesa payment support.

## Features

### Public Storefront (SSR-Ready)
- **Homepage** – Hero section with video/media support, `#BESTINCLASS` badge, marketing strip, `WhyChooseUs` cards, and service/product discovery.
- **Solutions & Collections (`/collections/:category`)** – Dynamic category and service browsing across the 10 core offerings (`intruder-alarms`, `networking`, `cctv`, `power-backup`, `electric-fencing`, `biometric-access`, `motion-sensors`, `intercom-video`, `fire-smoke-detectors`, `gate-automation`).
- **Products & Detail Views** – Catalog listings, galleries, stock/variant selection, and product detail pages.
- **Cart Drawer & Checkout** – Slide-out cart, quantity controls, delivery calculation, M-Pesa instructions, and formatted WhatsApp order/quote dispatch.
- **About / Story** – Database-backed company narrative, mission, vision, and core values.
- **Blogs & Testimonials** – Articles, installation notes, and client feedback.
- **Contact** – Dynamic phone, WhatsApp, email, working hours, coverage note, and quote request form.

### Gated Admin Dashboard (`/dashboard/*`)
- **Site Customizations (`Customizations.jsx`)** – Edit Brand, Contact, Navbar dropdown, Hero, Story, `WhyChooseUs`, Services (add/remove/slugify + Sync Navbar Dropdown), and Contact page copy; reload, save via `PUT /api/config`, or reset via `POST /api/config/reset`.
- **Product & Inventory Management** – Create, update, and delete catalog items and stock levels.
- **Blog & Testimonials Management** – Publish and moderate articles and client reviews.
- **Protected Access** – Admin login at `/admin` backed by JWT + HTTP-only cookies, OTP password reset at `/reset`, and role/auth checks on write endpoints.

### Technical Highlights
- **Centralized CMS Config** – `CustomizationContext` fetches `/api/config` once, merges over `DEFAULT_CUSTOMIZATION` for SSR/fallback resilience, and exposes `refreshConfig()`.
- **Legacy Compatibility** – `/api/config` preserves top-level `whatsappNumber`, `phoneNumber`, and `mpesa` fields alongside the structured `site_config` document.
- **Gated Mutations** – `configRoute.js` enforces `protect` + admin gating, `ALLOWED_KEYS` whitelisting, and slug sanitization on `PUT /` and `POST /reset`.
- **Theming & Design Tokens** – `index.css` defines command-slate, shield-blue, and semantic status tokens consumed by `Customizations.css` and storefront components.
- **Media & SEO** – Cloudinary uploads via Multer memory storage and dynamic metadata with React Helmet Async.

## Tech Stack

### Frontend
- **React** & **React Router** – UI rendering and public/protected routing
- **Vite** – Dev server, production builds, and SSR bundling (`ssr.noExternal`)
- **React Icons** – UI and `WhyChooseUs` icon-key mapping
- **React Helmet Async** – Dynamic SEO tags

### Backend
- **Node.js** & **Express.js** – REST API and SSR server integration
- **MongoDB & Mongoose** – Persistence including the `customizations` (`site_config`) collection
- **JWT & Cookie Parser** – HTTP-only cookie authentication
- **bcryptjs** – Password hashing
- **Multer & Cloudinary** – Memory-buffered uploads and cloud media hosting

## Data Flow

### Site Customization (CMS)
1. Storefront mounts `CustomizationProvider` (`App.jsx`) and requests `GET /api/config`.
2. Backend reads `key: 'site_config'` from `customizations` (auto-seeding `DEFAULT_CONFIG` if empty, or returning defaults if unreachable) plus legacy `whatsappNumber`/`phoneNumber`/`mpesa` fields.
3. `Navbar`, `Hero`, `Story`, `WhyChooseUs`, and `Contact` consume `useCustomization()`.
4. Authenticated admin edits fields in `Customizations.jsx` and submits `PUT /api/config` (with `credentials: 'include'`).
5. `customizationController.js` validates `ALLOWED_KEYS` and slugs, updates MongoDB, and returns the updated document; `refreshConfig()` updates live context.

### Catalog, Checkout & Auth
- **Products & Media:** Dashboard submits `multipart/form-data` → Multer buffers → Cloudinary returns URLs → MongoDB `products` stores records.
- **Orders & Quotes:** Cart/checkout formats details for `wa.me` and logs records via `POST /api/orders`.
- **Auth:** `/api/login` issues JWT HTTP-only cookie; `/api/profile` gates `/dashboard/*`; `protect` + admin check guards `PUT /api/config` and `POST /api/config/reset`.

## API Endpoints

### Public
- `GET /api/config` – Site configuration (auto-seeded) + legacy `whatsappNumber`, `phoneNumber`, `mpesa` fields
- `GET /api/products` – List products (supports `?category=` filter)
- `GET /api/products/:id` – Fetch single product
- `GET /api/categories` – List categories
- `GET /api/blogs` – List blog posts
- `GET /api/testimonials` – List testimonials
- `GET /api/health` – Health check

### Protected (Auth + Admin)
- `PUT /api/config` – Update whitelisted `site_config` sections and sanitized service slugs
- `POST /api/config/reset` – Reset `site_config` to `DEFAULT_CONFIG`
- `POST /api/products`, `PUT /api/products/:id`, `DELETE /api/products/:id` – Product CRUD
- `POST /api/blogs`, `PUT /api/blogs/:id`, `DELETE /api/blogs/:id` – Blog CRUD
- `POST /api/testimonials`, `PUT /api/testimonials/:id`, `DELETE /api/testimonials/:id` – Testimonial CRUD

### Auth & Password Reset
- `POST /api/register`, `POST /api/login`, `GET /api/profile`, `POST /api/logout`
- `POST /api/reset/send-otp`, `POST /api/reset/verify-otp`, `POST /api/reset/reset-password`

## Installation & Setup

### Prerequisites
- Node.js (v18+)
- npm or yarn
- MongoDB (local or Atlas)

### Backend
```bash
cd backend
npm install
```

Create `backend/.env`:
```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
CLOUDINARY_CLOUD_NAME=your_cloudinary_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret
WHATSAPP_NUMBER=254789679161
PHONE_NUMBER=254789679161
CONTACT_EMAIL=info@dynamicshield.co.ke
MPESA_PAYBILL=400200
MPESA_BUSINESS_NAME=DYNAMIC SHIELD TECHNOLOGIES LTD
MPESA_ACCOUNT=254789679161
```

```bash
npm run dev
```

### Frontend
```bash
cd frontend
npm install
```

Create `frontend/.env`:
```env
VITE_API_BASE_URL=http://localhost:5000/api
VITE_WHATSAPP_NUMBER=254789679161
```

```bash
npm run dev
```

## Folder Structure

```text
dynamic-shield/
├── backend/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── blogController.js
│   │   ├── customizationController.js
│   │   ├── orderController.js
│   │   ├── productController.js
│   │   └── testimonialController.js
│   ├── middleware/
│   │   ├── authMiddleware.js
│   │   └── uploadMiddleware.js
│   ├── models/
│   │   ├── Blog.js
│   │   ├── Customization.js
│   │   ├── Product.js
│   │   └── User.js
│   ├── routes/
│   │   ├── authRoute.js
│   │   ├── blogRoute.js
│   │   ├── configRoute.js
│   │   ├── orderRoute.js
│   │   ├── productRoute.js
│   │   └── testimonialRoute.js
│   ├── utils/
│   │   ├── cloudinary.js
│   │   ├── sendEmail.js
│   │   └── uploadToCloudinary.js
│   └── server.js
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   ├── dashboard/
│   │   │   │   ├── css/
│   │   │   │   │   └── Customizations.css
│   │   │   │   └── jsx/
│   │   │   │       ├── BlogManage.jsx
│   │   │   │       ├── Customizations.jsx
│   │   │   │       ├── Dashboard.jsx
│   │   │   │       ├── Inventory.jsx
│   │   │   │       ├── ProductManage.jsx
│   │   │   │       └── TestimonialsManage.jsx
│   │   │   ├── landingpage/
│   │   │   │   ├── css/
│   │   │   │   └── jsx/
│   │   │   │       ├── Cart.jsx
│   │   │   │       ├── Categories.jsx
│   │   │   │       ├── CategoryPage.jsx
│   │   │   │       ├── Checkout.jsx
│   │   │   │       ├── Contact.jsx
│   │   │   │       ├── Footer.jsx
│   │   │   │       ├── Hero.jsx
│   │   │   │       ├── Navbar.jsx
│   │   │   │       ├── ProductDetail.jsx
│   │   │   │       ├── Products.jsx
│   │   │   │       └── Story.jsx
│   │   │   └── SEO/
│   │   │       └── Seo.jsx
│   │   ├── context/
│   │   │   └── CustomizationContext.jsx
│   │   ├── layouts/
│   │   │   └── PublicLayout.jsx
│   │   ├── pages/
│   │   │   ├── About.jsx
│   │   │   ├── Contact.jsx
│   │   │   └── Home.jsx
│   │   ├── utils/
│   │   │   └── CartUtil.js
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── vite.config.js
│   └── package.json
└── README.md
```

## Contact

- **Email:** info@dynamicshield.co.ke (or simonmbithi143@gmail.com)
- **Phone / WhatsApp:** +254789679161
- **Location:** Nairobi, Kenya (installations and support across Nairobi and countrywide on request)
