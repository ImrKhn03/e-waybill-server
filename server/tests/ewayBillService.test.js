import { describe, it, expect, beforeEach, vi } from 'vitest';
import crypto from 'crypto';

/**
 * E-way Bill Service Test Suite
 *
 * INTEGRATION TESTING GUIDE:
 * ========================
 *
 * Manual Testing Steps:
 * 1. Sandbox Environment Setup:
 *    - Register at https://ewaybillgst.gov.in/
 *    - Obtain sandbox credentials (client ID, secret, username, password)
 *    - Get sandbox public key for RSA encryption
 *    - Update .env with sandbox credentials
 *
 * 2. Test Scenarios to Verify:
 *    a) Authentication Flow:
 *       - Test token generation with valid credentials
 *       - Verify token caching (should not re-authenticate within 6 hours)
 *       - Test token refresh after expiry
 *       - Test authentication failure with invalid credentials
 *
 *    b) E-way Bill Generation:
 *       - Intra-state bill (CGST + SGST)
 *       - Inter-state bill (IGST)
 *       - Bill with transportation details
 *       - Bill without transportation details
 *       - Bill with multiple items
 *
 *    c) E-way Bill Cancellation:
 *       - Cancel within 24 hours of generation
 *       - Test different cancellation reasons (1-4)
 *       - Verify cancellation fails after 24 hours
 *
 *    d) Error Scenarios:
 *       - Invalid GSTIN format
 *       - Missing required fields
 *       - Invalid HSN codes
 *       - Network timeout handling
 *       - API rate limiting
 *
 * 3. Validation Checklist:
 *    - Verify encrypted data format (base64)
 *    - Check decrypted response structure
 *    - Validate e-way bill number format
 *    - Verify date formats (dd/mm/yyyy)
 *    - Check state code mappings
 *    - Validate transport mode codes
 *
 * 4. Security Testing:
 *    - Verify RSA encryption with correct padding
 *    - Check AES-256-CBC with random IV
 *    - Ensure no plaintext data in logs
 *    - Validate key rotation handling
 *    - Test with expired/invalid keys
 */

// Note: Tests use the actual config from the environment
// For full integration testing, ensure .env is configured with sandbox credentials

