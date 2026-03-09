# E-way Bill Integration

## Overview
The A.S. STEEL billing system now supports automatic e-way bill generation through integration with the Government of India's E-way Bill API (v1.03).

## Features

### Automatic Generation
- E-way bills are automatically generated when creating bills above a configured threshold (default: ₹50,000)
- Configurable via environment variables
- Can be enabled/disabled per environment

### Manual Generation
- Generate e-way bills for existing bills via API endpoint
- Useful for bills created before e-way bill integration

### Cancellation
- Cancel e-way bills when bills are cancelled
- Automatic cancellation when bill status changes to 'cancelled'
- Manual cancellation via API endpoint

## Configuration

### Environment Variables

Add these to your `.env` file:

```bash
# Enable/disable e-way bill generation
EWAY_BILL_ENABLED=true

# Auto-generate on bill creation
EWAY_BILL_AUTO_GENERATE=true

# Minimum amount threshold (in rupees)
EWAY_BILL_MIN_AMOUNT=50000

# API Configuration
EWAY_BILL_BASE_URL=https://api.ewaybillgst.gov.in
EWAY_BILL_CLIENT_ID=your-client-id
EWAY_BILL_CLIENT_SECRET=your-client-secret
EWAY_BILL_USERNAME=your-username
EWAY_BILL_PASSWORD=your-password
```

### Getting API Credentials

1. Register on the E-way Bill portal: https://ewaybillgst.gov.in/
2. Navigate to API Registration section
3. Generate API credentials (Client ID and Client Secret)
4. Use your portal username and password for authentication

## API Endpoints

### Generate E-way Bill
```http
POST /api/bills/:id/eway-bill
Authorization: Bearer <jwt-token>
```

**Response:**
```json
{
  "success": true,
  "message": "E-way bill generated successfully",
  "data": {
    "ewayBillNo": "391001234567",
    "ewayBillDate": "2026-03-08T10:30:00.000Z",
    "validUpto": "2026-03-15T23:59:59.000Z",
    "status": "generated"
  }
}
```

### Cancel E-way Bill
```http
DELETE /api/bills/:id/eway-bill
Authorization: Bearer <jwt-token>
Content-Type: application/json

{
  "reason": "2",
  "remarks": "Duplicate entry"
}
```

**Cancellation Reason Codes:**
- `1` - Wrong entry
- `2` - Duplicate
- `3` - Order cancelled
- `4` - Others

## Bill Model Updates

New fields added to the Bill schema:

```javascript
{
  // E-way Bill Details
  ewayBillNo: String,
  ewayBillDate: Date,
  ewayBillValidUpto: Date,
  ewayBillStatus: String, // 'pending', 'generated', 'cancelled', 'failed'
  ewayBillError: String,

  // Transport Details
  transDistance: Number,
  transporterId: String,
  transporterName: String,
  transDocNo: String,
  transDocDate: Date
}
```

## Vendor Model Updates

Added pincode field for e-way bill generation:

```javascript
{
  pincode: String // 6-digit pincode
}
```

## Workflow

### Automatic Generation (on Bill Creation)

1. User creates a bill via `POST /api/bills`
2. System calculates grand total
3. If `EWAY_BILL_ENABLED=true` and `EWAY_BILL_AUTO_GENERATE=true` and `grandTotal >= EWAY_BILL_MIN_AMOUNT`:
   - System authenticates with E-way Bill API
   - Generates e-way bill with bill details
   - Updates bill with e-way bill number and validity
4. Bill is created with e-way bill details in response

### Manual Generation

1. User calls `POST /api/bills/:id/eway-bill`
2. System validates bill status
3. Generates e-way bill if not already generated
4. Returns e-way bill details

### Cancellation

1. When bill is cancelled via `DELETE /api/bills/:id`:
   - System automatically cancels associated e-way bill
2. Manual cancellation via `DELETE /api/bills/:id/eway-bill`

## Data Mapping

### Bill to E-way Bill Mapping

| Bill Field | E-way Bill Field | Notes |
|------------|------------------|-------|
| billNumber | docNo | Invoice number |
| billDate | docDate | Format: dd/mm/yyyy |
| vendorDetails.gstin | toGstin | Recipient GSTIN |
| vendorDetails.companyName | toTrdName | Recipient name |
| vendorDetails.address | toAddr1 | Recipient address |
| vendorDetails.stateCode | toStateCode | Recipient state |
| subtotal | totalValue | Taxable value |
| sgstAmount | sgstValue | SGST amount |
| cgstAmount | cgstValue | CGST amount |
| igstAmount | igstValue | IGST amount |
| grandTotal | totInvValue | Total invoice value |
| items | itemList | Line items with HSN codes |

## Error Handling

### Failed Generation

If e-way bill generation fails:
- Bill is still created successfully
- `ewayBillStatus` is set to `'failed'`
- Error message is stored in `ewayBillError`
- User can retry via manual generation endpoint

### Common Errors

1. **Authentication Failed**: Check credentials in `.env`
2. **Invalid GSTIN**: Verify vendor GSTIN format
3. **Distance Validation**: Ensure transport distance is reasonable
4. **Duplicate Document**: E-way bill already exists for this invoice number
5. **Date Validation**: Bill date must be within 180 days

## Security

- API credentials are encrypted during transmission
- Session encryption key (SEK) is used for data encryption
- Auth tokens expire after 6 hours
- Tokens are cached and reused within validity period

## Testing

### Development Mode

Set `EWAY_BILL_ENABLED=false` during development to skip e-way bill generation.

### Sandbox Testing

Use E-way Bill sandbox environment for testing:
```bash
EWAY_BILL_BASE_URL=https://sandbox.ewaybillgst.gov.in
```

## Compliance

- Follows E-way Bill API v1.03 specifications
- Validates tax rates per GST rules
- Enforces intra-state (SGST+CGST) and inter-state (IGST) rules
- Maximum 250 items per e-way bill
- Document date validation (≤180 days)

## Monitoring

Check e-way bill status in bill details:
```javascript
{
  "ewayBillNo": "391001234567",
  "ewayBillStatus": "generated", // or 'pending', 'failed', 'cancelled'
  "ewayBillDate": "2026-03-08",
  "ewayBillValidUpto": "2026-03-15",
  "ewayBillError": null
}
```

## Support

For E-way Bill API issues:
- Documentation: https://docs.ewaybillgst.gov.in/apidocs/
- Support: https://ewaybillgst.gov.in/

For integration issues:
- Check application logs for detailed error messages
- Verify API credentials and network connectivity
- Ensure vendor data includes all required fields (GSTIN, pincode, state code)
