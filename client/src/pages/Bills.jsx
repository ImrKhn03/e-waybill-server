import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { billAPI } from '../api';
import toast from 'react-hot-toast';
import { FiPlus, FiSearch, FiEye, FiDownload, FiFileText, FiFile, FiTrash2 } from 'react-icons/fi';

const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        minimumFractionDigits: 0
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

const Bills = () => {
    const [bills, setBills] = useState([]);
    const [loading, setLoading] = useState(true);
    const [exporting, setExporting] = useState(false);
    const [search, setSearch] = useState('');
    const [pagination, setPagination] = useState({ page: 1, total: 0, pages: 1 });
    const [filters, setFilters] = useState({ status: '', startDate: '', endDate: '' });

    useEffect(() => {
        fetchBills();
    }, [pagination.page, filters]);

    const fetchBills = async () => {
        try {
            setLoading(true);
            const params = {
                page: pagination.page,
                limit: 20,
                ...filters,
                search: search || undefined
            };
            const response = await billAPI.getAll(params);
            setBills(response.data.data);
            setPagination(response.data.pagination);
        } catch (error) {
            toast.error('Failed to fetch bills');
        } finally {
            setLoading(false);
        }
    };

    const handleSearch = (e) => {
        e.preventDefault();
        setPagination({ ...pagination, page: 1 });
        fetchBills();
    };

    const handleDownloadPdf = async (bill) => {
        try {
            const response = await billAPI.getPdf(bill._id);
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `${bill.billNumber.replace(/\//g, '-')}.pdf`);
            document.body.appendChild(link);
            link.click();
            link.remove();
            toast.success('PDF downloaded');
        } catch (error) {
            toast.error('Failed to download PDF');
        }
    };

    const handleExportCSV = async () => {
        try {
            setExporting(true);
            const response = await billAPI.exportCSV(filters);
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `bills_export_${new Date().toISOString().split('T')[0]}.csv`);
            document.body.appendChild(link);
            link.click();
            link.remove();
            toast.success('CSV exported successfully');
        } catch (error) {
            toast.error('Failed to export CSV');
        } finally {
            setExporting(false);
        }
    };

    const handleExportExcel = async () => {
        try {
            setExporting(true);
            const response = await billAPI.exportExcel(filters);
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `bills_export_${new Date().toISOString().split('T')[0]}.xls`);
            document.body.appendChild(link);
            link.click();
            link.remove();
            toast.success('Excel exported successfully');
        } catch (error) {
            toast.error('Failed to export Excel');
        } finally {
            setExporting(false);
        }
    };

    const handleDeleteBill = async (bill) => {
        if (!window.confirm(`Are you sure you want to permanently delete bill ${bill.billNumber}? This action cannot be undone.`)) {
            return;
        }

        try {
            await billAPI.delete(bill._id);
            toast.success('Bill deleted successfully');
            fetchBills();
        } catch (error) {
            toast.error('Failed to delete bill');
        }
    };

    const styles = {
        topbar: {
            background: 'white',
            padding: '16px 20px',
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
        title: {
            fontSize: '18px',
            fontWeight: '600',
            color: '#1e293b'
        },
        btnGroup: {
            display: 'flex',
            gap: '10px'
        },
        btn: {
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
            padding: '12px 18px',
            fontSize: '14px',
            fontWeight: '500',
            borderRadius: '8px',
            border: 'none',
            cursor: 'pointer',
            transition: 'all 0.2s',
            whiteSpace: 'nowrap'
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
        btnExport: {
            background: '#E0F2FE',
            color: '#0284C7',
            border: '1px solid #BAE6FD'
        },
        filterCard: {
            background: 'white',
            borderRadius: '12px',
            padding: '20px',
            marginBottom: '20px',
            boxShadow: '0 1px 3px rgba(0,0,0,0.08)'
        },
        filterRow: {
            display: 'flex',
            gap: '16px',
            flexWrap: 'wrap',
            alignItems: 'flex-end'
        },
        formGroup: {
            flex: 1,
            minWidth: '160px'
        },
        label: {
            display: 'block',
            fontSize: '12px',
            fontWeight: '500',
            color: '#64748b',
            marginBottom: '6px'
        },
        input: {
            width: '100%',
            padding: '10px 14px',
            fontSize: '14px',
            border: '1px solid #e2e8f0',
            borderRadius: '8px',
            background: '#f8fafc'
        },
        tableCard: {
            background: 'white',
            borderRadius: '12px',
            boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
            overflowX: 'auto',
            WebkitOverflowScrolling: 'touch'
        },
        table: {
            width: '100%',
            minWidth: '700px',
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
            padding: '14px 16px',
            borderBottom: '1px solid #f1f5f9',
            fontSize: '14px'
        },
        link: {
            color: '#0EA5E9',
            fontWeight: '600',
            textDecoration: 'none'
        },
        badge: {
            display: 'inline-block',
            padding: '4px 10px',
            fontSize: '12px',
            fontWeight: '500',
            borderRadius: '99px'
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
        actionBtn: {
            width: '36px',
            height: '36px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: '#f1f5f9',
            border: 'none',
            borderRadius: '8px',
            cursor: 'pointer',
            color: '#64748b',
            transition: 'all 0.15s'
        },
        pagination: {
            padding: '16px 20px',
            borderTop: '1px solid #e5e7eb',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center'
        }
    };

    return (
        <>
            {/* Top Bar */}
            <div style={styles.topbar}>
                <h1 style={styles.title}>Bills & Invoices</h1>
                <div style={styles.btnGroup}>
                    <button
                        style={{ ...styles.btn, ...styles.btnExport }}
                        onClick={handleExportExcel}
                        disabled={exporting}
                    >
                        <FiFileText size={16} /> Export Excel
                    </button>
                    <Link to="/bills/new" style={{ ...styles.btn, ...styles.btnPrimary, textDecoration: 'none' }}>
                        <FiPlus size={18} /> Create Bill
                    </Link>
                </div>
            </div>

            <div style={{ padding: '24px' }}>
                {/* Filters */}
                <div style={styles.filterCard}>
                    <form onSubmit={handleSearch} style={styles.filterRow}>
                        <div style={{ ...styles.formGroup, flex: 2 }}>
                            <label style={styles.label}>Search</label>
                            <input
                                type="text"
                                style={styles.input}
                                placeholder="Bill number, customer name, GSTIN..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                            />
                        </div>
                        <div style={styles.formGroup}>
                            <label style={styles.label}>Status</label>
                            <select
                                style={styles.input}
                                value={filters.status}
                                onChange={(e) => setFilters({ ...filters, status: e.target.value })}
                            >
                                <option value="">All</option>
                                <option value="issued">Issued</option>
                                <option value="paid">Paid</option>
                                <option value="cancelled">Cancelled</option>
                            </select>
                        </div>
                        <div style={styles.formGroup}>
                            <label style={styles.label}>From Date</label>
                            <input
                                type="date"
                                style={styles.input}
                                value={filters.startDate}
                                onChange={(e) => setFilters({ ...filters, startDate: e.target.value })}
                            />
                        </div>
                        <div style={styles.formGroup}>
                            <label style={styles.label}>To Date</label>
                            <input
                                type="date"
                                style={styles.input}
                                value={filters.endDate}
                                onChange={(e) => setFilters({ ...filters, endDate: e.target.value })}
                            />
                        </div>
                        <button type="submit" style={{ ...styles.btn, ...styles.btnSecondary }}>
                            <FiSearch size={16} /> Apply Filters
                        </button>
                    </form>
                </div>

                {/* Bills Table */}
                <div style={styles.tableCard}>
                    <table style={styles.table}>
                        <thead>
                            <tr>
                                <th style={styles.th}>Bill No.</th>
                                <th style={styles.th}>Date</th>
                                <th style={styles.th}>Customer</th>
                                <th style={styles.th}>GSTIN</th>
                                <th style={{ ...styles.th, textAlign: 'right' }}>Amount</th>
                                <th style={styles.th}>Status</th>
                                <th style={{ ...styles.th, textAlign: 'center' }}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr>
                                    <td colSpan="7" style={{ ...styles.td, textAlign: 'center', padding: '60px' }}>
                                        <div className="loading-spinner" style={{ margin: '0 auto' }}></div>
                                    </td>
                                </tr>
                            ) : bills.length > 0 ? (
                                bills.map((bill) => (
                                    <tr key={bill._id} style={{ transition: 'background 0.15s' }}
                                        onMouseEnter={(e) => e.currentTarget.style.background = '#fafafa'}
                                        onMouseLeave={(e) => e.currentTarget.style.background = 'white'}>
                                        <td style={styles.td}>
                                            <Link to={`/bills/${bill._id}`} style={styles.link}>
                                                {bill.billNumber}
                                            </Link>
                                        </td>
                                        <td style={styles.td}>{formatDate(bill.billDate)}</td>
                                        <td style={{ ...styles.td, fontWeight: 500 }}>{bill.vendorDetails?.companyName || '-'}</td>
                                        <td style={{ ...styles.td, fontFamily: 'monospace', fontSize: '12px', color: '#64748b' }}>
                                            {bill.vendorDetails?.gstin || '-'}
                                        </td>
                                        <td style={{ ...styles.td, textAlign: 'right', fontWeight: 600, color: '#0EA5E9' }}>
                                            {formatCurrency(bill.grandTotal)}
                                        </td>
                                        <td style={styles.td}>
                                            <span style={{
                                                ...styles.badge,
                                                ...(bill.status === 'issued' ? styles.badgeSuccess :
                                                    bill.status === 'cancelled' ? styles.badgeError : styles.badgeWarning)
                                            }}>
                                                {bill.status}
                                            </span>
                                        </td>
                                        <td style={{ ...styles.td, textAlign: 'center' }}>
                                            <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
                                                <Link to={`/bills/${bill._id}`} style={styles.actionBtn}>
                                                    <FiEye size={16} />
                                                </Link>
                                                <button
                                                    style={{ ...styles.actionBtn, opacity: bill.status === 'cancelled' ? 0.5 : 1 }}
                                                    onClick={() => handleDownloadPdf(bill)}
                                                    disabled={bill.status === 'cancelled'}
                                                >
                                                    <FiDownload size={16} />
                                                </button>
                                                <button
                                                    style={{ ...styles.actionBtn, background: '#FEE2E2', color: '#DC2626' }}
                                                    onClick={() => handleDeleteBill(bill)}
                                                    title="Delete Bill"
                                                >
                                                    <FiTrash2 size={16} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="7" style={{ ...styles.td, textAlign: 'center', padding: '60px', color: '#94a3b8' }}>
                                        No bills found
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>

                    {/* Pagination */}
                    {pagination.pages > 1 && (
                        <div style={styles.pagination}>
                            <span style={{ color: '#64748b', fontSize: '14px' }}>
                                Showing {bills.length} of {pagination.total} bills
                            </span>
                            <div style={{ display: 'flex', gap: '8px' }}>
                                <button
                                    style={{ ...styles.btn, ...styles.btnSecondary, padding: '8px 14px' }}
                                    disabled={pagination.page === 1}
                                    onClick={() => setPagination({ ...pagination, page: pagination.page - 1 })}
                                >
                                    Previous
                                </button>
                                <span style={{
                                    padding: '8px 14px',
                                    background: '#E0F2FE',
                                    borderRadius: '6px',
                                    fontWeight: 500,
                                    color: '#0284C7'
                                }}>
                                    {pagination.page} / {pagination.pages}
                                </span>
                                <button
                                    style={{ ...styles.btn, ...styles.btnSecondary, padding: '8px 14px' }}
                                    disabled={pagination.page === pagination.pages}
                                    onClick={() => setPagination({ ...pagination, page: pagination.page + 1 })}
                                >
                                    Next
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </>
    );
};

export default Bills;
