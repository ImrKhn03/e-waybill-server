# E-WayBill Backend API Reference

**Base URL:** `/api`  
**Auth:** `Authorization: Bearer <token>` (required on all protected routes)  
**Content-Type:** `application/json`

---

## 🔐 Auth — `/api/auth`

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `POST` | `/auth/signup` | ❌ | Register a new user & create a team |
| `POST` | `/auth/login` | ❌ | Login and receive JWT token |
| `GET` | `/auth/verify-email/:token` | ❌ | Verify email address via token link |
| `POST` | `/auth/forgot-password` | ❌ | Request a password reset email |
| `POST` | `/auth/reset-password/:token` | ❌ | Reset password using emailed token |
| `POST` | `/auth/logout` | ✅ | Logout (creates audit log) |
| `GET` | `/auth/me` | ✅ | Get current user profile |
| `POST` | `/auth/change-password` | ✅ | Change own password |

### POST `/auth/signup`
```json
{
  "username": "admin",
  "email": "admin@company.com",
  "password": "secret123",
  "companyName": "A.S. Steel"
}
```
**Response 201:**
```json
{ "success": true, "message": "Account created successfully. Please check your email..." }
```

### POST `/auth/login`
```json
{ "email": "admin@company.com", "password": "secret123" }
```
**Response 200:**
```json
{
  "success": true,
  "data": {
    "token": "<jwt>",
    "user": {
      "id": "...", "username": "admin", "email": "admin@company.com",
      "teamRole": "teamOwner", "role": "user", "team": "...", "emailVerified": true, "isApproved": true
    }
  }
}
```
> `teamRole` is either `"teamOwner"` or `"member"`. `role` is either `"user"` or `"appAdmin"`.  
> Login fails with `403` if `emailVerified=false` (code: `EMAIL_NOT_VERIFIED`) or `isApproved=false` (code: `NOT_APPROVED`).

### POST `/auth/change-password`
```json
{ "currentPassword": "oldPass", "newPassword": "newPass123" }
```
**Response 200:**
```json
{ "success": true, "message": "Password changed successfully" }
```

### POST `/auth/forgot-password`
```json
{ "email": "user@company.com" }
```
**Response 200:**
```json
{ "success": true, "message": "If an account with that email exists, a password reset link has been sent." }
```
> Always returns `200` — does not reveal whether the email exists (security best practice).  
> The reset link sent to the user's email expires in **1 hour**.

### POST `/auth/reset-password/:token`
`:token` — the raw token from the reset link in the email.
```json
{ "newPassword": "newSecure123" }
```
**Response 200:**
```json
{ "success": true, "message": "Password reset successful. You can now log in with your new password." }
```
**Response 400 (invalid/expired token):**
```json
{ "success": false, "message": "Invalid or expired reset token." }
```

### GET `/auth/me`
**Response:**
```json
{
  "success": true,
  "data": {
    "id": "...", "username": "admin", "email": "...",
    "teamRole": "teamOwner", "role": "user", "team": "...",
    "emailVerified": true, "isApproved": true, "lastLogin": "2024-01-01T00:00:00Z"
  }
}
```

---

## 🏢 Team/Company Settings — `/api/team`

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `GET` | `/team/settings` | ✅ | Get company profile |
| `PUT` | `/team/settings` | ✅ | Create or update company profile |

### GET `/team/settings` — Response:
```json
{
  "success": true,
  "data": {
    "_id": "...", "team": "...",
    "name": "A.S. Steel", "gstin": "30AAAAA0000A1Z5",
    "stateCode": "30", "address": "...",
    "phone": "9876543210", "pincode": "403001", "email": "info@assteel.in"
  }
}
```

### PUT `/team/settings`
```json
{
  "name": "A.S. Steel",
  "gstin": "30AAAAA0000A1Z5",
  "stateCode": "30",
  "address": "Industrial Area, Ponda, Goa",
  "phone": "9876543210",
  "pincode": "403001",
  "email": "info@assteel.in"
}
```

---

## 📦 Vendors — `/api/vendors`

