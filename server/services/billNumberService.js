import Bill from '../models/Bill.js';

// Get financial year from date
export const getFinancialYear = (date = new Date()) => {
    const year = date.getFullYear();
    const month = date.getMonth(); // 0-indexed

    // Indian financial year: April to March
    if (month >= 3) { // April onwards
        return `${year}-${(year + 1).toString().slice(-2)}`;
    } else {
        return `${year - 1}-${year.toString().slice(-2)}`;
    }
};

// Generate next bill number
export const generateBillNumber = async (date = new Date()) => {
    const financialYear = getFinancialYear(date);
    // Extract last 2 digits of the year (e.g., "2025-26" -> "26")
    const yearSuffix = financialYear.split('-')[1];
    const prefix = `ASS-INV-${yearSuffix}-`;

    // Find the last bill number for this financial year
    const lastBill = await Bill.findOne({
        billNumber: { $regex: `^ASS-INV-${yearSuffix}-` }
    }).sort({ billNumber: -1 });

    let nextNumber = 1;

    if (lastBill) {
        const lastNumberStr = lastBill.billNumber.replace(prefix, '');
        const lastNumber = parseInt(lastNumberStr, 10);
        if (!isNaN(lastNumber)) {
            nextNumber = lastNumber + 1;
        }
    }

    // Pad with zeros (2 digits for cleaner look)
    const paddedNumber = nextNumber.toString().padStart(2, '0');

    return {
        billNumber: `${prefix}${paddedNumber}`,
        financialYear,
        sequenceNumber: nextNumber
    };
};

export default { generateBillNumber, getFinancialYear };
