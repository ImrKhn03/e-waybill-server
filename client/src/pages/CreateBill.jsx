import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { billAPI, vendorAPI, hsnAPI } from '../api';
import toast from 'react-hot-toast';
import { FiPlus, FiTrash2, FiSave, FiX, FiSearch, FiUser, FiTruck, FiFileText } from 'react-icons/fi';
import { FaRupeeSign } from 'react-icons/fa';

const emptyItem = {
    description: '',
    hsnSacCode: '',
    quantity: '',
    rate: '',
    perUnit: 'Kg',
    totalAmount: 0
};

const CreateBill = () => {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [nextBillNumber, setNextBillNumber] = useState('');
    const [vendors, setVendors] = useState([]);
    const [hsnCodes, setHsnCodes] = useState([]);
    const [vendorSearch, setVendorSearch] = useState('');
    const [showVendorDropdown, setShowVendorDropdown] = useState(false);

    const [formData, setFormData] = useState({
        billDate: new Date().toISOString().split('T')[0],
        reverseCharge: false,
        transportMode: 'Road',
        vehicleNo: '',
        supplyDateTime: '',
        placeOfSupply: 'Goa',
        vendorId: '',
        vendorDetails: {
            companyName: '',
            gstin: '',
            address: '',
            state: '',
            stateCode: ''
        },
        items: [{ ...emptyItem }],
        sgstPercent: 9,
        cgstPercent: 9,
        igstPercent: 0,
        freight: 0
    });

    const [calculations, setCalculations] = useState({
        subtotal: 0,
        sgstAmount: 0,
        cgstAmount: 0,
        igstAmount: 0,
        grandTotal: 0
    });

    useEffect(() => {
        fetchInitialData();
    }, []);

    useEffect(() => {
        calculateTotals();
    }, [formData.items, formData.sgstPercent, formData.cgstPercent, formData.igstPercent, formData.freight]);

    const fetchInitialData = async () => {
        try {
            const [billNumberRes, hsnRes] = await Promise.all([
                billAPI.getNextNumber(),
                hsnAPI.getAll()
            ]);
            setNextBillNumber(billNumberRes.data.data.billNumber);
            setHsnCodes(hsnRes.data.data);
        } catch (error) {
            console.error('Failed to fetch initial data:', error);
        }
    };

    const searchVendors = async (search) => {
        setVendorSearch(search);
        setFormData({
            ...formData,
            vendorDetails: { ...formData.vendorDetails, companyName: search }
        });

        if (search.length >= 2) {
            try {
                const response = await vendorAPI.getAll({ search, limit: 10 });
                setVendors(response.data.data);
                setShowVendorDropdown(true);
            } catch (error) {
                console.error('Vendor search failed:', error);
            }
        } else {
            setVendors([]);
            setShowVendorDropdown(false);
        }
    };

    const selectVendor = (vendor) => {
        setFormData({
            ...formData,
            vendorId: vendor._id,
            vendorDetails: {
                companyName: vendor.companyName,
                gstin: vendor.gstin,
                address: vendor.address,
                state: vendor.state,
                stateCode: vendor.stateCode
            }
        });
        setVendorSearch(vendor.companyName);
        setShowVendorDropdown(false);

        // Auto-switch to IGST if inter-state
        if (vendor.stateCode !== '30') {
            setFormData(prev => ({
                ...prev,
                sgstPercent: 0,
                cgstPercent: 0,
                igstPercent: 18
            }));
        }
    };

    const calculateTotals = () => {
        const subtotal = formData.items.reduce((sum, item) => {
            const qty = parseFloat(item.quantity) || 0;
            const rate = parseFloat(item.rate) || 0;
            return sum + (qty * rate);
        }, 0);

        const sgstAmount = (subtotal * formData.sgstPercent) / 100;
        const cgstAmount = (subtotal * formData.cgstPercent) / 100;
        const igstAmount = (subtotal * formData.igstPercent) / 100;
        const freight = parseFloat(formData.freight) || 0;
        const grandTotal = subtotal + sgstAmount + cgstAmount + igstAmount + freight;

        setCalculations({ subtotal, sgstAmount, cgstAmount, igstAmount, grandTotal });
    };

    const updateItem = (index, field, value) => {
        const newItems = [...formData.items];
        newItems[index] = { ...newItems[index], [field]: value };

        if (field === 'quantity' || field === 'rate') {
            const qty = parseFloat(newItems[index].quantity) || 0;
            const rate = parseFloat(newItems[index].rate) || 0;
            newItems[index].totalAmount = qty * rate;
        }

        setFormData({ ...formData, items: newItems });
    };

    const addItem = () => {
        setFormData({ ...formData, items: [...formData.items, { ...emptyItem }] });
    };

    const removeItem = (index) => {
        if (formData.items.length === 1) return;
        const newItems = formData.items.filter((_, i) => i !== index);
        setFormData({ ...formData, items: newItems });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!formData.vendorDetails.companyName) {
            toast.error('Please enter customer name');
            return;
        }

        const validItems = formData.items.filter(item =>
            item.description && item.quantity && item.rate
        );

        if (validItems.length === 0) {
            toast.error('Please add at least one item');
            return;
        }

        setLoading(true);

        try {
            const response = await billAPI.create({
                ...formData,
                items: validItems.map(item => ({
                    ...item,
                    quantity: parseFloat(item.quantity),
                    rate: parseFloat(item.rate)
                }))
            });

            toast.success(`Bill ${response.data.data.billNumber} created!`);
            navigate(`/bills/${response.data.data._id}`);
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to create bill');
        } finally {
            setLoading(false);
        }
    };

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('en-IN', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        }).format(amount || 0);
    };

    const styles = {
        section: {
            background: 'white',
            borderRadius: '12px',
            marginBottom: '20px',
            boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
            overflow: 'hidden'
        },
        sectionHeader: {
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            padding: '16px 20px',
            borderBottom: '1px solid #e5e7eb',
            background: 'linear-gradient(to right, #f8fafc, #fff)'
        },
        sectionIcon: {
            width: '36px',
            height: '36px',
            borderRadius: '8px',
            background: '#0EA5E9',
            color: 'white',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
        },
        sectionTitle: {
            fontSize: '16px',
            fontWeight: '600',
            color: '#1e293b'
        },
        sectionBody: {
            padding: '20px'
        },
        grid2: {
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
            gap: '16px'
        },
        grid3: {
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '16px'
        },
        grid4: {
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
            gap: '16px'
        },
        label: {
            display: 'block',
            fontSize: '13px',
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
            background: '#f8fafc',
            outline: 'none',
            transition: 'all 0.2s'
        },
        inputFocus: {
            borderColor: '#0EA5E9',
            background: 'white',
            boxShadow: '0 0 0 3px rgba(14,165,233,0.1)'
        },
        billNumber: {
            fontSize: '18px',
            fontWeight: '700',
            color: '#0EA5E9',
            padding: '10px 14px',
            background: '#E0F2FE',
            borderRadius: '8px',
            textAlign: 'center'
        },
        dropdown: {
            position: 'absolute',
            top: '100%',
            left: 0,
            right: 0,
            background: 'white',
            border: '1px solid #e2e8f0',
            borderRadius: '8px',
            boxShadow: '0 10px 25px rgba(0,0,0,0.15)',
            zIndex: 1001,
            maxHeight: '200px',
            overflowY: 'auto'
        },
        dropdownItem: {
            padding: '12px 16px',
            cursor: 'pointer',
            borderBottom: '1px solid #f1f5f9',
            transition: 'background 0.15s'
        },
        table: {
            width: '100%',
            borderCollapse: 'collapse'
        },
        th: {
            padding: '14px 12px',
            background: '#0EA5E9',
            color: 'white',
            fontWeight: '600',
            fontSize: '13px',
            textAlign: 'left'
        },
        td: {
            padding: '10px 8px',
            borderBottom: '1px solid #f1f5f9'
        },
        tableInput: {
            width: '100%',
            padding: '10px 12px',
            fontSize: '14px',
            border: '1px solid #e2e8f0',
            borderRadius: '6px',
            background: 'white'
        },
        addItemBtn: {
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            padding: '10px 16px',
            background: '#E0F2FE',
            color: '#0284C7',
            border: 'none',
            borderRadius: '8px',
            fontSize: '14px',
            fontWeight: '500',
            cursor: 'pointer'
        },
        deleteBtn: {
            width: '36px',
            height: '36px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: '#FEE2E2',
            color: '#DC2626',
            border: 'none',
            borderRadius: '8px',
            cursor: 'pointer'
        },
        totalRow: {
            display: 'flex',
            justifyContent: 'space-between',
            padding: '10px 16px',
            background: '#f8fafc',
            borderRadius: '6px',
            marginBottom: '6px',
            fontSize: '14px'
        },
        grandTotal: {
            display: 'flex',
            justifyContent: 'space-between',
            padding: '14px 16px',
            background: 'linear-gradient(135deg, #0EA5E9, #0284C7)',
            borderRadius: '8px',
            color: 'white',
            fontWeight: '700',
            fontSize: '18px'
        }
    };

    return (
        <>
            {/* Top Bar */}
            <div style={{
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
            }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div style={{
                        width: '40px',
                        height: '40px',
                        background: 'linear-gradient(135deg, #0EA5E9, #0284C7)',
                        borderRadius: '10px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: 'white',
                        flexShrink: 0
                    }}>
                        <FiFileText size={20} />
                    </div>
                    <div>
                        <h1 style={{ fontSize: '18px', fontWeight: '600', color: '#1e293b', margin: 0 }}>Create Invoice</h1>
                    </div>
                </div>
            </div>

            {/* Main Content */}
            <div style={{ padding: '24px' }}>
                <form id="billForm" onSubmit={handleSubmit}>

                    {/* Invoice Details */}
                    <div style={styles.section}>
                        <div style={styles.sectionHeader}>
                            <div style={styles.sectionIcon}><FiFileText size={18} /></div>
                            <span style={styles.sectionTitle}>Invoice Details</span>
                        </div>
                        <div style={styles.sectionBody}>
                            <div style={styles.grid4}>
                                <div>
                                    <label style={styles.label}>Invoice Number</label>
                                    <div style={styles.billNumber}>{nextBillNumber}</div>
                                </div>
                                <div>
                                    <label style={styles.label}>Invoice Date *</label>
                                    <input
                                        type="date"
                                        style={styles.input}
                                        value={formData.billDate}
                                        onChange={(e) => setFormData({ ...formData, billDate: e.target.value })}
                                        required
                                    />
                                </div>
                                <div>
                                    <label style={styles.label}>Place of Supply</label>
                                    <input
                                        type="text"
                                        style={styles.input}
                                        value={formData.placeOfSupply}
                                        onChange={(e) => setFormData({ ...formData, placeOfSupply: e.target.value })}
                                    />
                                </div>
                                <div>
                                    <label style={styles.label}>Reverse Charge</label>
                                    <select
                                        style={styles.input}
                                        value={formData.reverseCharge}
                                        onChange={(e) => setFormData({ ...formData, reverseCharge: e.target.value === 'true' })}
                                    >
                                        <option value="false">No</option>
                                        <option value="true">Yes</option>
                                    </select>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Customer Details */}
                    <div style={styles.section}>
                        <div style={styles.sectionHeader}>
                            <div style={styles.sectionIcon}><FiUser size={18} /></div>
                            <span style={styles.sectionTitle}>Customer Details</span>
                        </div>
                        <div style={styles.sectionBody}>
                            <div style={styles.grid2}>
                                <div style={{ position: 'relative' }}>
                                    <label style={styles.label}>Customer Name *</label>
                                    <div style={{ position: 'relative' }}>
                                        <FiSearch style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
                                        <input
                                            type="text"
                                            style={{ ...styles.input, paddingLeft: '36px' }}
                                            placeholder="Search or enter customer name..."
                                            value={vendorSearch}
                                            onChange={(e) => searchVendors(e.target.value)}
                                            onFocus={() => vendors.length > 0 && setShowVendorDropdown(true)}
                                        />
                                    </div>
                                    {showVendorDropdown && vendors.length > 0 && (
                                        <div style={styles.dropdown}>
                                            {vendors.map(vendor => (
                                                <div
                                                    key={vendor._id}
                                                    style={styles.dropdownItem}
                                                    onClick={() => selectVendor(vendor)}
                                                    onMouseEnter={(e) => e.target.style.background = '#f1f5f9'}
                                                    onMouseLeave={(e) => e.target.style.background = 'white'}
                                                >
                                                    <div style={{ fontWeight: 500 }}>{vendor.companyName}</div>
                                                    <div style={{ fontSize: '12px', color: '#64748b' }}>{vendor.gstin}</div>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                                <div>
                                    <label style={styles.label}>GSTIN</label>
                                    <input
                                        type="text"
                                        style={{ ...styles.input, fontFamily: 'monospace' }}
                                        placeholder="15-character GSTIN"
                                        maxLength="15"
                                        value={formData.vendorDetails.gstin}
                                        onChange={(e) => setFormData({
                                            ...formData,
                                            vendorDetails: { ...formData.vendorDetails, gstin: e.target.value.toUpperCase() }
                                        })}
                                    />
                                </div>
                                <div>
                                    <label style={styles.label}>Address</label>
                                    <input
                                        type="text"
                                        style={styles.input}
                                        placeholder="Full address"
                                        value={formData.vendorDetails.address}
                                        onChange={(e) => setFormData({
                                            ...formData,
                                            vendorDetails: { ...formData.vendorDetails, address: e.target.value }
                                        })}
                                    />
                                </div>
                                <div>
                                    <label style={styles.label}>State</label>
                                    <input
                                        type="text"
                                        style={styles.input}
                                        placeholder="State"
                                        value={formData.vendorDetails.state}
                                        onChange={(e) => setFormData({
                                            ...formData,
                                            vendorDetails: { ...formData.vendorDetails, state: e.target.value }
                                        })}
                                    />
                                </div>
                                <div>
                                    <label style={styles.label}>State Code</label>
                                    <input
                                        type="text"
                                        style={styles.input}
                                        placeholder="e.g. 30"
                                        maxLength="2"
                                        value={formData.vendorDetails.stateCode}
                                        onChange={(e) => setFormData({
                                            ...formData,
                                            vendorDetails: { ...formData.vendorDetails, stateCode: e.target.value }
                                        })}
                                    />
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Transport Details */}
                    <div style={styles.section}>
                        <div style={styles.sectionHeader}>
                            <div style={styles.sectionIcon}><FiTruck size={18} /></div>
                            <span style={styles.sectionTitle}>Transport Details</span>
                        </div>
                        <div style={styles.sectionBody}>
                            <div style={styles.grid3}>
                                <div>
                                    <label style={styles.label}>Transport Mode</label>
                                    <select
                                        style={styles.input}
                                        value={formData.transportMode}
                                        onChange={(e) => setFormData({ ...formData, transportMode: e.target.value })}
                                    >
                                        <option value="Road">Road</option>
                                        <option value="Rail">Rail</option>
                                        <option value="Air">Air</option>
                                        <option value="Ship">Ship</option>
                                    </select>
                                </div>
                                <div>
                                    <label style={styles.label}>Vehicle Number</label>
                                    <input
                                        type="text"
                                        style={styles.input}
                                        placeholder="GA-XX-XX-XXXX"
                                        value={formData.vehicleNo}
                                        onChange={(e) => setFormData({ ...formData, vehicleNo: e.target.value.toUpperCase() })}
                                    />
                                </div>
                                <div>
                                    <label style={styles.label}>Freight (₹)</label>
                                    <input
                                        type="number"
                                        style={styles.input}
                                        placeholder="0.00"
                                        value={formData.freight}
                                        onChange={(e) => setFormData({ ...formData, freight: e.target.value })}
                                    />
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Line Items */}
                    <div style={styles.section}>
                        <div style={{ ...styles.sectionHeader, justifyContent: 'space-between' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                <div style={styles.sectionIcon}><FaRupeeSign size={18} /></div>
                                <span style={styles.sectionTitle}>Line Items</span>
                            </div>
                            <button type="button" style={styles.addItemBtn} onClick={addItem}>
                                <FiPlus /> Add Item
                            </button>
                        </div>
                        <div style={{ overflowX: 'auto' }}>
                            <table style={styles.table}>
                                <thead>
                                    <tr>
                                        <th style={{ ...styles.th, width: '5%', textAlign: 'center' }}>#</th>
                                        <th style={{ ...styles.th, width: '30%' }}>Description</th>
                                        <th style={{ ...styles.th, width: '12%' }}>HSN/SAC</th>
                                        <th style={{ ...styles.th, width: '10%', textAlign: 'center' }}>Qty</th>
                                        <th style={{ ...styles.th, width: '12%', textAlign: 'right' }}>Rate (₹)</th>
                                        <th style={{ ...styles.th, width: '10%', textAlign: 'center' }}>Unit</th>
                                        <th style={{ ...styles.th, width: '14%', textAlign: 'right' }}>Amount (₹)</th>
                                        <th style={{ ...styles.th, width: '7%', textAlign: 'center' }}></th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {formData.items.map((item, index) => (
                                        <tr key={index}>
                                            <td style={{ ...styles.td, textAlign: 'center', fontWeight: 600, color: '#64748b' }}>{index + 1}</td>
                                            <td style={styles.td}>
                                                <input
                                                    type="text"
                                                    style={styles.tableInput}
                                                    placeholder="Description of goods"
                                                    value={item.description}
                                                    onChange={(e) => updateItem(index, 'description', e.target.value)}
                                                />
                                            </td>
                                            <td style={styles.td}>
                                                <input
                                                    type="text"
                                                    style={{ ...styles.tableInput, textAlign: 'center' }}
                                                    placeholder="HSN"
                                                    value={item.hsnSacCode}
                                                    onChange={(e) => updateItem(index, 'hsnSacCode', e.target.value)}
                                                />
                                            </td>
                                            <td style={styles.td}>
                                                <input
                                                    type="number"
                                                    style={{ ...styles.tableInput, textAlign: 'center' }}
                                                    placeholder="0"
                                                    value={item.quantity}
                                                    onChange={(e) => updateItem(index, 'quantity', e.target.value)}
                                                />
                                            </td>
                                            <td style={styles.td}>
                                                <input
                                                    type="number"
                                                    style={{ ...styles.tableInput, textAlign: 'right' }}
                                                    placeholder="0.00"
                                                    value={item.rate}
                                                    onChange={(e) => updateItem(index, 'rate', e.target.value)}
                                                />
                                            </td>
                                            <td style={styles.td}>
                                                <select
                                                    style={styles.tableInput}
                                                    value={item.perUnit}
                                                    onChange={(e) => updateItem(index, 'perUnit', e.target.value)}
                                                >
                                                    <option value="Kg">Kg</option>
                                                    <option value="Ton">Ton</option>
                                                    <option value="Pcs">Pcs</option>
                                                    <option value="Nos">Nos</option>
                                                    <option value="Mtr">Mtr</option>
                                                </select>
                                            </td>
                                            <td style={{ ...styles.td, textAlign: 'right', fontWeight: 600, fontSize: '15px', color: '#0EA5E9' }}>
                                                ₹ {formatCurrency(item.totalAmount)}
                                            </td>
                                            <td style={{ ...styles.td, textAlign: 'center' }}>
                                                <button
                                                    type="button"
                                                    style={{ ...styles.deleteBtn, opacity: formData.items.length === 1 ? 0.4 : 1 }}
                                                    onClick={() => removeItem(index)}
                                                    disabled={formData.items.length === 1}
                                                >
                                                    <FiTrash2 size={16} />
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    {/* Tax & Totals */}
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px' }}>
                        {/* Tax Configuration */}
                        <div style={styles.section}>
                            <div style={styles.sectionHeader}>
                                <span style={styles.sectionTitle}>Tax Configuration</span>
                            </div>
                            <div style={styles.sectionBody}>
                                <div style={styles.grid2}>
                                    <div>
                                        <label style={styles.label}>SGST %</label>
                                        <input
                                            type="number"
                                            style={styles.input}
                                            value={formData.sgstPercent}
                                            onChange={(e) => setFormData({ ...formData, sgstPercent: parseFloat(e.target.value) || 0 })}
                                        />
                                    </div>
                                    <div>
                                        <label style={styles.label}>CGST %</label>
                                        <input
                                            type="number"
                                            style={styles.input}
                                            value={formData.cgstPercent}
                                            onChange={(e) => setFormData({ ...formData, cgstPercent: parseFloat(e.target.value) || 0 })}
                                        />
                                    </div>
                                    <div>
                                        <label style={styles.label}>IGST % (for inter-state)</label>
                                        <input
                                            type="number"
                                            style={styles.input}
                                            value={formData.igstPercent}
                                            onChange={(e) => setFormData({ ...formData, igstPercent: parseFloat(e.target.value) || 0 })}
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Invoice Summary */}
                        <div style={styles.section}>
                            <div style={styles.sectionHeader}>
                                <span style={styles.sectionTitle}>Invoice Summary</span>
                            </div>
                            <div style={styles.sectionBody}>
                                <div style={styles.totalRow}>
                                    <span>Subtotal</span>
                                    <span style={{ fontWeight: 500 }}>₹ {formatCurrency(calculations.subtotal)}</span>
                                </div>
                                <div style={styles.totalRow}>
                                    <span>SGST @ {formData.sgstPercent}%</span>
                                    <span>₹ {formatCurrency(calculations.sgstAmount)}</span>
                                </div>
                                <div style={styles.totalRow}>
                                    <span>CGST @ {formData.cgstPercent}%</span>
                                    <span>₹ {formatCurrency(calculations.cgstAmount)}</span>
                                </div>
                                {formData.igstPercent > 0 && (
                                    <div style={styles.totalRow}>
                                        <span>IGST @ {formData.igstPercent}%</span>
                                        <span>₹ {formatCurrency(calculations.igstAmount)}</span>
                                    </div>
                                )}
                                <div style={styles.totalRow}>
                                    <span>Freight</span>
                                    <span>₹ {formatCurrency(parseFloat(formData.freight) || 0)}</span>
                                </div>
                                <div style={{ ...styles.grandTotal, marginTop: '10px' }}>
                                    <span>Grand Total</span>
                                    <span>₹ {formatCurrency(calculations.grandTotal)}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                    {/* Action Buttons (Bottom) */}
                    <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', marginTop: '24px', flexWrap: 'wrap' }}>
                        <button
                            type="button"
                            onClick={() => navigate('/bills')}
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                gap: '8px',
                                padding: '14px 24px',
                                background: 'white',
                                color: '#64748b',
                                border: '1px solid #e2e8f0',
                                borderRadius: '8px',
                                fontSize: '15px',
                                fontWeight: '600',
                                cursor: 'pointer',
                                whiteSpace: 'nowrap',
                                flex: '1 1 auto'
                            }}
                        >
                            <FiX size={18} /> Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={loading}
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                gap: '8px',
                                padding: '14px 32px',
                                background: 'linear-gradient(135deg, #0EA5E9, #0284C7)',
                                color: 'white',
                                border: 'none',
                                borderRadius: '8px',
                                fontSize: '15px',
                                fontWeight: '600',
                                cursor: 'pointer',
                                boxShadow: '0 4px 12px rgba(14,165,233,0.4)',
                                whiteSpace: 'nowrap',
                                flex: '1 1 auto'
                            }}
                        >
                            <FiSave size={18} /> {loading ? 'Saving...' : 'Save Invoice'}
                        </button>
                    </div>
                </form>
            </div >
        </>
    );
};

export default CreateBill;
