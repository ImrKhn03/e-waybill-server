# e-wayBill Server

Backend API server for the e-wayBill GST billing application, built with Node.js, Koa.js, and MongoDB.

## 🚀 Quick Start

### Prerequisites
- Node.js 20+
- MongoDB (running locally or remote)

### Installation

1. **Install dependencies:**
```bash
npm install
```

2. **Configure environment:**
```bash
cp .env.example .env
# Edit .env with your values
```

3. **Seed the database:**
```bash
npm run seed
```

4. **Start the server:**
```bash
npm run dev
```

## 📁 Project Structure

```
e-wayBill-server/
├── server/
│   ├── config/             # Configuration files
│   ├── controllers/        # Route handlers
│   ├── middleware/         # Custom middleware
│   ├── models/             # Mongoose models
│   ├── routes/             # API routes
│   ├── services/           # Business logic
│   ├── templates/          # Email HTML templates
│   └── index.js            # Entry point
├── scripts/                # Utility scripts
├── Dockerfile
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

## � Docker Deployment

### Build & Push to Docker Hub

```bash
# Build the image
docker build -t imrkhn/e-waybill-server:latest .

# (Optional) Tag with a version
docker build -t imrkhn/e-waybill-server:1.0.0 -t imrkhn/e-waybill-server:latest .

# Login and push
docker login
docker push imrkhn/e-waybill-server:latest
docker push imrkhn/e-waybill-server:1.0.0
```

### Run on the Server

**Using `--env-file`:**
```bash
docker run --env-file .env -p 5000:5000 imrkhn/e-waybill-server:latest
```

Point to any path on the host:
```bash
docker run --env-file /etc/myapp/.env -p 5000:5000 imrkhn/e-waybill-server:latest
```

**Using Docker Compose (recommended):**

Create a `docker-compose.yml` on the server:
```yaml
services:
  server:
    image: imrkhn/e-waybill-server:latest
    env_file:
      - .env
    ports:
      - "5000:5000"
    restart: unless-stopped
```

Then keep `.env` next to `docker-compose.yml` and run:
```bash
docker compose up -d
```

To update to a new image:
```bash
docker compose pull
docker compose up -d
```

## �📝 License

ISC License