All routes require auth. Vendors are scoped to the logged-in user's team.

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/vendors` | List vendors (paginated + searchable) |
| `GET` | `/vendors/:id` | Get single vendor |
| `GET` | `/vendors/gstin/:gstin` | Look up vendor by GSTIN |
| `POST` | `/vendors` | Create vendor |
| `PUT` | `/vendors/:id` | Update vendor |
| `DELETE` | `/vendors/:id` | Soft-delete vendor (`isActive=false`) |

### GET `/vendors` — Query Params:
| Param | Type | Description |
|-------|------|-------------|
| `search` | string | Filter by company name or GSTIN |
| `active` | boolean | Filter by active status (`true`/`false`) |
| `page` | number | Page number (default: `1`) |
| `limit` | number | Items per page (default: `20`) |

**Response:**
```json
{
  "success": true,
  "data": [{
    "_id": "...", "companyName": "Vendor Co", "gstin": "27AAAAA0000A1Z5",
    "address": "...", "state": "Maharashtra", "stateCode": "27",
    "contactPerson": "John", "phone": "9876543210", "email": "vendor@co.in",
    "isActive": true
  }],
  "pagination": { "page": 1, "limit": 20, "total": 45, "pages": 3 }
}
```

### POST `/vendors` / PUT `/vendors/:id`
```json
{
  "companyName": "Vendor Co",
  "gstin": "27AAAAA0000A1Z5",
  "address": "123 Industrial Area, Mumbai",
  "state": "Maharashtra",
  "stateCode": "27",
  "contactPerson": "John Doe",
  "phone": "9876543210",
  "email": "vendor@co.in"
}
```
> GSTIN must be unique per team. GSTIN is auto-uppercased server-side.

---

## 🧾 Bills — `/api/bills`

All routes require auth. Bills are scoped to the logged-in user's team.

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/bills` | List bills (paginated + filters) |
| `GET` | `/bills/dashboard` | Dashboard statistics |
| `GET` | `/bills/next-number` | Preview next auto-generated bill number |
| `GET` | `/bills/:id` | Get single bill |
| `POST` | `/bills` | Create bill |
| `PUT` | `/bills/:id` | Update bill (cannot update cancelled bills) |
| `DELETE` | `/bills/:id` | Cancel bill (soft cancel, marks as `cancelled`) |
| `DELETE` | `/bills/:id/permanent` | Permanently delete bill |
| `GET` | `/bills/:id/pdf` | Download bill PDF |
| `GET` | `/bills/export/csv` | Export bills as CSV |
| `GET` | `/bills/export/excel` | Export bills as Excel-compatible CSV |

### GET `/bills` — Query Params:
| Param | Type | Description |
|-------|------|-------------|
| `search` | string | Search by bill number, company name, or GSTIN |
| `status` | string | `issued`, `draft`, or `cancelled` |
| `startDate` | ISO date | Filter from date |
| `endDate` | ISO date | Filter to date |
| `vendorId` | string | Filter by vendor ID |
| `minAmount` | number | Minimum grand total |
| `maxAmount` | number | Maximum grand total |
| `page` | number | Page number (default: `1`) |
| `limit` | number | Items per page (default: `20`) |

**Response:**
```json
{
  "success": true,
  "data": [{
    "_id": "...", "billNumber": "INV/2024-25/001",
    "billDate": "2024-04-10T00:00:00Z", "financialYear": "2024-25",
    "vendorDetails": { "companyName": "...", "gstin": "...", "address": "...", "state": "...", "stateCode": "..." },
    "items": [{ "sno": 1, "description": "Steel Bars", "hsnCode": "7214", "quantity": 10, "unit": "MT", "rate": 50000, "totalAmount": 500000 }],
    "subtotal": 500000,
    "sgstPercent": 9, "sgstAmount": 45000,
    "cgstPercent": 9, "cgstAmount": 45000,
    "igstPercent": 0, "igstAmount": 0,
    "freight": 0, "grandTotal": 590000,
    "amountInWords": "Five Lakh Ninety Thousand", "taxInWords": "Ninety Thousand",
    "status": "issued",
    "ewayBillNo": null, "ewayBillStatus": null,
    "termsAndConditions": ["..."]
  }],
  "pagination": { "page": 1, "limit": 20, "total": 100, "pages": 5 }
}
```

### POST `/bills` — Create Bill:
```json
{
  "billDate": "2024-04-10",
  "vendorId": "<vendor_object_id>",
  "items": [
    {
      "description": "Steel Bars",
      "hsnCode": "7214",
      "quantity": 10,
      "unit": "MT",
      "rate": 50000
    }
  ],
  "freight": 0,
  "sgstPercent": 9,
  "cgstPercent": 9,
  "igstPercent": 0,
  "termsAndConditions": ["Materials once sold will not be taken back."],
  "status": "issued"
}
```
> **Tax is auto-calculated** server-side based on inter-state vs intra-state (comparing vendor `stateCode` vs company `stateCode`).  
> **Bill number** is auto-generated if not provided.

