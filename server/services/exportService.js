import { Parser } from 'json2csv';

const formatDate = (date) => {
    if (!date) return '';
    return new Date(date).toLocaleDateString('en-IN', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
    });
};

const formatCurrency = (amount) => {
    return parseFloat(amount || 0).toFixed(2);
};

export const generateBillsCSV = (bills) => {
    const fields = [
        { label: 'Invoice No', value: 'billNumber' },
        { label: 'Invoice Date', value: row => formatDate(row.billDate) },
        { label: 'Customer Name', value: 'vendorDetails.companyName' },
        { label: 'Customer GSTIN', value: 'vendorDetails.gstin' },
        { label: 'Customer State', value: 'vendorDetails.state' },
        { label: 'Customer State Code', value: 'vendorDetails.stateCode' },
        { label: 'Place of Supply', value: 'placeOfSupply' },
        { label: 'Subtotal', value: row => formatCurrency(row.subtotal) },
        { label: 'SGST %', value: 'sgstPercent' },
        { label: 'SGST Amount', value: row => formatCurrency(row.sgstAmount) },
        { label: 'CGST %', value: 'cgstPercent' },
        { label: 'CGST Amount', value: row => formatCurrency(row.cgstAmount) },
        { label: 'IGST %', value: 'igstPercent' },
        { label: 'IGST Amount', value: row => formatCurrency(row.igstAmount) },
        { label: 'Total Tax', value: row => formatCurrency((row.sgstAmount || 0) + (row.cgstAmount || 0) + (row.igstAmount || 0)) },
        { label: 'Freight', value: row => formatCurrency(row.freight) },
        { label: 'Grand Total', value: row => formatCurrency(row.grandTotal) },
        { label: 'Status', value: 'status' },
        { label: 'Transport Mode', value: 'transportMode' },
        { label: 'Vehicle No', value: 'vehicleNo' },
        { label: 'Reverse Charge', value: row => row.reverseCharge ? 'Yes' : 'No' },
        { label: 'Created Date', value: row => formatDate(row.createdAt) }
    ];

    const parser = new Parser({ fields });
    return parser.parse(bills);
};

export const generateBillsExcel = (bills) => {
    // Generate CSV with Excel-compatible formatting
    const fields = [
        { label: 'Invoice No', value: 'billNumber' },
        { label: 'Invoice Date', value: row => formatDate(row.billDate) },
        { label: 'Customer Name', value: 'vendorDetails.companyName' },
        { label: 'Customer GSTIN', value: 'vendorDetails.gstin' },
        { label: 'Customer State', value: 'vendorDetails.state' },
        { label: 'State Code', value: 'vendorDetails.stateCode' },
        { label: 'Place of Supply', value: 'placeOfSupply' },
        { label: 'Subtotal', value: row => formatCurrency(row.subtotal) },
        { label: 'SGST %', value: 'sgstPercent' },
        { label: 'SGST Amount', value: row => formatCurrency(row.sgstAmount) },
        { label: 'CGST %', value: 'cgstPercent' },
        { label: 'CGST Amount', value: row => formatCurrency(row.cgstAmount) },
        { label: 'IGST %', value: 'igstPercent' },
        { label: 'IGST Amount', value: row => formatCurrency(row.igstAmount) },
        { label: 'Total Tax', value: row => formatCurrency((row.sgstAmount || 0) + (row.cgstAmount || 0) + (row.igstAmount || 0)) },
        { label: 'Freight', value: row => formatCurrency(row.freight) },
        { label: 'Grand Total', value: row => formatCurrency(row.grandTotal) },
        { label: 'Status', value: 'status' },
        { label: 'Transport Mode', value: 'transportMode' },
        { label: 'Vehicle No', value: 'vehicleNo' },
        { label: 'Reverse Charge', value: row => row.reverseCharge ? 'Yes' : 'No' },
        { label: 'Created Date', value: row => formatDate(row.createdAt) }
    ];

    // Add BOM for Excel to recognize UTF-8
    const parser = new Parser({ fields, withBOM: true });
    return parser.parse(bills);
};

export const generateItemsCSV = (bills) => {
    const items = [];

    bills.forEach(bill => {
        bill.items.forEach(item => {
            items.push({
                billNumber: bill.billNumber,
                billDate: formatDate(bill.billDate),
                customerName: bill.vendorDetails?.companyName || '',
                sno: item.sno,
                description: item.description,
                hsnSacCode: item.hsnSacCode,
                quantity: item.quantity,
                rate: formatCurrency(item.rate),
                perUnit: item.perUnit,
                totalAmount: formatCurrency(item.totalAmount)
            });
        });
    });

    const fields = [
        { label: 'Invoice No', value: 'billNumber' },
        { label: 'Invoice Date', value: 'billDate' },
        { label: 'Customer Name', value: 'customerName' },
        { label: 'S.No', value: 'sno' },
        { label: 'Description', value: 'description' },
        { label: 'HSN/SAC', value: 'hsnSacCode' },
        { label: 'Quantity', value: 'quantity' },
        { label: 'Rate', value: 'rate' },
        { label: 'Unit', value: 'perUnit' },
        { label: 'Amount', value: 'totalAmount' }
    ];

    const parser = new Parser({ fields, withBOM: true });
    return parser.parse(items);
};

export default { generateBillsCSV, generateBillsExcel, generateItemsCSV };
