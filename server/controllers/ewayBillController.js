import Bill from '../models/Bill.js';
import AuditLog from '../models/AuditLog.js';
import ewayBillService from '../services/ewayBillService.js';
import { sanitizeErrorForClient } from '../utils/errorHandler.js';

// Generate E-way Bill manually for existing bill
export const generateEwayBill = async (ctx) => {
    const { id } = ctx.params;
    const userId = ctx.state.user._id;

    const bill = await Bill.findById(id);

    if (!bill) {
        ctx.status = 404;
        ctx.body = { success: false, message: 'Bill not found' };
        return;
    }

    // Access control: verify ownership or admin role
    if (bill.createdBy.toString() !== userId.toString() && !ctx.state.user.isAdmin) {
        ctx.status = 403;
        ctx.body = { success: false, message: 'Unauthorized: You can only generate e-way bills for your own bills' };
        return;
    }

    if (bill.status === 'cancelled') {
        ctx.status = 400;
        ctx.body = { success: false, message: 'Cannot generate e-way bill for cancelled bill' };
        return;
    }

    if (bill.ewayBillStatus === 'generated') {
        ctx.status = 400;
        ctx.body = {
            success: false,
            message: 'E-way bill already generated',
            data: {
                ewayBillNo: bill.ewayBillNo,
                ewayBillDate: bill.ewayBillDate,
                validUpto: bill.ewayBillValidUpto
            }
        };
        return;
    }

    try {
        const ewayBillResult = await ewayBillService.generateEwayBill(bill);

        bill.ewayBillNo = ewayBillResult.ewayBillNo;
        bill.ewayBillDate = new Date(ewayBillResult.ewayBillDate);
        bill.ewayBillValidUpto = new Date(ewayBillResult.validUpto);
        bill.ewayBillStatus = 'generated';
        bill.ewayBillError = null;

        await bill.save();

        // Audit log
        await AuditLog.create({
            userId,
            action: 'GENERATE_EWAY_BILL',
            entityType: 'Bill',
            entityId: bill._id,
            description: `Generated e-way bill: ${bill.ewayBillNo} for bill: ${bill.billNumber}`
        });

        ctx.body = {
            success: true,
            message: 'E-way bill generated successfully',
            data: {
                ewayBillNo: bill.ewayBillNo,
                ewayBillDate: bill.ewayBillDate,
                validUpto: bill.ewayBillValidUpto,
                status: bill.ewayBillStatus
            }
        };
    } catch (error) {
        bill.ewayBillStatus = 'failed';
        bill.ewayBillError = error.message;
        await bill.save();

        const sanitizedError = sanitizeErrorForClient(error);
        ctx.status = 500;
        ctx.body = {
            success: false,
            message: sanitizedError
        };
    }
};

// Cancel E-way Bill
export const cancelEwayBill = async (ctx) => {
    const { id } = ctx.params;
    const { reason, remarks } = ctx.request.body;
    const userId = ctx.state.user._id;

    const bill = await Bill.findById(id);

    if (!bill) {
        ctx.status = 404;
        ctx.body = { success: false, message: 'Bill not found' };
        return;
    }

    // Access control: verify ownership or admin role
    if (bill.createdBy.toString() !== userId.toString() && !ctx.state.user.isAdmin) {
        ctx.status = 403;
        ctx.body = { success: false, message: 'Unauthorized: You can only cancel e-way bills for your own bills' };
        return;
    }

    if (!bill.ewayBillNo || bill.ewayBillStatus !== 'generated') {
        ctx.status = 400;
        ctx.body = { success: false, message: 'No active e-way bill to cancel' };
        return;
    }

    try {
        await ewayBillService.cancelEwayBill(
            bill.ewayBillNo,
            reason || '4', // 4 = Others
            remarks || 'Cancelled by user'
        );

        bill.ewayBillStatus = 'cancelled';
        await bill.save();

        // Audit log
        await AuditLog.create({
            userId,
            action: 'CANCEL_EWAY_BILL',
            entityType: 'Bill',
            entityId: bill._id,
            description: `Cancelled e-way bill: ${bill.ewayBillNo} for bill: ${bill.billNumber}`
        });

        ctx.body = {
            success: true,
            message: 'E-way bill cancelled successfully'
        };
    } catch (error) {
        const sanitizedError = sanitizeErrorForClient(error);
        ctx.status = 500;
        ctx.body = {
            success: false,
            message: sanitizedError
        };
    }
};
