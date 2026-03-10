import Vendor from '../models/Vendor.js';
import AuditLog from '../models/AuditLog.js';

// Get all vendors (with search and pagination) — team scoped
export const getVendors = async (ctx) => {
    const { page = 1, limit = 20, search, active } = ctx.query;

    const query = { team: ctx.state.team };

    if (search) {
        query.$or = [
            { companyName: { $regex: search, $options: 'i' } },
            { gstin: { $regex: search, $options: 'i' } }
        ];
    }

    if (active !== undefined) {
        query.isActive = active === 'true';
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const [vendors, total] = await Promise.all([
        Vendor.find(query)
            .sort({ companyName: 1 })
            .skip(skip)
            .limit(parseInt(limit)),
        Vendor.countDocuments(query)
    ]);

    ctx.body = {
        success: true,
        data: vendors,
        pagination: {
            page: parseInt(page),
            limit: parseInt(limit),
            total,
            pages: Math.ceil(total / parseInt(limit))
        }
    };
};

// Get vendor by ID — team scoped
export const getVendorById = async (ctx) => {
    const { id } = ctx.params;

    const vendor = await Vendor.findOne({ _id: id, team: ctx.state.team });

    if (!vendor) {
        ctx.status = 404;
        ctx.body = { success: false, message: 'Vendor not found' };
        return;
    }

    ctx.body = {
        success: true,
        data: vendor
    };
};

// Get vendor by GSTIN — team scoped
export const getVendorByGstin = async (ctx) => {
    const { gstin } = ctx.params;

    const vendor = await Vendor.findOne({ gstin: gstin.toUpperCase(), team: ctx.state.team });

    if (!vendor) {
        ctx.status = 404;
        ctx.body = { success: false, message: 'Vendor not found with this GSTIN' };
        return;
    }

    ctx.body = {
        success: true,
        data: vendor
    };
};

// Create vendor — team scoped
export const createVendor = async (ctx) => {
    const vendorData = ctx.request.body;
    vendorData.team = ctx.state.team;

    // Check if GSTIN already exists in this team
    const existing = await Vendor.findOne({ gstin: vendorData.gstin?.toUpperCase(), team: ctx.state.team });
    if (existing) {
        ctx.status = 400;
        ctx.body = { success: false, message: 'Vendor with this GSTIN already exists' };
        return;
    }

    const vendor = await Vendor.create(vendorData);

    // Audit log
    await AuditLog.create({
        userId: ctx.state.user._id,
        action: 'CREATE',
        entityType: 'Vendor',
        entityId: vendor._id,
        description: `Created vendor: ${vendor.companyName}`,
        newValue: vendor.toJSON()
    });

    ctx.status = 201;
    ctx.body = {
        success: true,
        message: 'Vendor created successfully',
        data: vendor
    };
};

// Update vendor — team scoped
export const updateVendor = async (ctx) => {
    const { id } = ctx.params;
    const updateData = ctx.request.body;

    const vendor = await Vendor.findOne({ _id: id, team: ctx.state.team });

    if (!vendor) {
        ctx.status = 404;
        ctx.body = { success: false, message: 'Vendor not found' };
        return;
    }

    const oldValue = vendor.toJSON();

    Object.assign(vendor, updateData);
    await vendor.save();

    // Audit log
    await AuditLog.create({
        userId: ctx.state.user._id,
        action: 'UPDATE',
        entityType: 'Vendor',
        entityId: vendor._id,
        description: `Updated vendor: ${vendor.companyName}`,
        oldValue,
        newValue: vendor.toJSON()
    });

    ctx.body = {
        success: true,
        message: 'Vendor updated successfully',
        data: vendor
    };
};

// Delete vendor (soft delete) — team scoped
export const deleteVendor = async (ctx) => {
    const { id } = ctx.params;

    const vendor = await Vendor.findOne({ _id: id, team: ctx.state.team });

    if (!vendor) {
        ctx.status = 404;
        ctx.body = { success: false, message: 'Vendor not found' };
        return;
    }

    vendor.isActive = false;
    await vendor.save();

    // Audit log
    await AuditLog.create({
        userId: ctx.state.user._id,
        action: 'DELETE',
        entityType: 'Vendor',
        entityId: vendor._id,
        description: `Deactivated vendor: ${vendor.companyName}`
    });

    ctx.body = {
        success: true,
        message: 'Vendor deactivated successfully'
    };
};