**Response 201:**
```json
{
  "success": true,
  "data": { /* full bill object */ },
  "ewayBill": { "number": "...", "date": "...", "validUpto": "...", "status": "generated" }
}
```
> `ewayBill` is `null` if e-way bill generation was not triggered.

### DELETE `/bills/:id` — Cancel Bill:
```json
{ "reason": "Order cancelled by customer" }
```

### GET `/bills/:id/pdf` — Query Params:
| Param | Type | Values |
|-------|------|--------|
| `copy` | string | `Original` (default), `Duplicate`, `Triplicate` |

**Response:** Binary PDF (`application/pdf`)

### GET `/bills/export/csv` and `/bills/export/excel` — Query Params:
| Param | Type | Description |
|-------|------|-------------|
| `status` | string | Filter by status |
| `startDate` | ISO date | From date |
| `endDate` | ISO date | To date |

**Response:** File download (`text/csv` or `application/vnd.ms-excel`)

### GET `/bills/dashboard` — Response:
```json
{
  "success": true,
  "data": {
    "today": { "sales": 100000, "count": 2 },
    "month": { "sales": 1500000, "count": 30 },
    "financialYear": {
      "sales": 12000000, "count": 240,
      "sgst": 540000, "cgst": 540000, "igst": 0
    },
    "totalBills": 245,
    "recentBills": [
      { "_id": "...", "billNumber": "INV/2024-25/240", "billDate": "...",
        "vendorDetails": { "companyName": "...", "gstin": "..." },
        "grandTotal": 590000, "status": "issued" }
    ]
  }
}
```

---

## 🔢 HSN Codes — `/api/hsn`

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/hsn` | List HSN codes (searchable) |
| `POST` | `/hsn` | Create HSN code |
| `PUT` | `/hsn/:id` | Update HSN code |
| `DELETE` | `/hsn/:id` | Delete HSN code |

### GET `/hsn` — Query Params: `search`, `page`, `limit`

### POST `/hsn` / PUT `/hsn/:id`:
```json
{
  "code": "7214",
  "description": "Other bars and rods of iron or non-alloy steel",
  "gstRate": 18
}
```

---

## 👥 Users — `/api/users`

> **Requires `teamOwner` role** on all endpoints.

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/users` | List all users in the team |
| `GET` | `/users/:id` | Get single user |
| `POST` | `/users` | Create a new user in the team |
| `PUT` | `/users/:id` | Update user |
| `DELETE` | `/users/:id` | Delete user |
| `POST` | `/users/:id/resend-invite` | Resend invite email (resets temp password) |

### GET `/users` — Response:
```json
{
  "success": true,
  "data": [{
    "_id": "...", "username": "operator1", "email": "op@company.com",
    "teamRole": "member", "isActive": true, "isApproved": true, "lastLogin": "..."
  }]
}
```

### POST `/users`:
```json
{
  "username": "operator1",
  "email": "op@company.com",
  "password": "password123",
  "teamRole": "member",
  "isActive": true
}
```
> `teamRole`: `"member"` or `"teamOwner"`

### PUT `/users/:id`:
```json
{
  "username": "operator1",
  "email": "op@company.com",
  "password": "newPassword",
  "teamRole": "member",
  "isActive": false
}
```
> Omit `password` to keep the existing password.

### POST `/users/:id/resend-invite`
No request body required.

**Response 200:**
```json
{ "success": true, "message": "Invite resent to op@company.com with a new temporary password." }
```
> Generates a **new temporary password**, updates the user's account, and re-sends the invite email with fresh credentials.  
> The user should change their password after logging in.

---

## 🛡️ Admin — `/api/admin`

