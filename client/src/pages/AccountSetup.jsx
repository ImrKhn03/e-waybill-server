import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { companyAPI } from '../api';
import toast from 'react-hot-toast';

const AccountSetup = () => {
    const navigate = useNavigate();
    const [form, setForm] = useState({
        name: '',
        gstin: '',
        stateCode: '',
        address: '',
        phone: '',
        pincode: '',
        email: ''
    });
    const [loading, setLoading] = useState(false);
    const [fetching, setFetching] = useState(true);

    useEffect(() => {
        const fetchCompany = async () => {
            try {
                const res = await companyAPI.getInfo();
                if (res.data.data) {
                    setForm({
                        name: res.data.data.name || '',
                        gstin: res.data.data.gstin || '',
                        stateCode: res.data.data.stateCode || '',
                        address: res.data.data.address || '',
                        phone: res.data.data.phone || '',
                        pincode: res.data.data.pincode || '',
                        email: res.data.data.email || ''
                    });
                }
            } catch (err) {
                console.error('Failed to fetch company info:', err);
            } finally {
                setFetching(false);
            }
        };
        fetchCompany();
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            await companyAPI.update(form);
            toast.success('Company details saved!');
            navigate('/dashboard');
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to save.');
        } finally {
            setLoading(false);
        }
    };

    if (fetching) {
        return (
            <div className="status-page">
                <div className="spinner" style={{ margin: '0 auto' }}></div>
            </div>
        );
    }

    return (
        <div className="setup-page">
            <div className="setup-card">
                <div className="setup-header">
                    <h1>Company Details</h1>
                    <p>Set up your organization's GST and business information</p>
                </div>
                <form onSubmit={handleSubmit}>
                    <div className="setup-body">
                        <div className="form-group">
                            <label className="form-label">Legal Company Name</label>
                            <input
                                type="text"
                                className="form-input"
                                placeholder="e.g. A.S. STEEL"
                                value={form.name}
                                onChange={(e) => setForm({ ...form, name: e.target.value })}
                                required
                            />
                        </div>

                        <div className="form-row">
                            <div className="form-group">
                                <label className="form-label">GSTIN</label>
                                <input
                                    type="text"
                                    className="form-input"
                                    placeholder="e.g. 30AQUPK3576H1ZK"
                                    value={form.gstin}
                                    onChange={(e) => setForm({ ...form, gstin: e.target.value.toUpperCase() })}
                                />
                            </div>
                            <div className="form-group">
                                <label className="form-label">State Code</label>
                                <input
                                    type="text"
                                    className="form-input"
                                    placeholder="e.g. 30"
                                    maxLength={2}
                                    value={form.stateCode}
                                    onChange={(e) => setForm({ ...form, stateCode: e.target.value })}
                                />
                            </div>
                        </div>

                        <div className="form-group">
                            <label className="form-label">Registered Office Address</label>
                            <textarea
                                className="form-input"
                                rows="3"
                                placeholder="Full address with pincode"
                                value={form.address}
                                onChange={(e) => setForm({ ...form, address: e.target.value })}
                                style={{ resize: 'vertical' }}
                            />
                        </div>

                        <div className="form-row">
                            <div className="form-group">
                                <label className="form-label">Phone Number</label>
                                <input
                                    type="text"
                                    className="form-input"
                                    placeholder="Contact number"
                                    value={form.phone}
                                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                                />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Email</label>
                                <input
                                    type="email"
                                    className="form-input"
                                    placeholder="company@example.com"
                                    value={form.email}
                                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                                />
                            </div>
                        </div>
                    </div>
                    <div className="setup-footer">
                        <button type="button" className="btn btn-secondary" onClick={() => navigate('/dashboard')}>
                            Skip for now
                        </button>
                        <button type="submit" className="btn btn-primary" disabled={loading}>
                            {loading ? 'Saving...' : 'Save Details'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default AccountSetup;
