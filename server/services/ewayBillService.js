import crypto from 'crypto';
import config from '../config/index.js';

class EwayBillService {
    constructor() {
        this.baseUrl = config.ewayBill.baseUrl;
        this.clientId = config.ewayBill.clientId;
        this.clientSecret = config.ewayBill.clientSecret;
        this.username = config.ewayBill.username;
        this.password = config.ewayBill.password;

        // Token cache
        this.authToken = null;
        this.sek = null;
        this.tokenExpiry = null;
        this.authPromise = null;
    }

    /**
     * Encrypt data with RSA public key (for initial authentication)
     */
    encryptWithPublicKey(data) {
        const publicKey = config.ewayBill.publicKey;
        if (!publicKey) {
            throw new Error('E-way Bill public key not configured');
        }
        const buffer = Buffer.from(JSON.stringify(data), 'utf8');
        const encrypted = crypto.publicEncrypt(
            {
                key: publicKey,
                padding: crypto.constants.RSA_PKCS1_PADDING
            },
            buffer
        );
        return encrypted.toString('base64');
    }

    /**
     * Encrypt data using AES-256-CBC with random IV
     */
    encryptData(data, key) {
        const iv = crypto.randomBytes(16);
        const cipher = crypto.createCipheriv('aes-256-cbc', Buffer.from(key, 'hex'), iv);
        let encrypted = cipher.update(JSON.stringify(data), 'utf8', 'base64');
        encrypted += cipher.final('base64');
        // Prepend IV to encrypted data
        return Buffer.concat([iv, Buffer.from(encrypted, 'base64')]).toString('base64');
    }

    /**
     * Decrypt response data using AES-256-CBC
     */
    decryptData(encryptedData, key) {
        const buffer = Buffer.from(encryptedData, 'base64');
        const iv = buffer.slice(0, 16);
        const encrypted = buffer.slice(16);
        const decipher = crypto.createDecipheriv('aes-256-cbc', Buffer.from(key, 'hex'), iv);
        let decrypted = decipher.update(encrypted, 'base64', 'utf8');
        decrypted += decipher.final('utf8');
        return JSON.parse(decrypted);
    }

    /**
     * Generate random 32-character app key
     */
    generateAppKey() {
        return crypto.randomBytes(16).toString('hex');
    }

    /**
     * Make API call with error handling and timeout
     */
    async makeApiCall(url, options) {
        try {
            const response = await fetch(url, {
                ...options,
                signal: AbortSignal.timeout(30000)
            });

            if (!response.ok) {
                throw new Error(`HTTP ${response.status}: ${response.statusText}`);
            }

            const contentType = response.headers.get('content-type');
            if (!contentType || !contentType.includes('application/json')) {
                throw new Error('Invalid response format: expected JSON');
            }

            return await response.json();
        } catch (error) {
            if (error instanceof TypeError) {
                throw new Error('Network error: Unable to reach E-way Bill API');
            }
            if (error.name === 'AbortError') {
                throw new Error('Request timeout: E-way Bill API did not respond');
            }
            throw error;
        }
    }

    /**
     * Validate bill data before generating e-way bill
     */
    validateBillData(bill) {
        const errors = [];

        // Validate vendor details
        if (!bill.vendorDetails?.gstin) {
            errors.push('Vendor GSTIN is required');
        }
        if (!bill.vendorDetails?.pincode) {
            errors.push('Vendor pincode is required');
        }
        if (!bill.vendorDetails?.address) {
            errors.push('Vendor address is required');
        }
        if (!bill.vendorDetails?.stateCode) {
            errors.push('Vendor state code is required');
        }

        // Validate items
        if (!bill.items || bill.items.length === 0) {
            errors.push('At least one item is required');
        } else if (bill.items.length > 250) {
            errors.push('Maximum 250 items allowed per e-way bill');
        } else {
            bill.items.forEach((item, index) => {
                if (!item.hsnSacCode) {
                    errors.push(`Item ${index + 1}: HSN/SAC code is required`);
                }
                if (!item.description) {
                    errors.push(`Item ${index + 1}: Description is required`);
                }
            });
        }

        // Validate vehicle number format if provided
        if (bill.vehicleNo && !/^[A-Z0-9]{7,15}$/.test(bill.vehicleNo)) {
            errors.push('Vehicle number must be 7-15 alphanumeric characters');
        }

        if (errors.length > 0) {
            throw new Error(`E-way bill validation failed:\n${errors.join('\n')}`);
        }
    }

