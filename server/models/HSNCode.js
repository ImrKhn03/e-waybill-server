import mongoose from 'mongoose';

const hsnCodeSchema = new mongoose.Schema({
    code: {
        type: String,
        required: [true, 'HSN/SAC code is required'],
        unique: true,
        trim: true
    },
    description: {
        type: String,
        required: [true, 'Description is required'],
        trim: true
    },
    defaultGstRate: {
        type: Number,
        default: 18
    },
    isActive: {
        type: Boolean,
        default: true
    }
}, {
    timestamps: true
});

// Index for searching
hsnCodeSchema.index({ code: 'text', description: 'text' });

const HSNCode = mongoose.model('HSNCode', hsnCodeSchema);

export default HSNCode;
