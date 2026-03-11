import puppeteer from 'puppeteer-core';
import fs from 'fs';


const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    }).format(amount || 0);
};

const formatDate = (date) => {
    if (!date) return '';
    const d = new Date(date);
    return d.toLocaleDateString('en-IN', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
    });
};

const generateInvoiceHTML = (bill, company, copyType = 'Original') => {
    const itemRows = bill.items.map(item => `
        <tr>
            <td class="center">${item.sno}</td>
            <td>${item.description}</td>
            <td class="center">${item.hsnSacCode || ''}</td>
            <td class="center">${item.quantity} ${item.perUnit}</td>
            <td class="right">${formatCurrency(item.rate)}</td>
            <td class="right">${formatCurrency(item.totalAmount)}</td>
        </tr>
    `).join('');

    // Fewer empty rows to fit on one page
    const emptyRows = Math.max(0, 6 - bill.items.length);
    const emptyRowsHTML = Array(emptyRows).fill('<tr class="empty-row"><td></td><td></td><td></td><td></td><td></td><td></td></tr>').join('');

    const totalTax = (bill.sgstAmount || 0) + (bill.cgstAmount || 0) + (bill.igstAmount || 0);

    return `<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <style>
        @page { size: A4; margin: 0; }
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { 
            font-family: Arial, sans-serif; 
            font-size: 13px; 
            color: #000;
            width: 210mm;
            height: 297mm;
            padding: 6mm;
            background: white;
        }
        .invoice { 
            border: 2px solid #000;
            height: calc(297mm - 12mm);
            display: flex;
            flex-direction: column;
            overflow: hidden;
        }
        
        /* Top Right Label */
        .original { 
            position: absolute; 
            top: 8mm; 
            right: 10mm; 
            font-size: 13px;
            font-weight: bold;
        }
        
        /* Header */
        .header { 
            text-align: center; 
            border-bottom: 2px solid #000;
            padding: 10px;
            background: #f8f8f8;
        }
        .header .title { 
            font-size: 18px; 
            font-weight: bold; 
            margin-bottom: 5px;
            text-decoration: underline;
        }
        .header .company { 
            font-size: 26px; 
            font-weight: bold;
            margin: 3px 0;
        }
        .header .address { font-size: 13px; margin: 3px 0; }
        .header .gstin-row { 
            font-size: 12px; 
            margin-top: 5px;
            background: #e8e8e8;
            padding: 5px 10px;
            display: inline-block;
            border-radius: 3px;
        }
        
        /* Info Section */
        .info-section { display: flex; border-bottom: 2px solid #000; }
        .info-left { width: 55%; border-right: 2px solid #000; }
        .info-right { width: 45%; }
        
        .buyer-section { padding: 8px 12px; }
        .buyer-title { 
            font-weight: bold; 
            font-size: 14px; 
            margin-bottom: 5px;
            text-decoration: underline;
        }
        .buyer-name { font-size: 16px; font-weight: bold; margin: 3px 0; }
        .buyer-address { font-size: 13px; margin: 3px 0; }
        .buyer-gstin { font-size: 13px; margin-top: 6px; }
        
        .invoice-details { padding: 8px 12px; }
        .detail-row { 
            display: flex; 
            margin: 5px 0;
            font-size: 13px;
        }
        .detail-label { width: 120px; font-weight: bold; }
        .detail-value { flex: 1; }
        .detail-colon { margin: 0 6px; }
        
        /* Transport Row */
        .transport-row { 
            display: flex; 
            border-bottom: 2px solid #000; 
            font-size: 13px;
            background: #f8f8f8;
        }
        .transport-cell { 
            flex: 1; 
            padding: 6px 12px; 
            border-right: 1px solid #000;
        }
        .transport-cell:last-child { border-right: none; }
        .transport-label { font-weight: bold; }
        
        /* Items Table */
        .items-wrapper { flex: 1; overflow: hidden; }
        table { width: 100%; border-collapse: collapse; }
        th { 
            background: #e0e0e0; 
            padding: 8px 6px; 
            border: 2px solid #000;
            font-size: 13px;
            font-weight: bold;
        }
        td { 
            padding: 6px; 
            border-left: 1px solid #000;
            border-right: 1px solid #000;
            font-size: 13px;
            vertical-align: middle;
        }
        tr.empty-row td { height: 100px; }
        .center { text-align: center; }
        .right { text-align: right; }
        
        /* Total Row */
        .total-row { 
            display: flex;
            border-top: 2px solid #000;
            border-bottom: 2px solid #000;
            font-weight: bold;
            font-size: 15px;
            background: #f0f0f0;
        }
        .total-label { 
            flex: 1; 
            text-align: right; 
            padding: 8px 12px;
            border-right: 2px solid #000;
        }
        .total-value { 
            width: 140px; 
            text-align: right; 
            padding: 8px 12px;
        }
        
        /* Terms and Tax Section */
        .terms-tax { display: flex; border-bottom: 2px solid #000; }
        .terms-section { 
            width: 50%; 
            padding: 10px 12px; 
            border-right: 2px solid #000;
            font-size: 13px;
        }
        .terms-title { font-weight: bold; font-size: 14px; margin-bottom: 6px; text-decoration: underline; }
        .terms-row { margin: 5px 0; }
        .tax-section { width: 50%; font-size: 13px; }
        .tax-row { 
            display: flex; 
            justify-content: space-between;
            padding: 5px 12px;
            border-bottom: 1px solid #ccc;
        }
        .tax-row:last-child { border-bottom: none; }
        .tax-row.grand { 
            font-weight: bold; 
            font-size: 16px;
            background: #e0e0e0;
            padding: 8px 12px;
        }
        
        /* Amount in Words */
        .amount-words { 
            padding: 10px 12px; 
            border-bottom: 2px solid #000;
            background: #fffde7;
            font-size: 14px;
        }
        .amount-words strong { color: #c00; font-size: 14px; }
        
        /* HSN Summary */
        .hsn-summary { border-bottom: 2px solid #000; }
        .hsn-table th, .hsn-table td { 
            padding: 5px 4px; 
            border: 1px solid #000;
            font-size: 11px;
        }
        .hsn-table th { background: #e0e0e0; }
        
        /* Declaration */
        .declaration { display: flex; min-height: 70px; }
        .decl-left { 
            width: 55%; 
            padding: 10px 12px; 
            border-right: 2px solid #000;
            font-size: 11px;
        }
        .decl-left strong { display: block; margin-bottom: 5px; font-size: 13px; }
        .decl-right { 
            width: 45%; 
            padding: 10px 12px;
            text-align: center;
        }
        .decl-right .company-name { 
            font-weight: bold; 
            font-size: 15px;
            margin-bottom: 30px; 
        }
        .decl-right .sig { 
            border-top: 1px solid #000; 
            padding-top: 4px; 
            display: inline-block;
            font-size: 13px;
        }
        
        /* Page Number */
        .page-num { 
            text-align: right; 
            padding: 5px 12px; 
            font-size: 11px;
            border-top: 1px solid #000;
            background: #f8f8f8;
        }
    </style>
</head>
<body>
    <div class="invoice">
        <div class="original">${copyType}</div>
        
        <!-- Header -->
        <div class="header">
            <div class="title">Tax Invoice</div>
            <div class="company">${company?.name || 'Company Name'}</div>
            <div class="address">${company?.address || ''}</div>
            <div class="gstin-row">
                <strong>State:</strong> Goa &nbsp;|&nbsp; 
                <strong>Code:</strong> ${company?.stateCode || ''} &nbsp;|&nbsp; 
                <strong>GSTIN:</strong> ${company?.gstin || ''} &nbsp;|&nbsp; 
                <strong>Mob:</strong> ${company?.phone || ''}
            </div>
        </div>
        
        <!-- Buyer and Invoice Details -->
        <div class="info-section">
            <div class="info-left">
                <div class="buyer-section">
                    <div class="buyer-title">Buyer (Bill to)</div>
                    <div class="buyer-name">${bill.vendorDetails?.companyName || '-'}</div>
                    <div class="buyer-address">${bill.vendorDetails?.address || '-'}</div>
                    <div class="buyer-gstin">
                        <strong>GSTIN :</strong> ${bill.vendorDetails?.gstin || '-'} &nbsp;&nbsp;
                        <strong>State :</strong> ${bill.vendorDetails?.state || '-'} (${bill.vendorDetails?.stateCode || '-'})
                    </div>
                </div>
            </div>
            <div class="info-right">
                <div class="invoice-details">
                    <div class="detail-row">
                        <span class="detail-label">Invoice No</span>
                        <span class="detail-colon">:</span>
                        <span class="detail-value"><strong>${bill.billNumber}</strong></span>
                    </div>
                    <div class="detail-row">
                        <span class="detail-label">Invoice Date</span>
                        <span class="detail-colon">:</span>
                        <span class="detail-value"><strong>${formatDate(bill.billDate)}</strong></span>
                    </div>
                    <div class="detail-row">
                        <span class="detail-label">Place of Supply</span>
                        <span class="detail-colon">:</span>
                        <span class="detail-value">${bill.placeOfSupply || 'Goa'}</span>
                    </div>
                    <div class="detail-row">
                        <span class="detail-label">Reverse Charge</span>
                        <span class="detail-colon">:</span>
                        <span class="detail-value">${bill.reverseCharge ? 'Yes' : 'No'}</span>
                    </div>
                </div>
            </div>
        </div>
        
        <!-- Transport Details -->
        <div class="transport-row">
            <div class="transport-cell">
                <span class="transport-label">Vehicle No :</span> ${bill.vehicleNo || '-'}
            </div>
            <div class="transport-cell">
                <span class="transport-label">Transport :</span> ${bill.transportMode || '-'}
            </div>
            <div class="transport-cell">
                <span class="transport-label">E-Way Bill :</span> ${bill.eReferenceNumber || '-'}
            </div>
        </div>
        
        <!-- Items Table -->
        <div class="items-wrapper">
            <table>
                <thead>
                    <tr>
                        <th style="width:6%">S.No</th>
                        <th style="width:38%">Description of Goods</th>
                        <th style="width:12%">HSN/SAC</th>
                        <th style="width:14%">Quantity</th>
                        <th style="width:15%">Rate (₹)</th>
                        <th style="width:15%">Amount (₹)</th>
                    </tr>
                </thead>
                <tbody>
                    ${itemRows}
                    ${emptyRowsHTML}
                </tbody>
            </table>
        </div>
        
        <!-- Subtotal -->
        <div class="total-row">
            <div class="total-label">Total</div>
            <div class="total-value">₹ ${formatCurrency(bill.subtotal)}</div>
        </div>
        
        <!-- Terms and Tax -->
        <div class="terms-tax">
            <div class="terms-section">
                <div class="terms-title">Terms & Conditions</div>
                <div class="terms-row"><strong>DISPATCH :</strong> ${bill.transportMode || 'Road'}</div>
                <div class="terms-row"><strong>FREIGHT :</strong> ${bill.freight > 0 ? '₹ ' + formatCurrency(bill.freight) : 'To Pay'}</div>
            </div>
            <div class="tax-section">
                <div class="tax-row">
                    <span>SGST @ ${bill.sgstPercent}%</span>
                    <span>₹ ${formatCurrency(bill.sgstAmount)}</span>
                </div>
                <div class="tax-row">
                    <span>CGST @ ${bill.cgstPercent}%</span>
                    <span>₹ ${formatCurrency(bill.cgstAmount)}</span>
                </div>
                ${bill.igstAmount > 0 ? `
                <div class="tax-row">
                    <span>IGST @ ${bill.igstPercent}%</span>
                    <span>₹ ${formatCurrency(bill.igstAmount)}</span>
                </div>` : ''}
                <div class="tax-row grand">
                    <span>Grand Total</span>
                    <span>₹ ${formatCurrency(bill.grandTotal)}</span>
                </div>
            </div>
        </div>
        
        <!-- Amount in Words -->
        <div class="amount-words">
            <strong>Amount in Words : </strong>${bill.amountInWords || ''}
        </div>
        
        <!-- HSN Summary Table -->
        <div class="hsn-summary">
            <table class="hsn-table">
                <thead>
                    <tr>
                        <th>HSN</th>
                        <th>Taxable Value</th>
                        <th>CGST %</th>
                        <th>CGST Amt</th>
                        <th>SGST %</th>
                        <th>SGST Amt</th>
                        <th>IGST %</th>
                        <th>IGST Amt</th>
                        <th>Total Tax</th>
                    </tr>
                </thead>
                <tbody>
                    <tr>
                        <td class="center">${bill.items[0]?.hsnSacCode || '-'}</td>
                        <td class="right">${formatCurrency(bill.subtotal)}</td>
                        <td class="center">${bill.cgstPercent}%</td>
                        <td class="right">${formatCurrency(bill.cgstAmount)}</td>
                        <td class="center">${bill.sgstPercent}%</td>
                        <td class="right">${formatCurrency(bill.sgstAmount)}</td>
                        <td class="center">${bill.igstPercent}%</td>
                        <td class="right">${formatCurrency(bill.igstAmount)}</td>
                        <td class="right">${formatCurrency(totalTax)}</td>
                    </tr>
                </tbody>
            </table>
        </div>
        
        <!-- Declaration -->
        <div class="declaration">
            <div class="decl-left">
                <strong>Declaration :</strong>
                We declare that this invoice shows the actual price of goods described and that all particulars are true and correct.
            </div>
            <div class="decl-right">
                <div class="company-name">For ${company?.name || 'Company'}</div>
                <div class="sig">Authorised Signatory</div>
            </div>
        </div>
        
        <!-- Page Number -->
        <div class="page-num">Page 1 of 1</div>
    </div>
</body>
</html>`;
};

