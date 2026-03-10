import Router from '@koa/router';
import * as billController from '../controllers/billController.js';
import { authenticate } from '../middleware/auth.js';
import { generateBillPDF } from '../services/pdfService.js';

const router = new Router({ prefix: '/api/bills' });

// All routes require authentication
router.use(authenticate);

router.get('/', billController.getBills);
router.get('/next-number', billController.getNextBillNumber);
router.get('/dashboard', billController.getDashboardSummary);
router.get('/:id', billController.getBillById);
router.post('/', billController.createBill);
router.put('/:id', billController.updateBill);
router.delete('/:id', billController.cancelBill);
router.delete('/:id/permanent', billController.deleteBill);

// PDF Generation
router.get('/:id/pdf', async (ctx) => {
    try {
        const { id } = ctx.params;
        const { copy = 'Original' } = ctx.query; // Support: Original, Duplicate, Triplicate
        const Bill = (await import('../models/Bill.js')).default;
        const Company = (await import('../models/Company.js')).default;

        const bill = await Bill.findOne({ _id: id, team: ctx.state.team }).populate('vendor');

        if (!bill) {
            ctx.status = 404;
            ctx.body = { success: false, message: 'Bill not found' };
            return;
        }

        // Fetch company details for this team
        const company = await Company.findOne({ team: ctx.state.team });

        // Validate copy type
        const validCopyTypes = ['Original', 'Duplicate', 'Triplicate'];
        const copyType = validCopyTypes.includes(copy) ? copy : 'Original';

        console.log('Generating PDF for bill:', bill.billNumber, '- Copy:', copyType);
        const pdfBuffer = await generateBillPDF(bill, company, copyType);
        console.log('PDF buffer received, size:', pdfBuffer.length, 'isBuffer:', Buffer.isBuffer(pdfBuffer));

        const filename = `${bill.billNumber.replace(/\//g, '-')}-${copyType}.pdf`;
        ctx.set('Content-Type', 'application/pdf');
        ctx.set('Content-Length', pdfBuffer.length);
        ctx.set('Content-Disposition', `attachment; filename="${filename}"`);
        ctx.body = pdfBuffer;
    } catch (error) {
        console.error('PDF Route Error:', error);
        ctx.status = 500;
        ctx.body = { success: false, message: error.message || 'Failed to generate PDF' };
    }
});

// Export to CSV
router.get('/export/csv', async (ctx) => {
    try {
        const Bill = (await import('../models/Bill.js')).default;
        const { generateBillsCSV } = await import('../services/exportService.js');

        const { startDate, endDate, status } = ctx.query;

        const query = {};
        if (status) query.status = status;
        if (startDate || endDate) {
            query.billDate = {};
            if (startDate) query.billDate.$gte = new Date(startDate);
            if (endDate) query.billDate.$lte = new Date(endDate);
        }

        const bills = await Bill.find(query).sort({ billDate: -1 });
        const csv = generateBillsCSV(bills);

        const filename = `bills_export_${new Date().toISOString().split('T')[0]}.csv`;
        ctx.set('Content-Type', 'text/csv; charset=utf-8');
        ctx.set('Content-Disposition', `attachment; filename="${filename}"`);
        ctx.body = csv;
    } catch (error) {
        console.error('CSV Export Error:', error);
        ctx.status = 500;
        ctx.body = { success: false, message: 'Failed to export CSV' };
    }
});

// Export to Excel (CSV with BOM for Excel compatibility)
router.get('/export/excel', async (ctx) => {
    try {
        const Bill = (await import('../models/Bill.js')).default;
        const { generateBillsExcel } = await import('../services/exportService.js');

        const { startDate, endDate, status } = ctx.query;

        const query = {};
        if (status) query.status = status;
        if (startDate || endDate) {
            query.billDate = {};
            if (startDate) query.billDate.$gte = new Date(startDate);
            if (endDate) query.billDate.$lte = new Date(endDate);
        }

        const bills = await Bill.find(query).sort({ billDate: -1 });
        const excel = generateBillsExcel(bills);

        const filename = `bills_export_${new Date().toISOString().split('T')[0]}.csv`;
        ctx.set('Content-Type', 'application/vnd.ms-excel; charset=utf-8');
        ctx.set('Content-Disposition', `attachment; filename="${filename}"`);
        ctx.body = excel;
    } catch (error) {
        console.error('Excel Export Error:', error);
        ctx.status = 500;
        ctx.body = { success: false, message: 'Failed to export Excel' };
    }
});

export default router;