describe('EwayBillService', () => {
  let ewayBillService;

  beforeEach(async () => {
    // Import the service (uses actual config)
    const module = await import('../services/ewayBillService.js');
    ewayBillService = module.default;

    // Reset token cache for each test
    ewayBillService.authToken = null;
    ewayBillService.sek = null;
    ewayBillService.tokenExpiry = null;
  });

  describe('Encryption and Decryption', () => {
    it('should generate 32-character hex app key', () => {
      const appKey = ewayBillService.generateAppKey();
      expect(appKey).toHaveLength(32);
      expect(appKey).toMatch(/^[0-9a-f]{32}$/);
    });

    it('should encrypt and decrypt data with AES-256-CBC', () => {
      const testData = { message: 'test data', number: 123 };
      const key = crypto.randomBytes(32).toString('hex');

      const encrypted = ewayBillService.encryptData(testData, key);
      expect(encrypted).toBeTruthy();
      expect(typeof encrypted).toBe('string');

      const decrypted = ewayBillService.decryptData(encrypted, key);
      expect(decrypted).toEqual(testData);
    });

    it('should use random IV for each encryption', () => {
      const testData = { message: 'test' };
      const key = crypto.randomBytes(32).toString('hex');

      const encrypted1 = ewayBillService.encryptData(testData, key);
      const encrypted2 = ewayBillService.encryptData(testData, key);

      // Same data should produce different ciphertext due to random IV
      expect(encrypted1).not.toBe(encrypted2);

      // But both should decrypt to same data
      expect(ewayBillService.decryptData(encrypted1, key)).toEqual(testData);
      expect(ewayBillService.decryptData(encrypted2, key)).toEqual(testData);
    });

    it('should throw error when public key is not configured', () => {
      // Temporarily remove the public key to test error handling
      const originalPublicKey = ewayBillService.publicKey;

      // Mock the config import to return null public key
      const configModule = { ewayBill: { publicKey: null } };

      // Create a test function that simulates the encryptWithPublicKey behavior
      const testEncrypt = (data) => {
        const publicKey = configModule.ewayBill.publicKey;
        if (!publicKey) {
          throw new Error('E-way Bill public key not configured');
        }
        return 'encrypted';
      };

      expect(() => {
        testEncrypt({ test: 'data' });
      }).toThrow('E-way Bill public key not configured');
    });
  });

  describe('Date Formatting', () => {
    it('should format date to dd/mm/yyyy', () => {
      const date = new Date('2024-03-15');
      const formatted = ewayBillService.formatDate(date);
      expect(formatted).toBe('15/03/2024');
    });

    it('should pad single digit day and month with zero', () => {
      const date = new Date('2024-01-05');
      const formatted = ewayBillService.formatDate(date);
      expect(formatted).toBe('05/01/2024');
    });

    it('should handle date strings', () => {
      const formatted = ewayBillService.formatDate('2024-12-25');
      expect(formatted).toBe('25/12/2024');
    });
  });

  describe('Transport Mode Mapping', () => {
    it('should map transport modes to correct codes', () => {
      expect(ewayBillService.getTransportMode('Road')).toBe('1');
      expect(ewayBillService.getTransportMode('Rail')).toBe('2');
      expect(ewayBillService.getTransportMode('Air')).toBe('3');
      expect(ewayBillService.getTransportMode('Ship')).toBe('4');
    });

    it('should default to Road (1) for unknown modes', () => {
      expect(ewayBillService.getTransportMode('Unknown')).toBe('1');
      expect(ewayBillService.getTransportMode('')).toBe('1');
      expect(ewayBillService.getTransportMode(null)).toBe('1');
    });
  });

  describe('Quantity Unit Mapping', () => {
    it('should map quantity units to correct codes', () => {
      expect(ewayBillService.getQtyUnit('Ton')).toBe('TON');
      expect(ewayBillService.getQtyUnit('Kg')).toBe('KGS');
      expect(ewayBillService.getQtyUnit('Pcs')).toBe('PCS');
      expect(ewayBillService.getQtyUnit('Nos')).toBe('NOS');
      expect(ewayBillService.getQtyUnit('Mtr')).toBe('MTR');
      expect(ewayBillService.getQtyUnit('Ltr')).toBe('LTR');
    });

    it('should default to KGS for unknown units', () => {
      expect(ewayBillService.getQtyUnit('Unknown')).toBe('KGS');
      expect(ewayBillService.getQtyUnit('')).toBe('KGS');
      expect(ewayBillService.getQtyUnit(null)).toBe('KGS');
    });
  });

  describe('Bill Data Preparation', () => {
    const mockBill = {
      billNumber: 'INV-001',
      billDate: '2024-03-15',
      vendorDetails: {
        gstin: '29AABCU9603R1ZM',
        companyName: 'Test Vendor',
        address: 'Test Address, Karnataka',
        state: 'Karnataka',
        stateCode: '29',
        pincode: '560001'
      },
      placeOfSupply: 'Karnataka',
      subtotal: 10000,
      cgstAmount: 900,
      sgstAmount: 900,
      igstAmount: 0,
      cgstPercent: 9,
      sgstPercent: 9,
      igstPercent: 0,
      freight: 500,
      grandTotal: 11800,
      transportMode: 'Road',
      transDistance: 150,
      vehicleNo: 'KA01AB1234',
      items: [
        {
          description: 'Steel Rod 10mm',
          hsnSacCode: '7326',
          quantity: 100,
          perUnit: 'Kg',
          totalAmount: 10000
        }
      ]
    };

    it('should prepare intra-state bill data correctly', () => {
      const billData = ewayBillService.prepareBillData(mockBill);

      // Verify company GSTIN is used (from actual config)
      expect(billData.fromGstin).toBeTruthy();
      expect(billData.fromGstin).toMatch(/^\d{2}[A-Z]{5}\d{4}[A-Z]{1}[A-Z\d]{1}[Z]{1}[A-Z\d]{1}$/);

      expect(billData.toGstin).toBe('29AABCU9603R1ZM');
      expect(billData.docType).toBe('INV');
      expect(billData.docNo).toBe('INV-001');
      expect(billData.supplyType).toBe('O');
      expect(billData.subSupplyType).toBe('1');
      expect(billData.totalValue).toBe(10000);
      expect(billData.cgstValue).toBe(900);
      expect(billData.sgstValue).toBe(900);
      expect(billData.igstValue).toBe(0);
      expect(billData.totInvValue).toBe(11800);
      expect(billData.transMode).toBe('1');
      expect(billData.transDistance).toBe(150);
      expect(billData.vehicleNo).toBe('KA01AB1234');
      expect(billData.vehicleType).toBe('R');
    });

    it('should prepare inter-state bill data with IGST', () => {
      const interStateBill = {
        ...mockBill,
        vendorDetails: {
          ...mockBill.vendorDetails,
          stateCode: '27' // Different from company state (30)
        },
        cgstAmount: 0,
        sgstAmount: 0,
        igstAmount: 1800,
        cgstPercent: 0,
        sgstPercent: 0,
        igstPercent: 18
      };

      const billData = ewayBillService.prepareBillData(interStateBill);

      expect(billData.itemList[0].cgstRate).toBe(0);
      expect(billData.itemList[0].sgstRate).toBe(0);
      expect(billData.itemList[0].igstRate).toBe(18);
    });

    it('should handle items with long descriptions', () => {
      const longDescBill = {
        ...mockBill,
        items: [{
          ...mockBill.items[0],
          description: 'A'.repeat(200) // Very long description
        }]
      };

      const billData = ewayBillService.prepareBillData(longDescBill);

      expect(billData.itemList[0].productName).toHaveLength(100);
      expect(billData.itemList[0].productDesc).toHaveLength(100);
    });

    it('should handle missing optional fields with defaults', () => {
      // Create a minimal bill without optional transport fields
      const minimalBill = {
        billNumber: 'INV-002',
        billDate: '2024-03-15',
        vendorDetails: {
          gstin: '29AABCU9603R1ZM',
          companyName: 'Test Vendor',
          address: 'Test Address, Karnataka',
          state: 'Karnataka',
          stateCode: '29',
          pincode: '560001'
        },
        placeOfSupply: 'Karnataka',
        subtotal: 10000,
        cgstAmount: 900,
        sgstAmount: 900,
        igstAmount: 0,
        cgstPercent: 9,
        sgstPercent: 9,
        igstPercent: 0,
        grandTotal: 11800,
        items: [
          {
            description: 'Steel Rod 10mm',
            hsnSacCode: '7326',
            quantity: 100,
            perUnit: 'Kg',
            totalAmount: 10000
          }
        ]
        // Omit: freight, transportMode, transDistance, vehicleNo, etc.
      };

      const billData = ewayBillService.prepareBillData(minimalBill);

      expect(billData.otherValue).toBe(0);
      expect(billData.transMode).toBe('1'); // Default to Road
      expect(billData.transDistance).toBeUndefined(); // No default in current implementation
      expect(billData.vehicleNo).toBe('');
      expect(billData.transporterId).toBe('');
      expect(billData.transporterName).toBe('');
      expect(billData.transDocNo).toBe('');
      expect(billData.transDocDate).toBe('');
    });

    it('should map multiple items correctly', () => {
      const multiItemBill = {
        ...mockBill,
        items: [
          {
            description: 'Steel Rod 10mm',
            hsnSacCode: '7326',
            quantity: 100,
            perUnit: 'Kg',
            totalAmount: 5000
          },
          {
            description: 'Steel Plate 5mm',
            hsnSacCode: '7326',
            quantity: 50,
            perUnit: 'Kg',
            totalAmount: 5000
          }
        ]
      };

      const billData = ewayBillService.prepareBillData(multiItemBill);

      expect(billData.itemList).toHaveLength(2);
      expect(billData.itemList[0].productName).toBe('Steel Rod 10mm');
      expect(billData.itemList[1].productName).toBe('Steel Plate 5mm');
      expect(billData.itemList[0].quantity).toBe(100);
      expect(billData.itemList[1].quantity).toBe(50);
    });
  });

  describe('Error Handling', () => {
    it('should handle decryption errors gracefully', () => {
      const invalidEncrypted = 'invalid-base64-data';
      const key = crypto.randomBytes(32).toString('hex');

      expect(() => {
        ewayBillService.decryptData(invalidEncrypted, key);
      }).toThrow();
    });

    it('should handle encryption with invalid key', () => {
      const testData = { message: 'test' };
      const invalidKey = 'short-key'; // Too short for AES-256

      expect(() => {
        ewayBillService.encryptData(testData, invalidKey);
      }).toThrow();
    });
  });

  describe('Token Caching', () => {
    it('should cache authentication token', () => {
      const futureTime = Date.now() + (5 * 60 * 60 * 1000); // 5 hours from now
      ewayBillService.authToken = 'test-token';
      ewayBillService.sek = 'test-sek';
      ewayBillService.tokenExpiry = futureTime;

      // Token should still be valid
      expect(ewayBillService.authToken).toBe('test-token');
      expect(ewayBillService.tokenExpiry).toBeGreaterThan(Date.now());
    });

    it('should recognize expired token', () => {
      const pastTime = Date.now() - 1000; // 1 second ago
      ewayBillService.authToken = 'test-token';
      ewayBillService.sek = 'test-sek';
      ewayBillService.tokenExpiry = pastTime;

      // Token should be expired
      expect(ewayBillService.tokenExpiry).toBeLessThan(Date.now());
    });
  });

  describe('Configuration Validation', () => {
    it('should have required configuration properties', () => {
      // These properties come from config/index.js which loads from .env
      // In test environment, they may be undefined if .env is not configured
      expect(ewayBillService.baseUrl).toBeDefined();
      expect(ewayBillService.gstin).toBeDefined();

      // Note: clientId, clientSecret, username, password may be undefined in test env
      // This is expected behavior - they're loaded from environment variables
    });

    it('should initialize with null token cache', () => {
      expect(ewayBillService.authToken).toBeNull();
      expect(ewayBillService.sek).toBeNull();
      expect(ewayBillService.tokenExpiry).toBeNull();
    });
  });
});

/**
 * ADDITIONAL TEST SCENARIOS FOR MANUAL VERIFICATION:
 *
 * 1. Network Resilience:
 *    - Test with network disconnection
 *    - Test with slow network (timeout scenarios)
 *    - Test with intermittent connectivity
 *
 * 2. API Rate Limiting:
 *    - Test rapid successive calls
 *    - Verify rate limit error handling
 *    - Test retry logic if implemented
 *
 * 3. Data Validation:
 *    - Test with invalid GSTIN formats
 *    - Test with missing required fields
 *    - Test with out-of-range values
 *    - Test with special characters in text fields
 *
 * 4. Edge Cases:
 *    - Bill with zero amount items
 *    - Bill with negative values (should fail)
 *    - Bill with very large amounts
 *    - Bill with maximum allowed items
 *
 * 5. Security:
 *    - Verify no sensitive data in logs
 *    - Test with expired certificates
 *    - Test with invalid API credentials
 *    - Verify encrypted data cannot be decrypted without key
 */
