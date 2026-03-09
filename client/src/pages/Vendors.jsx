import { useState, useEffect } from 'react';
import { vendorAPI } from '../api';
import toast from 'react-hot-toast';
import { FiPlus, FiSearch, FiEdit2, FiTrash2, FiX, FiUsers, FiMapPin, FiPhone, FiMail } from 'react-icons/fi';

const initialFormState = {
    companyName: '',
    gstin: '',
    address: '',
    state: '',
    stateCode: '',
    contactPerson: '',
    phone: '',
    email: ''
};

const Vendors = () => {
    const [vendors, setVendors] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [showModal, setShowModal] = useState(false);
    const [editingVendor, setEditingVendor] = useState(null);
    const [formData, setFormData] = useState(initialFormState);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        fetchVendors();
    }, []);

    const fetchVendors = async () => {
        try {
            setLoading(true);
            const response = await vendorAPI.getAll({ search: search || undefined });
            setVendors(response.data.data);
        } catch (error) {
            toast.error('Failed to fetch vendors');
        } finally {
            setLoading(false);
        }
    };

    const handleSearch = (e) => {
        e.preventDefault();
        fetchVendors();
    };

    const openAddModal = () => {
        setEditingVendor(null);
        setFormData(initialFormState);
        setShowModal(true);
    };

    const openEditModal = (vendor) => {
        setEditingVendor(vendor);
        setFormData({
            companyName: vendor.companyName,
            gstin: vendor.gstin,
            address: vendor.address,
            state: vendor.state,
            stateCode: vendor.stateCode,
            contactPerson: vendor.contactPerson || '',
            phone: vendor.phone || '',
            email: vendor.email || ''
        });
        setShowModal(true);
    };

    const closeModal = () => {
        setShowModal(false);
        setEditingVendor(null);
        setFormData(initialFormState);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!formData.companyName || !formData.gstin || !formData.address || !formData.state || !formData.stateCode) {
            toast.error('Please fill all required fields');
            return;
        }

        const gstinRegex = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;
        if (!gstinRegex.test(formData.gstin)) {
            toast.error('Please enter a valid GSTIN format');
            return;
        }

        setSaving(true);

        try {
            if (editingVendor) {
                await vendorAPI.update(editingVendor._id, formData);
                toast.success('Vendor updated successfully');
            } else {
                await vendorAPI.create(formData);
                toast.success('Vendor created successfully');
            }
            closeModal();
            fetchVendors();
        } catch (error) {
            toast.error(error.response?.data?.message || 'Operation failed');
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (vendor) => {
        if (!window.confirm(`Are you sure you want to delete ${vendor.companyName}?`)) {
            return;
        }

        try {
            await vendorAPI.delete(vendor._id);
            toast.success('Vendor deleted');
            fetchVendors();
        } catch (error) {
            toast.error('Failed to delete vendor');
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
        subtitle: {
            fontSize: '13px',
            color: '#64748b',
            marginTop: '2px'
        },
        btn: {
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
            padding: '12px 18px',
            fontSize: '14px',
            fontWeight: '600',
            borderRadius: '8px',
            border: 'none',
            cursor: 'pointer',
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
        searchCard: {
            background: 'white',
            borderRadius: '12px',
            padding: '20px',
            marginBottom: '20px',
            boxShadow: '0 1px 3px rgba(0,0,0,0.08)'
        },
        input: {
            width: '100%',
            padding: '12px 16px',
            fontSize: '14px',
            border: '1px solid #e2e8f0',
            borderRadius: '8px',
            background: '#f8fafc'
        },
        tableCard: {
            background: 'white',
            borderRadius: '16px',
            boxShadow: '0 4px 15px rgba(0,0,0,0.06)',
            overflowX: 'auto',
            WebkitOverflowScrolling: 'touch'
        },
        table: {
            width: '100%',
            minWidth: '650px',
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
        deleteBtn: {
            background: '#FEE2E2',
            color: '#DC2626'
        },
        modalOverlay: {
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(0,0,0,0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            padding: '20px'
        },
        modal: {
            background: 'white',
            borderRadius: '16px',
            width: '100%',
            maxWidth: '600px',
            maxHeight: '90vh',
            overflow: 'auto',
            boxShadow: '0 25px 50px rgba(0,0,0,0.25)'
        },
        modalHeader: {
            padding: '20px 24px',
            borderBottom: '1px solid #e5e7eb',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center'
        },
        modalTitle: {
            fontSize: '18px',
            fontWeight: '600',
            color: '#1e293b'
        },
        modalClose: {
            width: '36px',
            height: '36px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: '#f1f5f9',
            border: 'none',
            borderRadius: '8px',
            cursor: 'pointer',
            color: '#64748b'
        },
        modalBody: {
            padding: '24px'
        },
        modalFooter: {
            padding: '20px 24px',
            borderTop: '1px solid #e5e7eb',
            display: 'flex',
            justifyContent: 'flex-end',
            gap: '12px'
        },
        formGrid: {
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '16px'
        },
        formGroup: {
            marginBottom: '0'
        },
        label: {
            display: 'block',
            fontSize: '13px',
            fontWeight: '500',
            color: '#64748b',
            marginBottom: '6px'
        },
        formInput: {
            width: '100%',
            padding: '10px 14px',
            fontSize: '14px',
            border: '1px solid #e2e8f0',
            borderRadius: '8px',
            background: '#f8fafc'
        },
        textarea: {
            width: '100%',
            padding: '10px 14px',
            fontSize: '14px',
            border: '1px solid #e2e8f0',
            borderRadius: '8px',
            background: '#f8fafc',
            resize: 'vertical',
            minHeight: '80px'
        }
    };

    return (
        <>
            {/* Top Bar */}
            <div style={styles.topbar}>
                <div>
                    <h1 style={styles.title}>Vendors / Customers</h1>
                    <p style={styles.subtitle}>Manage your customer database</p>
                </div>
                <button style={{ ...styles.btn, ...styles.btnPrimary }} onClick={openAddModal}>
                    <FiPlus size={18} /> Add Vendor
                </button>
            </div>

            <div style={{ padding: '24px' }}>
                {/* Search */}
                <div style={styles.searchCard}>
                    <form onSubmit={handleSearch} style={{ display: 'flex', gap: '12px' }}>
                        <div style={{ flex: 1, position: 'relative' }}>
                            <FiSearch style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
                            <input
                                type="text"
                                style={{ ...styles.input, paddingLeft: '40px' }}
                                placeholder="Search by company name or GSTIN..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                            />
                        </div>
                        <button type="submit" style={{ ...styles.btn, ...styles.btnPrimary }}>
                            <FiSearch size={16} /> Search
                        </button>
                    </form>
                </div>

                {/* Vendors Table */}
                <div style={styles.tableCard}>
                    <table style={styles.table}>
                        <thead>
                            <tr>
                                <th style={styles.th}>Company Name</th>
                                <th style={styles.th}>GSTIN</th>
                                <th style={styles.th}>State</th>
                                <th style={styles.th}>Contact Person</th>
                                <th style={styles.th}>Phone</th>
                                <th style={{ ...styles.th, textAlign: 'center' }}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr>
                                    <td colSpan="6" style={{ ...styles.td, textAlign: 'center', padding: '60px' }}>
                                        <div className="loading-spinner" style={{ margin: '0 auto' }}></div>
                                    </td>
                                </tr>
                            ) : vendors.length > 0 ? (
                                vendors.map((vendor) => (
                                    <tr key={vendor._id} style={{ transition: 'background 0.15s' }}
                                        onMouseEnter={(e) => e.currentTarget.style.background = '#fafafa'}
                                        onMouseLeave={(e) => e.currentTarget.style.background = 'white'}>
                                        <td style={{ ...styles.td, fontWeight: 600, color: '#1e293b' }}>{vendor.companyName}</td>
                                        <td style={{ ...styles.td, fontFamily: 'monospace', fontSize: '12px', color: '#64748b' }}>{vendor.gstin}</td>
                                        <td style={styles.td}>{vendor.state} ({vendor.stateCode})</td>
                                        <td style={styles.td}>{vendor.contactPerson || '-'}</td>
                                        <td style={styles.td}>{vendor.phone || '-'}</td>
                                        <td style={{ ...styles.td, textAlign: 'center' }}>
                                            <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
                                                <button style={styles.actionBtn} onClick={() => openEditModal(vendor)}>
                                                    <FiEdit2 size={16} />
                                                </button>
                                                <button style={{ ...styles.actionBtn, ...styles.deleteBtn }} onClick={() => handleDelete(vendor)}>
                                                    <FiTrash2 size={16} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="6" style={{ ...styles.td, textAlign: 'center', padding: '60px', color: '#94a3b8' }}>
                                        No vendors found. {!search && <button onClick={openAddModal} style={{ color: '#0EA5E9', background: 'none', border: 'none', cursor: 'pointer', fontWeight: 500 }}>Add your first vendor</button>}
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Add/Edit Modal */}
            {showModal && (
                <div style={styles.modalOverlay} onClick={closeModal}>
                    <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
                        <div style={styles.modalHeader}>
                            <h3 style={styles.modalTitle}>
                                <FiUsers style={{ marginRight: '10px', verticalAlign: 'middle' }} />
                                {editingVendor ? 'Edit Vendor' : 'Add New Vendor'}
                            </h3>
                            <button style={styles.modalClose} onClick={closeModal}>
                                <FiX size={18} />
                            </button>
                        </div>
                        <form onSubmit={handleSubmit}>
                            <div style={styles.modalBody}>
                                <div style={styles.formGrid}>
                                    <div style={{ ...styles.formGroup, gridColumn: 'span 2' }}>
                                        <label style={styles.label}>Company Name *</label>
                                        <input
                                            type="text"
                                            style={styles.formInput}
                                            placeholder="Enter company name"
                                            value={formData.companyName}
                                            onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
                                            required
                                        />
                                    </div>
                                    <div style={styles.formGroup}>
                                        <label style={styles.label}>GSTIN *</label>
                                        <input
                                            type="text"
                                            style={{ ...styles.formInput, fontFamily: 'monospace' }}
                                            placeholder="15-character GSTIN"
                                            maxLength="15"
                                            value={formData.gstin}
                                            onChange={(e) => setFormData({ ...formData, gstin: e.target.value.toUpperCase() })}
                                            required
                                        />
                                    </div>
                                    <div style={styles.formGroup}>
                                        <label style={styles.label}>State *</label>
                                        <input
                                            type="text"
                                            style={styles.formInput}
                                            placeholder="State name"
                                            value={formData.state}
                                            onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                                            required
                                        />
                                    </div>
                                    <div style={styles.formGroup}>
                                        <label style={styles.label}>State Code *</label>
                                        <input
                                            type="text"
                                            style={styles.formInput}
                                            placeholder="e.g. 30"
                                            maxLength="2"
                                            value={formData.stateCode}
                                            onChange={(e) => setFormData({ ...formData, stateCode: e.target.value })}
                                            required
                                        />
                                    </div>
                                    <div style={styles.formGroup}>
                                        <label style={styles.label}>Contact Person</label>
                                        <input
                                            type="text"
                                            style={styles.formInput}
                                            placeholder="Contact name"
                                            value={formData.contactPerson}
                                            onChange={(e) => setFormData({ ...formData, contactPerson: e.target.value })}
                                        />
                                    </div>
                                    <div style={{ ...styles.formGroup, gridColumn: 'span 2' }}>
                                        <label style={styles.label}>Address *</label>
                                        <textarea
                                            style={styles.textarea}
                                            placeholder="Full address"
                                            value={formData.address}
                                            onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                                            required
                                        ></textarea>
                                    </div>
                                    <div style={styles.formGroup}>
                                        <label style={styles.label}>Phone</label>
                                        <input
                                            type="text"
                                            style={styles.formInput}
                                            placeholder="Phone number"
                                            value={formData.phone}
                                            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                        />
                                    </div>
                                    <div style={styles.formGroup}>
                                        <label style={styles.label}>Email</label>
                                        <input
                                            type="email"
                                            style={styles.formInput}
                                            placeholder="Email address"
                                            value={formData.email}
                                            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                        />
                                    </div>
                                </div>
                            </div>
                            <div style={styles.modalFooter}>
                                <button type="button" style={{ ...styles.btn, ...styles.btnSecondary }} onClick={closeModal}>
                                    Cancel
                                </button>
                                <button type="submit" style={{ ...styles.btn, ...styles.btnPrimary }} disabled={saving}>
                                    {saving ? 'Saving...' : (editingVendor ? 'Update Vendor' : 'Add Vendor')}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </>
    );
};

export default Vendors;