> **Requires `teamOwner` role.** Used for approving/rejecting newly signed-up users.

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/admin/pending-users` | List users pending approval |
| `POST` | `/admin/approve/:id` | Approve a user (sets `isApproved=true`) |
| `POST` | `/admin/reject/:id` | Reject/delete a user |

---

## ⚡ E-Way Bill — `/api/ewayBill`

Internal integration with the NIC e-way bill API. The UI does not call these directly — they are triggered automatically during bill creation if enabled in server config.

---

## 🔑 Super Admin — `/api/super-admin`

> **Requires `appAdmin` role.** Platform-level administration for managing all teams and signup requests. All routes return `403` if the authenticated user's `role` is not `appAdmin`.

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `GET` | `/super-admin/teams` | ✅ + appAdmin | List all teams with member count and owner info |
| `GET` | `/super-admin/teams/count` | ✅ + appAdmin | Get total team count |
| `GET` | `/super-admin/signup-requests` | ✅ + appAdmin | List all signup requests (filterable by status) |
| `POST` | `/super-admin/signup-requests/:id/approve` | ✅ + appAdmin | Approve a signup request → sends approval email |
| `POST` | `/super-admin/signup-requests/:id/reject` | ✅ + appAdmin | Reject a signup request → sends rejection email |

### GET `/super-admin/teams` — Response:
```json
{
  "success": true,
  "data": [{
    "id": "...", "name": "A.S. Steel",
    "owner": { "username": "admin", "email": "admin@company.com" },
    "memberCount": 5,
    "createdAt": "2024-01-01T00:00:00Z",
    "updatedAt": "2024-06-01T00:00:00Z"
  }]
}
```

### GET `/super-admin/teams/count` — Response:
```json
{ "success": true, "data": { "count": 42 } }
```

### GET `/super-admin/signup-requests` — Query Params:
| Param | Type | Description |
|-------|------|-------------|
| `status` | string | Filter: `pending`, `approved`, or `rejected` |

**Response:**
```json
{
  "success": true,
  "data": [{
    "id": "...", "name": "John Doe", "email": "john@company.com",
    "requestedAt": "2024-06-01T00:00:00Z", "status": "pending",
    "rejectionReason": null, "reviewedBy": null, "reviewedAt": null
  }]
}
```

### POST `/super-admin/signup-requests/:id/approve`
No request body required.

**Response 200:**
```json
{ "success": true, "message": "Signup request approved successfully." }
```
> Sends a branded approval email to the applicant.

### POST `/super-admin/signup-requests/:id/reject`
```json
{ "reason": "Incomplete business details" }
```
> `reason` is optional. If provided, it is included in the rejection email.

**Response 200:**
```json
{ "success": true, "message": "Signup request rejected." }
```
**Response 400 (already processed):**
```json
{ "success": false, "message": "Request has already been approved." }
```

---

## 📝 Common Response Patterns

### Success:
```json
{ "success": true, "data": { ... }, "message": "Operation successful" }
```

### Error:
```json
{ "success": false, "message": "Descriptive error message" }
```

### HTTP Status Codes:
| Code | Meaning |
|------|---------|
| `200` | OK |
| `201` | Created |
| `400` | Bad Request (validation error) |
| `401` | Unauthorized (invalid/missing token, or account deactivated) |
| `403` | Forbidden (email not verified / not approved / insufficient role) |
| `404` | Not found |
| `500` | Internal server error |

---

## ⚠️ Missing UI API Methods

The following UI methods are called in `api/index.js` but have **no matching backend route**:

| UI Method | Called as | Status |
|-----------|-----------|--------|
| `billAPI.getPdf(id)` | `GET /bills/:id/pdf` | ✅ Exists |
| `billAPI.exportExcel(filters)` | `GET /bills/export/excel` | ✅ Exists |
| `billAPI.exportCSV(filters)` | `GET /bills/export/csv` | ✅ Exists |
| `billAPI.cancel(id, data)` | `POST /bills/:id/cancel` | ❌ **MISSING** — server uses `DELETE /bills/:id` for cancel |
| `billAPI.delete(id)` | `DELETE /bills/:id` | ⚠️ This hits cancel, not permanent delete. Use `DELETE /bills/:id/permanent` to permanently delete |

> **Fix needed in `api/index.js`:**
> ```js
> cancel: (id, data) => api.delete(`/bills/${id}`, { data }),    // soft cancel
> delete: (id) => api.delete(`/bills/${id}/permanent`),           // permanent delete
> getPdf: (id, copy = 'Original') => api.get(`/bills/${id}/pdf`, { params: { copy }, responseType: 'blob' }),
> exportExcel: (params) => api.get('/bills/export/excel', { params, responseType: 'blob' }),
> exportCSV: (params) => api.get('/bills/export/csv', { params, responseType: 'blob' }),
> ```

