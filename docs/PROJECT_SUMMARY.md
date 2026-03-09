# A.S. STEEL - GST Billing Application

## Project Overview
Full-stack GST billing web application for A.S. STEEL, built with Node.js/Koa.js backend and React frontend.

## Tech Stack

### Backend
- **Framework**: Koa.js 2.15.0
- **Database**: MongoDB with Mongoose 8.0.3
- **Authentication**: JWT (jsonwebtoken) + bcryptjs
- **PDF Generation**: Puppeteer 24.35.0, pdf-lib 1.17.1
- **Image Processing**: Sharp 0.34.5
- **Email**: Nodemailer 6.9.7

### Frontend
- **Framework**: React 18.2.0
- **Build Tool**: Vite 5.0.8
- **Routing**: React Router DOM 6.21.1
- **HTTP Client**: Axios 1.6.2
- **Charts**: Recharts 2.10.3
- **UI**: React Icons, React Hot Toast

### Development
- **Dev Server**: Nodemon 3.0.2
- **Concurrent Execution**: Concurrently 8.2.2

## Architecture

### Backend Structure (`/server`)
```
server/
├── config/
│   ├── database.js          # MongoDB connection
│   └── index.js             # Environment config
├── controllers/
│   ├── authController.js    # Login/logout/session
│   ├── billController.js    # Invoice CRUD + PDF
│   ├── vendorController.js  # Vendor management
│   ├── userController.js    # User management
│   └── hsnController.js     # HSN code management
├── middleware/
│   ├── auth.js              # JWT verification
│   └── errorHandler.js      # Global error handling
├── models/
│   ├── User.js              # User schema
│   ├── Vendor.js            # Vendor with GSTIN
│   ├── Bill.js              # Invoice schema
│   ├── HSNCode.js           # HSN code schema
│   └── AuditLog.js          # Audit trail
├── routes/
│   ├── auth.js              # Auth endpoints
│   ├── vendors.js           # Vendor endpoints
│   └── hsn.js               # HSN endpoints
├── services/
│   └── numberToWords.js     # Amount to words converter
└── index.js                 # App entry point
```

### Frontend Structure (`/client/src`)
```
client/src/
├── api/                     # API client layer
├── components/              # Reusable React components
├── pages/                   # Page-level components
└── main.jsx                 # App entry point
```

## Core Features

### Authentication
- JWT-based authentication
- Secure password hashing with bcryptjs
- Session management
- Protected routes

### Bill/Invoice Management
- Auto bill number generation: `ASS/2025-26/XXXX`
- Line item management with auto-calculation
- GST calculations:
  - SGST + CGST for intra-state (same state)
  - IGST for inter-state (different states)
- Amount in words (Indian format)
- Customizable terms & conditions
- PDF generation matching template design
- Print and download functionality

### Vendor Management
- GSTIN validation
- Vendor CRUD operations
- GSTIN-based lookup
- State-based GST calculation

### HSN Code Management
- HSN code database
- Tax rate configuration
- Product categorization

### Dashboard & Analytics
- Sales analytics
- Tax collection summary (SGST/CGST/IGST)
- Revenue tracking

## API Endpoints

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

## Environment Configuration

Required environment variables (see `.env.example`):
- `PORT` - Server port (default: 3000)
- `MONGODB_URI` - MongoDB connection string
- `JWT_SECRET` - JWT signing secret
- `NODE_ENV` - Environment (development/production)

## Scripts

```bash
npm run dev      # Run both server and client concurrently
npm run server   # Run backend only (nodemon)
npm run client   # Run frontend only (Vite)
npm start        # Production server
npm run seed     # Seed database with initial data
```

## Design System

### Theme Colors
- Primary Purple: `#6B0F8C`
- Light Purple: `#E8D5F0`
- Background: `#F9FAFB`

## Development Workflow

1. **Setup**:
   ```bash
   npm install
   cd client && npm install && cd ..
   cp .env.example .env
   # Configure .env with MongoDB URI and JWT secret
   ```

2. **Seed Database**:
   ```bash
   npm run seed
   ```

3. **Development**:
   ```bash
   npm run dev  # Runs both server and client
   ```

4. **Production**:
   ```bash
   npm start  # Server only
   cd client && npm run build  # Build frontend
   ```

## Key Business Logic

### GST Calculation
- Intra-state: SGST (9%) + CGST (9%) = 18%
- Inter-state: IGST (18%)
- State comparison based on vendor GSTIN vs company state

### Bill Number Format
- Pattern: `ASS/YYYY-YY/XXXX`
- Example: `ASS/2025-26/0001`
- Auto-increments per financial year

### Amount in Words
- Indian numbering system (Lakhs, Crores)
- Handles decimals (paise)
- Example: "One Lakh Twenty Three Thousand Four Hundred Fifty Six Rupees and Seventy Eight Paise Only"

## Security Considerations

- JWT tokens for authentication
- Password hashing with bcryptjs
- Input validation at API boundaries
- CORS configuration
- Environment-based secrets
- Audit logging for critical operations

## Future Enhancements

Potential areas for expansion:
- Multi-user roles (admin, accountant, viewer)
- Payment tracking
- Inventory management
- Email invoice delivery
- Recurring invoices
- Customer portal
- Advanced reporting
- Export to Tally/accounting software
- Mobile app

## License
ISC License
