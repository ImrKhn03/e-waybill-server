import mongoose from 'mongoose';

const companySchema = new mongoose.Schema({
    team: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Team',
        required: true,
        unique: true
    },
    name: {
        type: String,
        trim: true,
        default: ''
    },
    gstin: {
        type: String,
        trim: true,
        uppercase: true,
        default: ''
    },
    stateCode: {
        type: String,
        trim: true,
        default: ''
    },
    address: {
        type: String,
        trim: true,
        default: ''
    },
    phone: {
        type: String,
        trim: true,
        default: ''
    },
    pincode: {
        type: String,
        trim: true,
        default: ''
    },
    email: {
        type: String,
        trim: true,
        lowercase: true,
        default: ''
    }
}, {
    timestamps: true
});

const Company = mongoose.model('Company', companySchema);

export default Company;