export const generateBillPDF = async (bill, company, copyType = 'Original') => {
    let browser = null;

    try {
        console.log('Generating PDF for:', bill.billNumber, '- Copy:', copyType);

        const html = generateInvoiceHTML(bill, company, copyType);

        // Check for Puppeteer executable path (Docker sets this via env var)
        let executablePath = process.env.PUPPETEER_EXECUTABLE_PATH;

        if (!executablePath) {
            // Local development - find Chrome/Chromium
            const localPaths = [
                '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
                '/Applications/Chromium.app/Contents/MacOS/Chromium',
                '/usr/bin/chromium',
                '/usr/bin/chromium-browser',
                '/usr/bin/google-chrome',
            ];
            for (const p of localPaths) {
                if (fs.existsSync(p)) { executablePath = p; break; }
            }
        }

        const launchOptions = {
            headless: 'new',
            args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage', '--disable-gpu']
        };
        if (executablePath) launchOptions.executablePath = executablePath;

        browser = await puppeteer.launch(launchOptions);
        const page = await browser.newPage();
        await page.setContent(html, { waitUntil: 'domcontentloaded' });

        const pdfBuffer = await page.pdf({
            format: 'A4',
            printBackground: true,
            margin: { top: 0, right: 0, bottom: 0, left: 0 }
        });

        await browser.close();
        console.log('PDF generated, size:', pdfBuffer.length, 'type:', typeof pdfBuffer);

        // Ensure we return a proper Buffer
        return Buffer.from(pdfBuffer);

    } catch (error) {
        console.error('PDF Error:', error.message);
        if (browser) try { await browser.close(); } catch (e) { }
        throw new Error(`PDF generation failed: ${error.message}`);
    }
};

export default { generateBillPDF };
