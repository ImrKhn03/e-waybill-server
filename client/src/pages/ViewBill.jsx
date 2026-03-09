import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { billAPI } from '../api';
import toast from 'react-hot-toast';
import { FiArrowLeft, FiDownload, FiPrinter, FiX, FiFileText, FiUser, FiTruck, FiCalendar, FiHash } from 'react-icons/fi';

const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    }).format(amount || 0);
};

const formatDate = (date) => {
    if (!date) return '-';
    return new Date(date).toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
    });
};

const ViewBill = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [bill, setBill] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchBill();
    }, [id]);

    const fetchBill = async () => {
        try {
            const response = await billAPI.getById(id);
            setBill(response.data.data);
        } catch (error) {
            toast.error('Failed to fetch bill');
            navigate('/bills');
        } finally {
            setLoading(false);
        }
    };

    const handleDownloadPdf = async (copyType = 'Original') => {
        try {
            const response = await billAPI.getPdf(id, copyType);
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `${bill.billNumber.replace(/\//g, '-')}-${copyType}.pdf`);
            document.body.appendChild(link);
            link.click();
            link.remove();
            toast.success(`${copyType} PDF downloaded`);
        } catch (error) {
            toast.error('Failed to download PDF');
        }
    };

    const handlePrint = async (copyType = 'Original') => {
        try {
            const response = await billAPI.getPdf(id, copyType);
            const url = window.URL.createObjectURL(new Blob([response.data], { type: 'application/pdf' }));
            const printWindow = window.open(url);
            printWindow.onload = () => {
                printWindow.print();
            };
        } catch (error) {
            toast.error('Failed to print');
        }
    };

    const handleCancel = async () => {
        if (!window.confirm('Are you sure you want to cancel this bill? This action cannot be undone.')) {
            return;
        }

        const reason = window.prompt('Please enter reason for cancellation:');
        if (!reason) return;

        try {
            await billAPI.cancel(id, reason);
            toast.success('Bill cancelled');
            fetchBill();
        } catch (error) {
            toast.error('Failed to cancel bill');
        }
    };

    const styles = {
        topbar: {
            background: 'white',
            padding: '14px 16px',
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '12px',
            borderBottom: '1px solid #e5e7eb',
            position: 'sticky',
            top: 0,
            zIndex: 50
        },
        backBtn: {
            width: '40px',
            height: '40px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: '#f1f5f9',
            border: 'none',
            borderRadius: '10px',
            cursor: 'pointer',
            color: '#64748b',
            textDecoration: 'none'
        },
        billNumber: {
            fontSize: '18px',
            fontWeight: '600',
            color: '#1e293b'
        },
        badge: {
            display: 'inline-block',
            padding: '6px 14px',
            fontSize: '12px',
            fontWeight: '600',
            borderRadius: '99px',
            textTransform: 'uppercase'
        },
        badgeSuccess: {
            background: '#DCFCE7',
            color: '#16A34A'
        },
        badgeError: {
            background: '#FEE2E2',
            color: '#DC2626'
        },
        badgeWarning: {
            background: '#FEF3C7',
            color: '#D97706'
        },
        btn: {
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            padding: '10px 18px',
            fontSize: '14px',
            fontWeight: '500',
            borderRadius: '8px',
            border: 'none',
            cursor: 'pointer',
            transition: 'all 0.2s'
        },
        btnPrimary: {
            background: 'linear-gradient(135deg, #0EA5E9, #0284C7)',
            color: 'white',
            boxShadow: '0 2px 8px rgba(14,165,233,0.3)'
        },
        btnSecondary: {
            background: 'white',
            color: '#64748b',
            border: '1px solid #e2e8f0'
        },
        btnDanger: {
            background: '#FEE2E2',
            color: '#DC2626',
            border: '1px solid #FECACA'
        },
        card: {
            background: 'white',
            borderRadius: '16px',
            boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
            overflow: 'hidden',
            marginBottom: '20px'
        },
        header: {
            background: 'linear-gradient(135deg, #0EA5E9, #0284C7)',
            color: 'white',
            padding: '30px',
            textAlign: 'center'
        },
        headerTitle: {
            fontSize: '10px',
            letterSpacing: '3px',
            opacity: 0.9,
            marginBottom: '8px'
        },
        companyName: {
            fontSize: '32px',
            fontWeight: '700',
            letterSpacing: '3px',
            marginBottom: '10px'
        },
        companyDetails: {
            fontSize: '13px',
            opacity: 0.9
        },
        infoGrid: {
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '0',
            borderBottom: '1px solid #e5e7eb'
        },
        infoCard: {
            padding: '20px',
            borderRight: '1px solid #e5e7eb',
            display: 'flex',
            alignItems: 'flex-start',
            gap: '12px'
        },
        infoIcon: {
            width: '40px',
            height: '40px',
            borderRadius: '10px',
            background: '#E0F2FE',
            color: '#0EA5E9',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0
        },
        infoLabel: {
            fontSize: '12px',
            color: '#64748b',
            marginBottom: '4px'
        },
        infoValue: {
            fontSize: '15px',
            fontWeight: '600',
            color: '#1e293b'
        },
        section: {
            borderBottom: '1px solid #e5e7eb'
        },
        sectionHeader: {
            background: '#f8fafc',
            padding: '14px 24px',
            fontWeight: '600',
            fontSize: '14px',
            color: '#1e293b',
            display: 'flex',
            alignItems: 'center',
            gap: '10px'
        },
        sectionBody: {
            padding: '20px 24px'
        },
        customerGrid: {
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
            gap: '16px'
        },
        customerLabel: {
            fontSize: '12px',
            color: '#64748b',
            marginBottom: '4px'
        },
        customerValue: {
            fontSize: '14px',
            fontWeight: '500',
            color: '#1e293b'
        },
        table: {
            width: '100%',
            minWidth: '600px',
            borderCollapse: 'collapse'
        },
        th: {
            padding: '14px 16px',
            background: '#f8fafc',
            fontWeight: '600',
            fontSize: '12px',
            textTransform: 'uppercase',
            color: '#64748b',
            textAlign: 'left',
            borderBottom: '2px solid #e5e7eb'
        },
        td: {
            padding: '16px',
            borderBottom: '1px solid #f1f5f9',
            fontSize: '14px'
        },
        summaryGrid: {
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
            gap: '0'
        },
        summaryLeft: {
            padding: '24px',
            borderRight: '1px solid #e5e7eb',
            background: '#fefce8'
        },
        summaryRight: {
            padding: '24px'
        },
        summaryRow: {
            display: 'flex',
            justifyContent: 'space-between',
            padding: '10px 0',
            fontSize: '14px',
            color: '#64748b'
        },
        grandTotal: {
            display: 'flex',
            justifyContent: 'space-between',
            padding: '16px 20px',
            background: 'linear-gradient(135deg, #0EA5E9, #0284C7)',
            borderRadius: '10px',
            color: 'white',
            fontWeight: '700',
            fontSize: '18px',
            marginTop: '10px'
        }
    };

    if (loading) {
        return (
            <>
                <div style={styles.topbar}>
                    <span style={styles.billNumber}>Loading...</span>
                </div>
                <div style={{ padding: '60px', textAlign: 'center' }}>
                    <div className="loading-spinner" style={{ margin: '0 auto' }}></div>
                </div>
            </>
        );
    }

    if (!bill) {
        return (
            <>
                <div style={styles.topbar}>
                    <span style={styles.billNumber}>Bill Not Found</span>
                </div>
                <div style={{ padding: '24px' }}>
                    <div style={{ ...styles.card, textAlign: 'center', padding: '60px' }}>
                        <p style={{ color: '#64748b', marginBottom: '20px' }}>The bill you're looking for doesn't exist.</p>
                        <Link to="/bills" style={{ ...styles.btn, ...styles.btnPrimary, display: 'inline-flex', textDecoration: 'none' }}>
                            <FiArrowLeft /> Back to Bills
                        </Link>
                    </div>
                </div>
            </>
        );
    }

    return (
        <>
            {/* Top Bar */}
            <div style={styles.topbar}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                    <Link to="/bills" style={styles.backBtn}>
                        <FiArrowLeft size={18} />
                    </Link>
                    <div>
                        <span style={styles.billNumber}>{bill.billNumber}</span>
                        <span style={{
                            ...styles.badge,
                            ...(bill.status === 'issued' ? styles.badgeSuccess :
                                bill.status === 'cancelled' ? styles.badgeError : styles.badgeWarning),
                            marginLeft: '12px'
                        }}>
                            {bill.status}
                        </span>
                    </div>
                </div>
                <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                    {bill.status !== 'cancelled' && (
                        <>
                            <button style={{ ...styles.btn, ...styles.btnSecondary }} onClick={() => handlePrint('Original')}>
                                <FiPrinter size={16} /> Print
                            </button>
                            <button style={{ ...styles.btn, ...styles.btnPrimary }} onClick={() => handleDownloadPdf('Original')}>
                                <FiDownload size={16} /> Original
                            </button>
                            <button style={{ ...styles.btn, ...styles.btnSecondary, background: '#FEF3C7', color: '#D97706', border: '1px solid #FCD34D' }} onClick={() => handleDownloadPdf('Duplicate')}>
                                <FiDownload size={16} /> Duplicate
                            </button>
                            <button style={{ ...styles.btn, ...styles.btnDanger }} onClick={handleCancel}>
                                <FiX size={16} /> Cancel
                            </button>
                        </>
                    )}
                </div>
            </div>

            {/* Main Content */}
            <div style={{ padding: '24px' }}>
                <div style={styles.card}>
                    {/* Header */}
                    <div style={styles.header}>
                        <div style={styles.headerTitle}>TAX INVOICE</div>
                        <div style={styles.companyName}>A.S. STEEL</div>
                        <div style={styles.companyDetails}>
                            Plot No. B-51 K, Kundaim Industrial Estate, Kundaim, Goa - 403115<br />
                            GSTIN: 30AQUPK3576H1ZK | Mobile: 9822344249
                        </div>
                    </div>

                    {/* Quick Info Cards */}
                    <div style={styles.infoGrid}>
                        <div style={styles.infoCard}>
                            <div style={styles.infoIcon}><FiHash size={18} /></div>
                            <div>
                                <div style={styles.infoLabel}>Invoice Number</div>
                                <div style={styles.infoValue}>{bill.billNumber}</div>
                            </div>
                        </div>
                        <div style={styles.infoCard}>
                            <div style={styles.infoIcon}><FiCalendar size={18} /></div>
                            <div>
                                <div style={styles.infoLabel}>Invoice Date</div>
                                <div style={styles.infoValue}>{formatDate(bill.billDate)}</div>
                            </div>
                        </div>
                        <div style={styles.infoCard}>
                            <div style={styles.infoIcon}><FiTruck size={18} /></div>
                            <div>
                                <div style={styles.infoLabel}>Vehicle No.</div>
                                <div style={styles.infoValue}>{bill.vehicleNo || '-'}</div>
                            </div>
                        </div>
                        <div style={{ ...styles.infoCard, borderRight: 'none' }}>
                            <div style={styles.infoIcon}><FiFileText size={18} /></div>
                            <div>
                                <div style={styles.infoLabel}>Place of Supply</div>
                                <div style={styles.infoValue}>{bill.placeOfSupply || 'Goa'}</div>
                            </div>
                        </div>
                    </div>

                    {/* Customer Details */}
                    <div style={styles.section}>
                        <div style={styles.sectionHeader}>
                            <FiUser size={16} /> Customer Details
                        </div>
                        <div style={styles.sectionBody}>
                            <div style={styles.customerGrid}>
                                <div>
                                    <div style={styles.customerLabel}>Company Name</div>
                                    <div style={styles.customerValue}>{bill.vendorDetails?.companyName || '-'}</div>
                                </div>
                                <div>
                                    <div style={styles.customerLabel}>GSTIN</div>
                                    <div style={{ ...styles.customerValue, fontFamily: 'monospace' }}>{bill.vendorDetails?.gstin || '-'}</div>
                                </div>
                                <div>
                                    <div style={styles.customerLabel}>State / Code</div>
                                    <div style={styles.customerValue}>{bill.vendorDetails?.state || '-'} ({bill.vendorDetails?.stateCode || '-'})</div>
                                </div>
                                <div>
                                    <div style={styles.customerLabel}>Address</div>
                                    <div style={styles.customerValue}>{bill.vendorDetails?.address || '-'}</div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Items Table */}
                    <div style={styles.section}>
                        <div style={styles.sectionHeader}>
                            <FiFileText size={16} /> Line Items
                        </div>
                        <div style={{ overflowX: 'auto', WebkitOverflowScrolling: 'touch' }}>
                            <table style={styles.table}>
                                <thead>
                                    <tr>
                                        <th style={{ ...styles.th, width: '5%', textAlign: 'center' }}>#</th>
                                        <th style={{ ...styles.th, width: '35%' }}>Description</th>
                                        <th style={{ ...styles.th, width: '12%', textAlign: 'center' }}>HSN</th>
                                        <th style={{ ...styles.th, width: '10%', textAlign: 'center' }}>Qty</th>
                                        <th style={{ ...styles.th, width: '12%', textAlign: 'right' }}>Rate</th>
                                        <th style={{ ...styles.th, width: '10%', textAlign: 'center' }}>Unit</th>
                                        <th style={{ ...styles.th, width: '16%', textAlign: 'right' }}>Amount</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {bill.items?.map((item, index) => (
                                        <tr key={index}>
                                            <td style={{ ...styles.td, textAlign: 'center', fontWeight: 600, color: '#64748b' }}>{item.sno}</td>
                                            <td style={{ ...styles.td, fontWeight: 500 }}>{item.description}</td>
                                            <td style={{ ...styles.td, textAlign: 'center', fontFamily: 'monospace' }}>{item.hsnSacCode || '-'}</td>
                                            <td style={{ ...styles.td, textAlign: 'center' }}>{item.quantity}</td>
                                            <td style={{ ...styles.td, textAlign: 'right' }}>₹ {formatCurrency(item.rate)}</td>
                                            <td style={{ ...styles.td, textAlign: 'center' }}>{item.perUnit}</td>
                                            <td style={{ ...styles.td, textAlign: 'right', fontWeight: 600, color: '#0EA5E9' }}>₹ {formatCurrency(item.totalAmount)}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    {/* Summary */}
                    <div style={styles.summaryGrid}>
                        <div style={styles.summaryLeft}>
                            <div style={{ marginBottom: '16px' }}>
                                <div style={{ fontSize: '12px', color: '#64748b', marginBottom: '6px' }}>Amount in Words</div>
                                <div style={{ fontSize: '14px', fontWeight: 500, fontStyle: 'italic', color: '#1e293b' }}>
                                    {bill.amountInWords}
                                </div>
                            </div>
                            {bill.taxInWords && (
                                <div>
                                    <div style={{ fontSize: '12px', color: '#64748b', marginBottom: '6px' }}>Tax Amount in Words</div>
                                    <div style={{ fontSize: '14px', fontWeight: 500, fontStyle: 'italic', color: '#1e293b' }}>
                                        {bill.taxInWords}
                                    </div>
                                </div>
                            )}
                        </div>
                        <div style={styles.summaryRight}>
                            <div style={styles.summaryRow}>
                                <span>Subtotal</span>
                                <span style={{ fontWeight: 500, color: '#1e293b' }}>₹ {formatCurrency(bill.subtotal)}</span>
                            </div>
                            <div style={styles.summaryRow}>
                                <span>SGST @ {bill.sgstPercent}%</span>
                                <span style={{ fontWeight: 500, color: '#1e293b' }}>₹ {formatCurrency(bill.sgstAmount)}</span>
                            </div>
                            <div style={styles.summaryRow}>
                                <span>CGST @ {bill.cgstPercent}%</span>
                                <span style={{ fontWeight: 500, color: '#1e293b' }}>₹ {formatCurrency(bill.cgstAmount)}</span>
                            </div>
                            {bill.igstPercent > 0 && (
                                <div style={styles.summaryRow}>
                                    <span>IGST @ {bill.igstPercent}%</span>
                                    <span style={{ fontWeight: 500, color: '#1e293b' }}>₹ {formatCurrency(bill.igstAmount)}</span>
                                </div>
                            )}
                            <div style={styles.summaryRow}>
                                <span>Freight</span>
                                <span style={{ fontWeight: 500, color: '#1e293b' }}>₹ {formatCurrency(bill.freight)}</span>
                            </div>
                            <div style={styles.grandTotal}>
                                <span>Grand Total</span>
                                <span>₹ {formatCurrency(bill.grandTotal)}</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
};

export default ViewBill;
