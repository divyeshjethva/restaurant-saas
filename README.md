# OrderQR - Multi-Tenant Restaurant & Hotel QR Ordering SaaS Platform 🍽️⚡

OrderQR is an end-to-end, multi-tenant digital dining and restaurant management SaaS platform built with **Next.js 14 (App Router), React, TypeScript, Tailwind CSS, Node.js/Express, and Prisma ORM**.

---

## 🌟 Key Features

### 1. Customer Dining Experience
- **City Directory & Discovery:** Dynamic city selector (Ahmedabad, Pune, Delhi, Bangalore, Rajkot, Surat) with live search and keyword suggestions.
- **Interactive Digital Menu:** Browse categorized dishes with instant dietary filters (Chef's Specials, Diet & Fitness, Pure Veg, Non-Veg).
- **Dish Customization Modal ("Addons & Customizer"):** Choose portions (Half, Full, Large), select custom addons (Extra cheese, dips, sides), and specify kitchen instructions.
- **Real-Time Cart & Live Order Tracking:** Instant cart calculations with itemized billing, 5% GST, and live order status timeline.

### 2. Hotel Owner Onboarding & Profile Management
- **Dedicated Profile & Verification Page (`/owner/profile`):**
  - **10-Point Profile Completion Score Meter:** Real-time circular meter and animated progress bar (0% - 100%).
  - **Hotel & Operations:** Seating capacity, dining type (Casual, Fine Dining, QSR, Cafe, Rooftop), operating hours, cuisines, full physical address, and postal code.
  - **Government KYC Verification:** Legal entity name, mandatory 14-digit FSSAI food license validation, PAN number, and GSTIN registration.
  - **Official Verified Partner Badge:** Unlocks verified green shield badging on digital menus and public directories.
  - **Bank & Payout Settlements:** Direct bank account details (IFSC, Account Number, Bank Name) and UPI ID for customer QR payment settlements.
  - **Branding & Visibility:** Custom logo, showcase banners, and public directory visibility toggle.

### 3. SaaS Subscription Paywall & Table Limits
- **Tiered Subscription Plans:**
  - **Basic Plan (₹149/mo):** Up to 10 tables.
  - **Plus Plan (₹269/mo):** Up to 30 tables.
  - **Pro Plan (₹439/mo):** Unlimited tables, priority support & Smart Analytics.
- **Paywall & Quota Enforcement:** Automatic subscription check on dashboard login; enforces maximum QR table creation limits based on plan tier.

### 4. Smart Analytics Dashboard (Aalekh)
- **Monthly Revenue vs Net Profit Dual-Bar Graph:** Side-by-side financial comparisons with Y-axis guidelines and Crown marker on peak profit months.
- **Cost & Margin Distribution Breakdown:** Visual distribution of Net Profit (57%), Food Cost (38%), and Tax (5%).
- **Top-Selling Dishes Ranking:** Horizontal sales ranking with unit counts and gross dish revenue.

---

## 🛠️ How to Run Locally

### Prerequisites
- Node.js (v18+)
- npm or yarn

### Quick Start (Windows)
Double-click **`start.bat`** in the project folder to launch both Backend and Frontend automatically!

### Manual Terminal Start

1. **Install dependencies:**
   ```bash
   cd backend && npm install
   cd ../frontend && npm install
   cd ..
   ```

2. **Initialize Database:**
   ```bash
   cd backend
   npx prisma db push
   npm run prisma:seed
   cd ..
   ```

3. **Start Development Servers:**
   - **Both together:**
     ```bash
     npm run dev
     ```
   - **Or individually:**
     - Backend (Port 5000): `cd backend && npm run dev`
     - Frontend (Port 3000): `cd frontend && npm run dev`

---

## 🌐 Application Routes

| Endpoint | Description |
|---|---|
| `http://localhost:3000` | Customer Discovery Directory & Explore Menus |
| `http://localhost:3000/auth` | Hotel Owner Authentication (Login & Register) |
| `http://localhost:3000/owner/dashboard` | Hotel Management Dashboard, Tables & Analytics |
| `http://localhost:3000/owner/profile` | Dedicated Hotel Profile & FSSAI KYC Verification |
| `http://localhost:5000/api` | REST API Backend |

---

## 🔐 Demo Credentials
- **Owner Account:** `owner@grandthakar.com` / `Password123!`
- *(Or click "Use Demo Hotel Owner" on the login page for 1-click access)*

---

## 📄 License
ISC License
