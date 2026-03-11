# Optraze — GST Billing Platform

## Local Development Setup

### Prerequisites
- **Node.js** v18+
- **MongoDB** running locally on port `27017` (or a cloud URI)

### 1. Install Dependencies

```bash
# Root (server) dependencies
cd e-wayBill
npm install

# Client dependencies
cd client
npm install
```

### 2. Configure Environment

A `.env` file is already created at the project root. Update these values:

| Variable | Description | Default |
|---|---|---|
| `MONGODB_URI` | MongoDB connection string | `mongodb://localhost:27017/optraze-billing` |
| `JWT_SECRET` | Secret for JWT tokens — **change in production** | `optraze-local-dev-secret...` |
| `BREVO_API_KEY` | Brevo API key for emails (get from [app.brevo.com](https://app.brevo.com)) | — |
| `FROM_EMAIL` | Sender email (must be verified in Brevo) | `noreply@optraze.com` |
| `SUPPORT_EMAIL` | Admin email for approval notifications | `support@optraze.com` |
| `APP_URL` | Frontend URL (for email links) | `http://localhost:5173` |

> **Tip:** Emails will fail silently if `BREVO_API_KEY` is not set. The app will still work — just check server logs for verification tokens.

### 3. Start Development Servers

```bash
# From project root — starts both server (port 5000) and client (port 5173)
npm run dev
```

Or run them separately:

```bash
# Server only
npm run server

# Client only (in a separate terminal)
cd client && npm run dev
```

### 4. Access the App

| URL | Page |
|---|---|
| http://localhost:5173 | Landing Page |
| http://localhost:5173/signup | Create Account |
| http://localhost:5173/login | Sign In |

### 5. First-Time Setup Flow

1. **Sign up** at `/signup` with company name, email, and password
2. **Verify email** — click the link in the email (or find the token in server logs)
3. **Admin approval** — currently you need to approve via API:
   ```bash
   # List pending users
   curl http://localhost:5000/api/admin/pending-users \
     -H "Authorization: Bearer <your-token>"

   # Approve a user
   curl -X POST http://localhost:5000/api/admin/approve/<user-id> \
     -H "Authorization: Bearer <your-token>"
   ```
4. **Login** and set up company details at `/account-setup`

> **Note:** The first user (teamOwner) needs manual approval since there's no existing admin yet. For local dev, you can directly update MongoDB:
> ```bash
> mongosh optraze-billing
> db.users.updateOne({}, { $set: { emailVerified: true, isApproved: true } })
> ```

---

## Project Structure

```
e-wayBill/
├── server/
│   ├── config/          # App configuration
│   ├── controllers/     # Route handlers
│   ├── middleware/       # Auth & ACL middleware
│   ├── models/           # Mongoose models (User, Team, Company, Bill, Vendor...)
│   ├── routes/           # API route definitions
│   ├── services/         # Email service, bill number service
│   ├── templates/        # HTML email templates
│   └── index.js          # Koa server entry point
├── client/
│   └── src/
│       ├── api/          # Axios API client
│       ├── components/   # Layout, shared components
│       ├── pages/        # Page components
│       ├── App.jsx       # Routes & auth provider
│       └── index.css     # Global theme (Optraze)
├── .env                  # Environment variables
└── package.json          # Root dependencies & scripts
```

## Team Roles

| Role | Access |
|---|---|
| **teamOwner** | Full access + User Management (invite/edit/delete members) |
| **member** | Dashboard, Bills, Vendors, Company Settings |