    /**
     * Authenticate and get auth token
     */
    async authenticate() {
        // Check if token is still valid (with 5 min buffer)
        if (this.authToken && this.tokenExpiry && Date.now() < this.tokenExpiry - 300000) {
            console.log('[EwayBill] Using cached auth token');
            return { authToken: this.authToken, sek: this.sek };
        }

        // Implement promise lock to prevent concurrent authentication
        if (this.authPromise) {
            console.log('[EwayBill] Waiting for ongoing authentication');
            return this.authPromise;
        }

        this.authPromise = this._doAuthenticate();

        try {
            const result = await this.authPromise;
            return result;
        } finally {
            this.authPromise = null;
        }
    }

    /**
     * Perform actual authentication
     */
    async _doAuthenticate() {
        console.log('[EwayBill] Starting authentication');

        const appKey = this.generateAppKey();

        const authData = {
            action: 'ACCESSTOKEN',
            username: this.username,
            password: this.password,
            app_key: appKey
        };

        // Encrypt with RSA public key for initial authentication
        const encryptedData = this.encryptWithPublicKey(authData);

        const result = await this.makeApiCall(`${this.baseUrl}/auth/`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'client-id': this.clientId,
                'client-secret': this.clientSecret,
                'gstin': company.gstin
            },
            body: JSON.stringify({
                data: encryptedData
            })
        });

        if (result.status === '0') {
            throw new Error(`E-way bill authentication failed: ${JSON.stringify(result.error)}`);
        }

        this.authToken = result.authtoken;
        this.sek = result.sek;
        this.tokenExpiry = Date.now() + (6 * 60 * 60 * 1000); // 6 hours

        console.log('[EwayBill] Authentication successful');

        return { authToken: this.authToken, sek: this.sek };
    }

    /**
     * Generate e-way bill
     */
    async generateEwayBill(billData, company) {
        console.log('[EwayBill] Starting e-way bill generation for bill:', billData.billNumber);

        if (!company || !company.gstin) {
            throw new Error('Company details with GSTIN are required for e-way bill generation');
        }

        // Validate bill data first
        this.validateBillData(billData);

        // Authenticate first
        const { authToken, sek } = await this.authenticate();

        // Prepare e-way bill data
        console.log('[EwayBill] Preparing bill data');
        const ewayBillData = this.prepareBillData(billData, company);

        // Encrypt data with SEK
        const encryptedData = this.encryptData(ewayBillData, sek);

        const result = await this.makeApiCall(`${this.baseUrl}/ewayapi/`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'client-id': this.clientId,
                'client-secret': this.clientSecret,
                'gstin': this.gstin,
                'authtoken': authToken
            },
            body: JSON.stringify({
                action: 'GENEWAYBILL',
                data: encryptedData
            })
        });

        if (result.status === '0') {
            throw new Error(`E-way bill generation failed: ${JSON.stringify(result.error)}`);
        }

        // Decrypt response
        const decryptedData = this.decryptData(result.data, sek);

        console.log('[EwayBill] E-way bill generated successfully:', decryptedData.ewayBillNo);

        return {
            ewayBillNo: decryptedData.ewayBillNo,
            ewayBillDate: decryptedData.ewayBillDate,
            validUpto: decryptedData.validUpto
        };
    }

    /**
     * Prepare bill data for e-way bill API
     */
    prepareBillData(bill, company) {
        const isInterState = bill.vendorDetails.stateCode !== company.stateCode;

        return {
            // Supplier (Company) details
            fromGstin: company.gstin,
            fromTrdName: company.name,
            fromAddr1: (company.address || '').substring(0, 120),
            fromAddr2: '',
            fromPlace: bill.placeOfSupply || 'Goa',
            fromPincode: company.pincode || '',
            fromStateCode: company.stateCode,
            actFromStateCode: company.stateCode,

            // Recipient (Vendor) details
            toGstin: bill.vendorDetails.gstin,
            toTrdName: bill.vendorDetails.companyName,
            toAddr1: bill.vendorDetails.address.substring(0, 120),
            toAddr2: '',
            toPlace: bill.vendorDetails.state,
            toPincode: bill.vendorDetails.pincode,
            toStateCode: bill.vendorDetails.stateCode,
            actToStateCode: bill.vendorDetails.stateCode,

            // Document details
            docType: 'INV',
            docNo: bill.billNumber,
            docDate: this.formatDate(bill.billDate),

            // Supply type - Always 'O' (Outward) for sales
            supplyType: 'O', // O=Outward (sales from company to customer)
            subSupplyType: '1', // Supply

            // Financial details
            totalValue: bill.subtotal,
            cgstValue: bill.cgstAmount || 0,
            sgstValue: bill.sgstAmount || 0,
            igstValue: bill.igstAmount || 0,
            cessValue: 0,
            cessNonAdvolValue: 0,
            otherValue: bill.freight || 0,
            totInvValue: bill.grandTotal,

            // Transportation details
            transMode: this.getTransportMode(bill.transportMode),
            transDistance: bill.transDistance,
            vehicleNo: bill.vehicleNo || '',
            vehicleType: 'R', // R=Regular, O=Over Dimensional Cargo
            transporterId: bill.transporterId || '',
            transporterName: bill.transporterName || '',
            transDocNo: bill.transDocNo || '',
            transDocDate: bill.transDocDate ? this.formatDate(bill.transDocDate) : '',

            // Items
            itemList: bill.items.map(item => ({
                productName: item.description.substring(0, 100),
                productDesc: item.description.substring(0, 100),
                hsnCode: item.hsnSacCode,
                quantity: item.quantity,
                qtyUnit: this.getQtyUnit(item.perUnit),
                taxableAmount: item.totalAmount,
                cgstRate: isInterState ? 0 : (bill.cgstPercent || 0),
                sgstRate: isInterState ? 0 : (bill.sgstPercent || 0),
                igstRate: isInterState ? (bill.igstPercent || 0) : 0,
                cessRate: 0
            }))
        };
    }

    /**
     * Format date to dd/mm/yyyy
     */
    formatDate(date) {
        const d = new Date(date);
        const day = String(d.getDate()).padStart(2, '0');
        const month = String(d.getMonth() + 1).padStart(2, '0');
        const year = d.getFullYear();
        return `${day}/${month}/${year}`;
    }

    /**
     * Get transport mode code
     */
    getTransportMode(mode) {
        const modes = {
            'Road': '1',
            'Rail': '2',
            'Air': '3',
            'Ship': '4'
        };
        return modes[mode] || '1';
    }

    /**
     * Get quantity unit code
     */
    getQtyUnit(unit) {
        const units = {
            'Ton': 'TON',
            'Kg': 'KGS',
            'Pcs': 'PCS',
            'Nos': 'NOS',
            'Mtr': 'MTR',
            'Ltr': 'LTR'
        };
        return units[unit] || 'KGS';
    }

    /**
     * Cancel e-way bill
     */
    async cancelEwayBill(ewayBillNo, cancelReason, cancelRemarks) {
        console.log('[EwayBill] Starting e-way bill cancellation:', ewayBillNo);

        const { authToken, sek } = await this.authenticate();

        const cancelData = {
            ewbNo: ewayBillNo,
            cancelRsnCode: cancelReason, // 1-Wrong entry, 2-Duplicate, 3-Order cancelled, 4-Others
            cancelRmrk: cancelRemarks
        };

        const encryptedData = this.encryptData(cancelData, sek);

        const result = await this.makeApiCall(`${this.baseUrl}/ewayapi/`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'client-id': this.clientId,
                'client-secret': this.clientSecret,
                'gstin': company?.gstin || '',
                'authtoken': authToken
            },
            body: JSON.stringify({
                action: 'CANEWB',
                data: encryptedData
            })
        });

        if (result.status === '0') {
            throw new Error(`E-way bill cancellation failed: ${JSON.stringify(result.error)}`);
        }

        console.log('[EwayBill] E-way bill cancelled successfully');

        return { success: true, cancelDate: result.cancelDate };
    }
}

export default new EwayBillService();
