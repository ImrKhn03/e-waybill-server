import mongoose from 'mongoose';

// Bill Item Schema (embedded in Bill)
const billItemSchema = new mongoose.Schema({
    sno: {
        type: Number,
        required: true
    },
    description: {
        type: String,
        required: [true, 'Description is required'],
        trim: true
    },
    hsnSacCode: {
        type: String,
        trim: true
    },
    quantity: {
        type: Number,
        required: [true, 'Quantity is required'],
        min: 0
    },
    rate: {
        type: Number,
        required: [true, 'Rate is required'],
        min: 0
    },
    perUnit: {
        type: String,
        enum: ['Ton', 'MT', 'Kg', 'KG', 'Pcs', 'PCS', 'Nos', 'NOS', 'Mtr', 'MTR', 'Ltr', 'LTR', 'Box', 'Set', 'Bag', 'Unit'],
        default: 'Kg'
    },
    totalAmount: {
        type: Number,
        required: true
    }
});

// Main Bill Schema
const billSchema = new mongoose.Schema({
    team: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Team',
        required: true
    },
    billNumber: {
        type: String,
        required: [true, 'Bill number is required'],
        trim: true
    },
    billDate: {
        type: Date,
        required: [true, 'Bill date is required'],
        default: Date.now
    },
    financialYear: {
        type: String,
        required: true
    },

    // Vendor Details
    vendor: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Vendor'
    },
    vendorDetails: {
        companyName: String,
        gstin: String,
        address: String,
        state: String,
        stateCode: String
    },

    // Transport Details
    transportMode: {
        type: String,
        trim: true
    },
    vehicleNo: {
        type: String,
        trim: true
    },
    supplyDateTime: {
        type: Date
    },
    placeOfSupply: {
        type: String,
        trim: true
    },

    // Tax Details
    reverseCharge: {
        type: Boolean,
        default: false
    },

    // Line Items
    items: [billItemSchema],

    // Calculations
    subtotal: {
        type: Number,
        required: true,
        default: 0
    },
    sgstPercent: {
        type: Number,
        default: 9
    },
    sgstAmount: {
        type: Number,
        default: 0
    },
    cgstPercent: {
        type: Number,
        default: 9
    },
    cgstAmount: {
        type: Number,
        default: 0
    },
    igstPercent: {
        type: Number,
        default: 0
    },
    igstAmount: {
        type: Number,
        default: 0
    },
    freight: {
        type: Number,
        default: 0
    },
    grandTotal: {
        type: Number,
        required: true
    },

    // Amount in Words
    amountInWords: {
        type: String
    },
    taxInWords: {
        type: String
    },

    // Reference
    eReferenceNumber: {
        type: String,
        trim: true
    },

    // E-way Bill Details
    ewayBillNo: {
        type: String,
        trim: true,
        validate: {
            validator: function (v) {
                if (!v) return true; // Allow empty
                return /^\d{12}$/.test(v);
            },
            message: 'E-way bill number must be 12 digits'
        }
    },
    ewayBillDate: {
        type: Date
    },
    ewayBillValidUpto: {
        type: Date
    },
    ewayBillStatus: {
        type: String,
        enum: ['pending', 'generated', 'cancelled', 'failed'],
        default: 'pending'
    },
    ewayBillError: {
        type: String
    },

    // Additional Transport Details for E-way Bill
    transDistance: {
        type: Number,
        min: 0
    },
    transporterId: {
        type: String,
        trim: true
    },
    transporterName: {
        type: String,
        trim: true
    },
    transDocNo: {
        type: String,
        trim: true
    },
    transDocDate: {
        type: Date
    },

    // Status
    status: {
        type: String,
        enum: ['draft', 'issued', 'paid', 'partially_paid', 'cancelled'],
        default: 'issued'
    },

    // Terms & Conditions
    termsAndConditions: [{
        type: String
    }],

    // Audit
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },
    cancelledReason: {
        type: String
    }
}, {
    timestamps: true
});

// Indexes
billSchema.index({ billDate: -1 });
billSchema.index({ 'vendorDetails.gstin': 1 });
billSchema.index({ status: 1 });
billSchema.index({ ewayBillNo: 1 });
billSchema.index({ ewayBillStatus: 1 });

// Virtual for tax amount
billSchema.virtual('taxAmount').get(function () {
    return this.sgstAmount + this.cgstAmount + this.igstAmount;
});

const Bill = mongoose.model('Bill', billSchema);

export default Bill;
