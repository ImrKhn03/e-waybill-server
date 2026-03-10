import mongoose from 'mongoose';

const vendorSchema = new mongoose.Schema({
    team: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Team',
        required: true
    },
    gstin: {
        type: String,
        required: [true, 'GSTIN is required'],
        trim: true,
        uppercase: true,
        validate: {
            validator: function (v) {
                return /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/.test(v);
            },
            message: props => `${props.value} is not a valid GSTIN format!`
        }
    },
    companyName: {
        type: String,
        required: [true, 'Company name is required'],
        trim: true
    },
    address: {
        type: String,
        required: [true, 'Address is required'],
        trim: true
    },
    state: {
        type: String,
        required: [true, 'State is required'],
        trim: true
    },
    stateCode: {
        type: String,
        required: [true, 'State code is required'],
        trim: true,
        maxlength: 2,
        validate: {
            validator: function (v) {
                return /^\d{2}$/.test(v);
            },
            message: 'State code must be exactly 2 digits'
        }
    },
    pincode: {
        type: String,
        trim: true,
        match: [/^\d{6}$/, 'Please enter a valid 6-digit pincode']
    },
    contactPerson: {
        type: String,
        trim: true
    },
    phone: {
        type: String,
        trim: true
    },
    email: {
        type: String,
        trim: true,
        lowercase: true
    },
    isActive: {
        type: Boolean,
        default: true
    }
}, {
    timestamps: true
});

// Compound unique: gstin per team
vendorSchema.index({ gstin: 1, team: 1 }, { unique: true });
vendorSchema.index({ companyName: 'text', gstin: 'text' });

const Vendor = mongoose.model('Vendor', vendorSchema);

export default Vendor;
