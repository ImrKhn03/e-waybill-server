# A.S. STEEL - GST Billing Application

A full-featured GST billing web application for A.S. STEEL built with Node.js, Koa.js, MongoDB, and React.

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ 
- MongoDB (running locally or remote)
- npm or yarn

### Installation

1. **Install server dependencies:**
```bash
npm install
```

2. **Install client dependencies:**
```bash
cd client && npm install && cd ..
```

3. **Configure environment:**
```bash
# Copy example env and modify as needed
cp .env.example .env
```

npm run seed

```
AS STEEL/
├── server/                 # Backend (Koa.js)
│   ├── config/             # Configuration files
│   ├── controllers/        # Route handlers
│   ├── middleware/         # Custom middleware
│   ├── models/             # Mongoose models
│   ├── routes/             # API routes
│   ├── services/           # Business logic
│   └── index.js            # Entry point
├── client/                 # Frontend (React + Vite)
│   └── src/
│       ├── api/            # API client
│       ├── components/     # React components
│       └── pages/          # Page components
├── scripts/                # Utility scripts
└── package.json
```

## 🎯 Features

### Core Features
- ✅ User authentication (JWT)
- ✅ Bill/Invoice creation with GST calculations
- ✅ Auto bill number generation (ASS/2025-26/XXXX)
- ✅ Vendor management with GSTIN validation
- ✅ PDF invoice generation (matches template)
- ✅ Dashboard with sales analytics
- ✅ Tax collection summary (SGST/CGST/IGST)

### Bill Features
- Auto-calculate line item totals
- Auto SGST/CGST for intra-state sales
- Auto IGST for inter-state sales
- Amount in words (Indian format)
- Customizable terms & conditions
- Print and download PDF

## 🔧 API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout
- `GET /api/auth/me` - Get current user

### Bills
- `GET /api/bills` - List bills (with filters)
- `POST /api/bills` - Create bill
- `GET /api/bills/:id` - Get bill details
- `GET /api/bills/:id/pdf` - Generate PDF
- `DELETE /api/bills/:id` - Cancel bill

### Vendors
- `GET /api/vendors` - List vendors
- `POST /api/vendors` - Create vendor
- `GET /api/vendors/gstin/:gstin` - Lookup by GSTIN

### HSN Codes
- `GET /api/hsn` - List HSN codes
- `POST /api/hsn` - Add HSN code

## 🎨 Theme Colors

| Element | Color |
|---------|-------|
| Primary Purple | #6B0F8C |
| Light Purple | #E8D5F0 |
| Background | #F9FAFB |

## 📝 License

ISC License
# e-wayBill
