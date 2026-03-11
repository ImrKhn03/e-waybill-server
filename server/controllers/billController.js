import Bill from '../models/Bill.js';
import Vendor from '../models/Vendor.js';
import Company from '../models/Company.js';
import AuditLog from '../models/AuditLog.js';
import { generateBillNumber, getFinancialYear } from '../services/billNumberService.js';
import numberToWords from '../services/numberToWords.js';
import ewayBillService from '../services/ewayBillService.js';
import config from '../config/index.js';
import { sanitizeErrorForClient } from '../utils/errorHandler.js';

// Get all bills with pagination and filters
export const getBills = async (ctx) => {
    const {
        page = 1,
        limit = 20,
        search,
        status,
        startDate,
        endDate,
        vendorId,
        minAmount,
        maxAmount
    } = ctx.query;

    const query = { team: ctx.state.team };

    if (search) {
        query.$or = [
            { billNumber: { $regex: search, $options: 'i' } },
            { 'vendorDetails.companyName': { $regex: search, $options: 'i' } },
            { 'vendorDetails.gstin': { $regex: search, $options: 'i' } }
        ];
    }

    if (status) {
        query.status = status;
    }

    if (startDate || endDate) {
        query.billDate = {};
        if (startDate) query.billDate.$gte = new Date(startDate);
        if (endDate) query.billDate.$lte = new Date(endDate);
    }

    if (vendorId) {
        query.vendor = vendorId;
    }

    if (minAmount || maxAmount) {
        query.grandTotal = {};
        if (minAmount) query.grandTotal.$gte = parseFloat(minAmount);
        if (maxAmount) query.grandTotal.$lte = parseFloat(maxAmount);
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const [bills, total] = await Promise.all([
        Bill.find(query)
            .sort({ billDate: -1, createdAt: -1 })
            .skip(skip)
            .limit(parseInt(limit))
            .populate('vendor', 'companyName gstin')
            .populate('createdBy', 'username'),
        Bill.countDocuments(query)
    ]);

    ctx.body = {
        success: true,
        data: bills,
        pagination: {
            page: parseInt(page),
            limit: parseInt(limit),
            total,
            pages: Math.ceil(total / parseInt(limit))
        }
    };
};

// Get bill by ID
export const getBillById = async (ctx) => {
    const { id } = ctx.params;

    const bill = await Bill.findOne({ _id: id, team: ctx.state.team })
        .populate('vendor')
        .populate('createdBy', 'username');

    if (!bill) {
        ctx.status = 404;
        ctx.body = { success: false, message: 'Bill not found' };
        return;
    }

    ctx.body = {
        success: true,
        data: bill
    };
};

// Get next bill number
export const getNextBillNumber = async (ctx) => {
    const result = await generateBillNumber();

    ctx.body = {
        success: true,
        data: result
    };
};

// Create bill
export const createBill = async (ctx) => {
    const billData = ctx.request.body;
    const userId = ctx.state.user._id;

    const isDraft = billData.status === 'draft';

    // Drafts get a placeholder; issued bills get a real sequential number
    if (!billData.billNumber) {
        if (isDraft) {
            billData.billNumber = `DRAFT-${Date.now()}`;
            billData.financialYear = getFinancialYear(new Date(billData.billDate || Date.now()));
        } else {
            const billNumberResult = await generateBillNumber(new Date(billData.billDate || Date.now()));
            billData.billNumber = billNumberResult.billNumber;
            billData.financialYear = billNumberResult.financialYear;
        }
    } else {
        billData.financialYear = getFinancialYear(new Date(billData.billDate || Date.now()));
    }

    // If vendor ID is provided, fetch vendor details
    if (billData.vendorId) {
        const vendor = await Vendor.findById(billData.vendorId);
        if (vendor) {
            billData.vendor = vendor._id;
            billData.vendorDetails = {
                companyName: vendor.companyName,
                gstin: vendor.gstin,
                address: vendor.address,
                state: vendor.state,
                stateCode: vendor.stateCode
            };
        }
    }

    // Calculate totals — also map hsnCode → hsnSacCode and unit → perUnit
    let subtotal = 0;
    if (billData.items && billData.items.length > 0) {
        billData.items = billData.items.map((item, index) => {
            const totalAmount = item.quantity * item.rate;
            subtotal += totalAmount;
            return {
                ...item,
                sno: index + 1,
                totalAmount,
                hsnSacCode: item.hsnSacCode || item.hsnCode,    // accept both field names
                perUnit: item.perUnit || item.unit               // accept both field names
            };
        });
    }


    billData.subtotal = subtotal;
    billData.team = ctx.state.team;

    // Calculate taxes — get company state code from DB
    const company = await Company.findOne({ team: ctx.state.team });
    const companyStateCode = company?.stateCode || '';
    const isInterState = billData.vendorDetails?.stateCode !== companyStateCode;

    if (isInterState) {
        billData.sgstPercent = 0;
        billData.sgstAmount = 0;
        billData.cgstPercent = 0;
        billData.cgstAmount = 0;
        billData.igstPercent = billData.igstPercent || 0;
        billData.igstAmount = (subtotal * billData.igstPercent) / 100;
    } else {
        billData.sgstPercent = billData.sgstPercent || 0;
        billData.sgstAmount = (subtotal * billData.sgstPercent) / 100;
        billData.cgstPercent = billData.cgstPercent || 0;
        billData.cgstAmount = (subtotal * billData.cgstPercent) / 100;
        billData.igstPercent = 0;
        billData.igstAmount = 0;
    }

    const totalTax = billData.sgstAmount + billData.cgstAmount + billData.igstAmount;
    billData.grandTotal = subtotal + totalTax + (billData.freight || 0);

    // Convert amounts to words
    billData.amountInWords = numberToWords(billData.grandTotal);
    billData.taxInWords = numberToWords(totalTax);

    // Set default terms & conditions
    if (!billData.termsAndConditions || billData.termsAndConditions.length === 0) {
        billData.termsAndConditions = [
            'Materials once sold will not be taken back.',
            '24% will be charged if Not Paid by due date.',
            'Subject to Ponda - Goa Jurisdiction.'
        ];
    }

    billData.createdBy = userId;

    // Create bill
    const bill = await Bill.create(billData);

    // Generate e-way bill if enabled and amount exceeds threshold
    if (config.ewayBill.enabled &&
        config.ewayBill.autoGenerate &&
        bill.grandTotal >= config.ewayBill.minAmount) {
        try {
            const ewayBillResult = await ewayBillService.generateEwayBill(bill, company);

            bill.ewayBillNo = ewayBillResult.ewayBillNo;
            bill.ewayBillDate = new Date(ewayBillResult.ewayBillDate);
            bill.ewayBillValidUpto = new Date(ewayBillResult.validUpto);
            bill.ewayBillStatus = 'generated';

            await bill.save();
        } catch (error) {
            console.error('E-way bill generation failed:', error);
            const sanitizedError = sanitizeErrorForClient(error);
            bill.ewayBillStatus = 'failed';
            bill.ewayBillError = sanitizedError;
            await bill.save();
        }
    }

    // Audit log
    await AuditLog.create({
        userId,
        action: 'CREATE',
        entityType: 'Bill',
        entityId: bill._id,
        description: `Created bill: ${bill.billNumber}`,
        newValue: {
            billNumber: bill.billNumber,
            grandTotal: bill.grandTotal,
            ewayBillNo: bill.ewayBillNo,
            ewayBillStatus: bill.ewayBillStatus
        }
    });

    ctx.status = 201;
    ctx.body = {
        success: true,
        message: 'Bill created successfully',
        data: bill,
        ewayBill: bill.ewayBillNo ? {
            number: bill.ewayBillNo,
            date: bill.ewayBillDate,
            validUpto: bill.ewayBillValidUpto,
            status: bill.ewayBillStatus
        } : null
    };
};

// Update bill
export const updateBill = async (ctx) => {
    const { id } = ctx.params;
    const updateData = ctx.request.body;
    const userId = ctx.state.user._id;

    const bill = await Bill.findOne({ _id: id, team: ctx.state.team });

    if (!bill) {
        ctx.status = 404;
        ctx.body = { success: false, message: 'Bill not found' };
        return;
    }

    if (bill.status === 'cancelled') {
        ctx.status = 400;
        ctx.body = { success: false, message: 'Cannot update a cancelled bill' };
        return;
    }

    const oldValue = {
        billNumber: bill.billNumber,
        grandTotal: bill.grandTotal,
        status: bill.status
    };

    // Recalculate if items changed — also map hsnCode → hsnSacCode and unit → perUnit
    if (updateData.items) {
        let subtotal = 0;
        updateData.items = updateData.items.map((item, index) => {
            const totalAmount = item.quantity * item.rate;
            subtotal += totalAmount;
            return {
                ...item,
                sno: index + 1,
                totalAmount,
                hsnSacCode: item.hsnSacCode || item.hsnCode,
                perUnit: item.perUnit || item.unit
            };
        });
        updateData.subtotal = subtotal;

        // Recalculate taxes
        const companyForUpdate = await Company.findOne({ team: ctx.state.team });
        const companyStateCodeForUpdate = companyForUpdate?.stateCode || '';
        const isInterState = (updateData.vendorDetails?.stateCode || bill.vendorDetails.stateCode) !== companyStateCodeForUpdate;

        if (isInterState) {
            updateData.sgstPercent = 0;
            updateData.sgstAmount = 0;
            updateData.cgstPercent = 0;
            updateData.cgstAmount = 0;
            updateData.igstPercent = updateData.igstPercent || bill.igstPercent || 0;
            updateData.igstAmount = (subtotal * updateData.igstPercent) / 100;
        } else {
            updateData.sgstPercent = updateData.sgstPercent || bill.sgstPercent || 0;
            updateData.sgstAmount = (subtotal * updateData.sgstPercent) / 100;
            updateData.cgstPercent = updateData.cgstPercent || bill.cgstPercent || 0;
            updateData.cgstAmount = (subtotal * updateData.cgstPercent) / 100;
            updateData.igstPercent = 0;
            updateData.igstAmount = 0;
        }

        const totalTax = updateData.sgstAmount + updateData.cgstAmount + updateData.igstAmount;
        updateData.grandTotal = subtotal + totalTax + (updateData.freight || bill.freight || 0);
        updateData.amountInWords = numberToWords(updateData.grandTotal);
        updateData.taxInWords = numberToWords(totalTax);
    }

    // Promote draft → issued: assign a real sequential bill number
    if (bill.status === 'draft' && updateData.status === 'issued') {
        const billNumberResult = await generateBillNumber(bill.billDate);
        updateData.billNumber = billNumberResult.billNumber;
        updateData.financialYear = billNumberResult.financialYear;
    }

    Object.assign(bill, updateData);
    await bill.save();

    // Audit log
    await AuditLog.create({
        userId,
        action: 'UPDATE',
        entityType: 'Bill',
        entityId: bill._id,
        description: `Updated bill: ${bill.billNumber}`,
        oldValue,
        newValue: { billNumber: bill.billNumber, grandTotal: bill.grandTotal, status: bill.status }
    });

    ctx.body = {
        success: true,
        message: 'Bill updated successfully',
        data: bill
    };
};

// Cancel bill
export const cancelBill = async (ctx) => {
    const { id } = ctx.params;
    const { reason } = ctx.request.body;
    const userId = ctx.state.user._id;

    const bill = await Bill.findOne({ _id: id, team: ctx.state.team });

    if (!bill) {
        ctx.status = 404;
        ctx.body = { success: false, message: 'Bill not found' };
        return;
    }

    if (bill.status === 'cancelled') {
        ctx.status = 400;
        ctx.body = { success: false, message: 'Bill is already cancelled' };
        return;
    }

    // Cancel e-way bill FIRST if exists
    if (bill.ewayBillNo && bill.ewayBillStatus === 'generated') {
        try {
            await ewayBillService.cancelEwayBill(
                bill.ewayBillNo,
                '3', // Order cancelled
                reason || 'Bill cancelled'
            );
            bill.ewayBillStatus = 'cancelled';
        } catch (error) {
            const sanitizedError = sanitizeErrorForClient(error);
            // If e-way bill cancellation fails, return error and don't cancel bill
            ctx.status = 400;
            ctx.body = {
                success: false,
                message: `Cannot cancel bill: E-way bill cancellation failed - ${sanitizedError}`
            };
            return;
        }
    }

    // Only mark bill as cancelled if e-way bill cancellation succeeds (or no e-way bill)
    bill.status = 'cancelled';
    bill.cancelledReason = reason || 'No reason provided';

    await bill.save();

    // Audit log
    await AuditLog.create({
        userId,
        action: 'CANCEL',
        entityType: 'Bill',
        entityId: bill._id,
        description: `Cancelled bill: ${bill.billNumber}. Reason: ${bill.cancelledReason}`
    });

    ctx.body = {
        success: true,
        message: 'Bill cancelled successfully',
        data: bill
    };
};

// Delete bill permanently
export const deleteBill = async (ctx) => {
    const { id } = ctx.params;
    const userId = ctx.state.user._id;

    const bill = await Bill.findOne({ _id: id, team: ctx.state.team });

    if (!bill) {
        ctx.status = 404;
        ctx.body = { success: false, message: 'Bill not found' };
        return;
    }

    const billNumber = bill.billNumber;
    await Bill.findByIdAndDelete(id);

    // Audit log
    await AuditLog.create({
        userId,
        action: 'DELETE',
        entityType: 'Bill',
        entityId: id,
        description: `Deleted bill: ${billNumber}`
    });

    ctx.body = {
        success: true,
        message: 'Bill deleted successfully'
    };
};

// Dashboard summary
export const getDashboardSummary = async (ctx) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    const startOfYear = new Date(today.getFullYear(), 0, 1);

    // Get financial year start (April 1st)
    const fyStart = today.getMonth() >= 3
        ? new Date(today.getFullYear(), 3, 1)
        : new Date(today.getFullYear() - 1, 3, 1);

    const [
        todaySales,
        monthSales,
        fySales,
        totalBills,
        recentBills
    ] = await Promise.all([
        // Today's sales
        Bill.aggregate([
            { $match: { team: ctx.state.team, billDate: { $gte: today }, status: { $ne: 'cancelled' } } },
            { $group: { _id: null, total: { $sum: '$grandTotal' }, count: { $sum: 1 } } }
        ]),
        // Month sales
        Bill.aggregate([
            { $match: { team: ctx.state.team, billDate: { $gte: startOfMonth }, status: { $ne: 'cancelled' } } },
            { $group: { _id: null, total: { $sum: '$grandTotal' }, count: { $sum: 1 } } }
        ]),
        // Financial year sales
        Bill.aggregate([
            { $match: { team: ctx.state.team, billDate: { $gte: fyStart }, status: { $ne: 'cancelled' } } },
            {
                $group: {
                    _id: null,
                    total: { $sum: '$grandTotal' },
                    sgst: { $sum: '$sgstAmount' },
                    cgst: { $sum: '$cgstAmount' },
                    igst: { $sum: '$igstAmount' },
                    count: { $sum: 1 }
                }
            }
        ]),
        // Total bills count
        Bill.countDocuments({ team: ctx.state.team, status: { $ne: 'cancelled' } }),
        // Recent bills
        Bill.find({ team: ctx.state.team, status: { $ne: 'cancelled' } })
            .sort({ createdAt: -1 })
            .limit(5)
            .select('billNumber billDate vendorDetails.companyName grandTotal status')
    ]);

    ctx.body = {
        success: true,
        data: {
            today: {
                sales: todaySales[0]?.total || 0,
                count: todaySales[0]?.count || 0
            },
            month: {
                sales: monthSales[0]?.total || 0,
                count: monthSales[0]?.count || 0
            },
            financialYear: {
                sales: fySales[0]?.total || 0,
                sgst: fySales[0]?.sgst || 0,
                cgst: fySales[0]?.cgst || 0,
                igst: fySales[0]?.igst || 0,
                count: fySales[0]?.count || 0
            },
            totalBills,
            recentBills
        }
    };
};
