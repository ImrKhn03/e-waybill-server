import HSNCode from '../models/HSNCode.js';

// Get all HSN codes (with search) — team scoped
export const getHSNCodes = async (ctx) => {
    const { search, limit = 50 } = ctx.query;

    const query = { isActive: true };

    // HSN codes can be global or team-scoped
    // For now, keep them global (shared across teams)
    if (search) {
        query.$or = [
            { code: { $regex: search, $options: 'i' } },
            { description: { $regex: search, $options: 'i' } }
        ];
    }

    const codes = await HSNCode.find(query)
        .sort({ code: 1 })
        .limit(parseInt(limit));

    ctx.body = {
        success: true,
        data: codes
    };
};

// Create HSN code
export const createHSNCode = async (ctx) => {
    const hsnData = ctx.request.body;

    const existing = await HSNCode.findOne({ code: hsnData.code });
    if (existing) {
        ctx.status = 400;
        ctx.body = { success: false, message: 'HSN code already exists' };
        return;
    }

    const hsnCode = await HSNCode.create(hsnData);

    ctx.status = 201;
    ctx.body = {
        success: true,
        message: 'HSN code created successfully',
        data: hsnCode
    };
};

// Update HSN code
export const updateHSNCode = async (ctx) => {
    const { id } = ctx.params;
    const updateData = ctx.request.body;

    const hsnCode = await HSNCode.findByIdAndUpdate(id, updateData, { new: true });

    if (!hsnCode) {
        ctx.status = 404;
        ctx.body = { success: false, message: 'HSN code not found' };
        return;
    }

    ctx.body = {
        success: true,
        message: 'HSN code updated successfully',
        data: hsnCode
    };
};

// Delete HSN code
export const deleteHSNCode = async (ctx) => {
    const { id } = ctx.params;

    const hsnCode = await HSNCode.findByIdAndUpdate(id, { isActive: false }, { new: true });

    if (!hsnCode) {
        ctx.status = 404;
        ctx.body = { success: false, message: 'HSN code not found' };
        return;
    }

    ctx.body = {
        success: true,
        message: 'HSN code deleted successfully'
    };
};
