import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { billAPI } from '../api';
import {
    FiFileText,
    FiTrendingUp,
    FiCalendar,
    FiPlus,
    FiArrowRight,
    FiActivity
} from 'react-icons/fi';
import { FaRupeeSign } from 'react-icons/fa';

const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0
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

const Dashboard = () => {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchDashboard();
    }, []);

    const fetchDashboard = async () => {
        try {
            const response = await billAPI.getDashboard();
            setData(response.data.data);
        } catch (error) {
            console.error('Failed to fetch dashboard:', error);
        } finally {
            setLoading(false);
        }
    };

    const styles = {
        topbar: {
            background: 'white',
            padding: '14px 24px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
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
        btn: {
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
            padding: '12px 20px',
            fontSize: '14px',
            fontWeight: '600',
            borderRadius: '8px',
            border: 'none',
            cursor: 'pointer',
            background: 'linear-gradient(135deg, #0EA5E9, #0284C7)',
            color: 'white',
            boxShadow: '0 2px 8px rgba(14,165,233,0.3)',
            textDecoration: 'none',
            whiteSpace: 'nowrap'
        },
        statsGrid: {
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
            gap: '20px',
            marginBottom: '24px'
        },
        statCard: {
            background: 'white',
            borderRadius: '16px',
            padding: '24px',
            boxShadow: '0 4px 15px rgba(0,0,0,0.06)',
            display: 'flex',
            alignItems: 'flex-start',
            gap: '16px',
            transition: 'transform 0.2s, box-shadow 0.2s'
        },
        statIcon: {
            width: '56px',
            height: '56px',
            borderRadius: '14px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0
        },
        statValue: {
            fontSize: '26px',
            fontWeight: '700',
            color: '#1e293b',
            marginBottom: '4px'
        },
        statLabel: {
            fontSize: '13px',
            color: '#64748b'
        },
        card: {
            background: 'white',
            borderRadius: '16px',
            boxShadow: '0 4px 15px rgba(0,0,0,0.06)',
            overflow: 'hidden',
            marginBottom: '24px'
        },
        cardHeader: {
            padding: '20px 24px',
            borderBottom: '1px solid #e5e7eb',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center'
        },
        cardTitle: {
            fontSize: '16px',
            fontWeight: '600',
            color: '#1e293b',
            display: 'flex',
            alignItems: 'center',
            gap: '10px'
        },
        viewAllBtn: {
            display: 'flex',
            alignItems: 'center',
            gap: '4px',
            padding: '8px 14px',
            fontSize: '13px',
            fontWeight: '500',
            borderRadius: '8px',
            border: '1px solid #e2e8f0',
            background: 'white',
            color: '#64748b',
            cursor: 'pointer',
            textDecoration: 'none'
        },
        taxGrid: {
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
            gap: '0'
        },
        taxItem: {
            padding: '24px',
            borderRight: '1px solid #e5e7eb',
            textAlign: 'center'
        },
        taxLabel: {
            fontSize: '13px',
            color: '#64748b',
            marginBottom: '8px'
        },
        taxValue: {
            fontSize: '24px',
            fontWeight: '700'
        },
        tableWrapper: {
            overflowX: 'auto',
            WebkitOverflowScrolling: 'touch'
        },
        table: {
            width: '100%',
            minWidth: '550px',
            borderCollapse: 'collapse'
        },
        th: {
            padding: '14px 20px',
            background: '#f8fafc',
            fontWeight: '600',
            fontSize: '12px',
            textTransform: 'uppercase',
            color: '#64748b',
            textAlign: 'left',
            borderBottom: '1px solid #e5e7eb'
        },
        td: {
            padding: '16px 20px',
            borderBottom: '1px solid #f1f5f9',
            fontSize: '14px'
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
        }
    };

    if (loading) {
        return (
            <>
                <div style={styles.topbar}>
                    <h1 style={styles.title}>Dashboard</h1>
                </div>
                <div style={{ padding: '60px', textAlign: 'center' }}>
                    <div className="loading-spinner" style={{ margin: '0 auto' }}></div>
                </div>
            </>
        );
    }

    const totalTax = (data?.financialYear?.sgst || 0) + (data?.financialYear?.cgst || 0) + (data?.financialYear?.igst || 0);

    return (
        <>
            {/* Top Bar */}
            <div style={styles.topbar}>
                <div>
                    <h1 style={styles.title}>Dashboard</h1>
                    <p style={{ fontSize: '13px', color: '#64748b', marginTop: '2px' }}>Welcome back! Here's your business overview.</p>
                </div>
                <Link to="/bills/new" style={styles.btn}>
                    <FiPlus size={18} /> Create Bill
                </Link>
            </div>

            <div style={{ padding: '24px' }}>
                {/* Stats Cards */}
                <div style={styles.statsGrid}>
                    <div style={styles.statCard}>
                        <div style={{ ...styles.statIcon, background: 'linear-gradient(135deg, #0EA5E9, #0284C7)' }}>
                            <FaRupeeSign size={24} color="white" />
                        </div>
                        <div>
                            <div style={styles.statValue}>{formatCurrency(data?.today?.sales)}</div>
                            <div style={styles.statLabel}>Today's Sales ({data?.today?.count || 0} bills)</div>
                        </div>
                    </div>

                    <div style={styles.statCard}>
                        <div style={{ ...styles.statIcon, background: 'linear-gradient(135deg, #10B981, #059669)' }}>
                            <FiTrendingUp size={24} color="white" />
                        </div>
                        <div>
                            <div style={styles.statValue}>{formatCurrency(data?.month?.sales)}</div>
                            <div style={styles.statLabel}>This Month ({data?.month?.count || 0} bills)</div>
                        </div>
                    </div>

                    <div style={styles.statCard}>
                        <div style={{ ...styles.statIcon, background: 'linear-gradient(135deg, #8B5CF6, #7C3AED)' }}>
                            <FiCalendar size={24} color="white" />
                        </div>
                        <div>
                            <div style={styles.statValue}>{formatCurrency(data?.financialYear?.sales)}</div>
                            <div style={styles.statLabel}>Financial Year ({data?.financialYear?.count || 0} bills)</div>
                        </div>
                    </div>

                    <div style={styles.statCard}>
                        <div style={{ ...styles.statIcon, background: 'linear-gradient(135deg, #F59E0B, #D97706)' }}>
                            <FiFileText size={24} color="white" />
                        </div>
                        <div>
                            <div style={styles.statValue}>{data?.totalBills || 0}</div>
                            <div style={styles.statLabel}>Total Bills</div>
                        </div>
                    </div>
                </div>

                {/* Tax Summary */}
                <div style={styles.card}>
                    <div style={styles.cardHeader}>
                        <div style={styles.cardTitle}>
                            <FiActivity size={18} color="#0EA5E9" /> Tax Collection (Financial Year)
                        </div>
                    </div>
                    <div style={styles.taxGrid}>
                        <div style={styles.taxItem}>
                            <div style={styles.taxLabel}>SGST Collected</div>
                            <div style={{ ...styles.taxValue, color: '#0EA5E9' }}>
                                {formatCurrency(data?.financialYear?.sgst)}
                            </div>
                        </div>
                        <div style={styles.taxItem}>
                            <div style={styles.taxLabel}>CGST Collected</div>
                            <div style={{ ...styles.taxValue, color: '#0EA5E9' }}>
                                {formatCurrency(data?.financialYear?.cgst)}
                            </div>
                        </div>
                        <div style={styles.taxItem}>
                            <div style={styles.taxLabel}>IGST Collected</div>
                            <div style={{ ...styles.taxValue, color: '#8B5CF6' }}>
                                {formatCurrency(data?.financialYear?.igst)}
                            </div>
                        </div>
                        <div style={{ ...styles.taxItem, borderRight: 'none', background: '#f0fdf4' }}>
                            <div style={styles.taxLabel}>Total Tax</div>
                            <div style={{ ...styles.taxValue, color: '#10B981' }}>
                                {formatCurrency(totalTax)}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Recent Bills */}
                <div style={styles.card}>
                    <div style={styles.cardHeader}>
                        <div style={styles.cardTitle}>
                            <FiFileText size={18} color="#0EA5E9" /> Recent Bills
                        </div>
                        <Link to="/bills" style={styles.viewAllBtn}>
                            View All <FiArrowRight size={14} />
                        </Link>
                    </div>
                    <div style={styles.tableWrapper}>
                        <table style={styles.table}>
                            <thead>
                                <tr>
                                    <th style={styles.th}>Bill No.</th>
                                    <th style={styles.th}>Date</th>
                                    <th style={styles.th}>Customer</th>
                                    <th style={{ ...styles.th, textAlign: 'right' }}>Amount</th>
                                    <th style={styles.th}>Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {data?.recentBills?.length > 0 ? (
                                    data.recentBills.map((bill) => (
                                        <tr key={bill._id} style={{ transition: 'background 0.15s' }}
                                            onMouseEnter={(e) => e.currentTarget.style.background = '#fafafa'}
                                            onMouseLeave={(e) => e.currentTarget.style.background = 'white'}>
                                            <td style={styles.td}>
                                                <Link to={`/bills/${bill._id}`} style={{ color: '#0EA5E9', fontWeight: 600, textDecoration: 'none' }}>
                                                    {bill.billNumber}
                                                </Link>
                                            </td>
                                            <td style={styles.td}>{formatDate(bill.billDate)}</td>
                                            <td style={{ ...styles.td, fontWeight: 500 }}>{bill.vendorDetails?.companyName || '-'}</td>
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
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan="5" style={{ ...styles.td, textAlign: 'center', padding: '60px', color: '#94a3b8' }}>
                                            No bills found. <Link to="/bills/new" style={{ color: '#0EA5E9' }}>Create your first bill</Link>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </>
    );
};

export default Dashboard;
