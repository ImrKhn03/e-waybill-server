import { useState, useEffect } from 'react';
import { userAPI } from '../api';
import toast from 'react-hot-toast';
import { FiPlus, FiEdit2, FiTrash2, FiX, FiUser, FiShield, FiCheck, FiSearch } from 'react-icons/fi';

const Users = () => {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editingUser, setEditingUser] = useState(null);
    const [formData, setFormData] = useState({
        username: '',
        email: '',
        password: '',
        teamRole: 'member',
        isActive: true
    });

    useEffect(() => {
        fetchUsers();
    }, []);

    const fetchUsers = async () => {
        try {
            setLoading(true);
            const response = await userAPI.getAll();
            setUsers(response.data.data);
        } catch (error) {
            if (error.response?.status === 403) {
                toast.error('Access denied. Admin only.');
            } else {
                toast.error('Failed to fetch users');
            }
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (editingUser) {
                const updateData = { ...formData };
                if (!updateData.password) delete updateData.password;
                await userAPI.update(editingUser._id, updateData);
                toast.success('User updated successfully');
            } else {
                await userAPI.create(formData);
                toast.success('User created successfully');
            }
            setShowModal(false);
            resetForm();
            fetchUsers();
        } catch (error) {
            toast.error(error.response?.data?.message || 'Operation failed');
        }
    };

    const handleEdit = (user) => {
        setEditingUser(user);
        setFormData({
            username: user.username,
            email: user.email,
            password: '',
            teamRole: user.teamRole,
            isActive: user.isActive
        });
        setShowModal(true);
    };

    const handleDelete = async (user) => {
        if (!window.confirm(`Are you sure you want to delete user "${user.username}"?`)) return;
        try {
            await userAPI.delete(user._id);
            toast.success('User deleted');
            fetchUsers();
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to delete user');
        }
    };

    const resetForm = () => {
        setEditingUser(null);
        setFormData({ username: '', email: '', password: '', teamRole: 'member', isActive: true });
    };

    const openNewUserModal = () => {
        resetForm();
        setShowModal(true);
    };

    const styles = {
        container: { padding: '24px' },
        header: {
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '24px'
        },
        title: { fontSize: '24px', fontWeight: '600', color: '#1e293b' },
        btn: {
            display: 'flex', alignItems: 'center', gap: '8px',
            padding: '10px 18px', fontSize: '14px', fontWeight: '500',
            borderRadius: '8px', border: 'none', cursor: 'pointer'
        },
        btnPrimary: {
            background: 'linear-gradient(135deg, #0EA5E9, #0284C7)',
            color: 'white'
        },
        card: {
            background: 'white', borderRadius: '12px',
            boxShadow: '0 1px 3px rgba(0,0,0,0.1)', overflow: 'hidden'
        },
        table: { width: '100%', borderCollapse: 'collapse' },
        th: {
            padding: '14px 16px', textAlign: 'left', fontWeight: '600',
            fontSize: '12px', textTransform: 'uppercase', color: '#64748b',
            background: '#f8fafc', borderBottom: '1px solid #e5e7eb'
        },
        td: {
            padding: '14px 16px', borderBottom: '1px solid #f1f5f9',
            fontSize: '14px'
        },
        badge: {
            display: 'inline-flex', alignItems: 'center', gap: '4px',
            padding: '4px 10px', borderRadius: '99px', fontSize: '12px', fontWeight: '500'
        },
        badgeOwner: { background: '#EEF2FF', color: '#5B4ED8' },
        badgeMember: { background: '#F3F4F6', color: '#6B7280' },
        badgeActive: { background: '#DCFCE7', color: '#16A34A' },
        badgeInactive: { background: '#FEE2E2', color: '#DC2626' },
        actionBtn: {
            padding: '8px', borderRadius: '6px', border: 'none',
            cursor: 'pointer', background: '#f1f5f9', color: '#64748b'
        },
        modal: {
            position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000
        },
        modalContent: {
            background: 'white', borderRadius: '16px', width: '100%',
            maxWidth: '450px', padding: '24px'
        },
        modalHeader: {
            display: 'flex', justifyContent: 'space-between', alignItems: 'center',
            marginBottom: '20px'
        },
        modalTitle: { fontSize: '18px', fontWeight: '600' },
        closeBtn: {
            padding: '8px', borderRadius: '6px', border: 'none',
            cursor: 'pointer', background: '#f1f5f9'
        },
        formGroup: { marginBottom: '16px' },
        label: {
            display: 'block', fontSize: '13px', fontWeight: '500',
            color: '#374151', marginBottom: '6px'
        },
        input: {
            width: '100%', padding: '10px 14px', fontSize: '14px',
            border: '1px solid #e2e8f0', borderRadius: '8px',
            boxSizing: 'border-box'
        },
        select: {
            width: '100%', padding: '10px 14px', fontSize: '14px',
            border: '1px solid #e2e8f0', borderRadius: '8px',
            boxSizing: 'border-box', background: 'white'
        },
        checkbox: {
            display: 'flex', alignItems: 'center', gap: '8px'
        }
    };

    if (loading) {
        return <div style={{ padding: '60px', textAlign: 'center' }}>Loading...</div>;
    }

    return (
        <div style={styles.container}>
            <div style={styles.header}>
                <h1 style={styles.title}>
                    User Management
                </h1>
                <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                    <div style={{ position: 'relative' }}>
                        <FiSearch style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
                        <input
                            type="text"
                            placeholder="Search users..."
                            style={{ padding: '8px 14px 8px 36px', fontSize: '14px', border: '1px solid #e2e8f0', borderRadius: '8px', width: '200px' }}
                        />
                    </div>
                    <button style={{ ...styles.btn, ...styles.btnPrimary }} onClick={openNewUserModal}>
                        <FiPlus size={16} /> Add User
                    </button>
                </div>
            </div>

            <div style={styles.card}>
                <table style={styles.table}>
                    <thead>
                        <tr>
                            <th style={styles.th}>User</th>
                            <th style={styles.th}>Email</th>
                            <th style={styles.th}>Role</th>
                            <th style={styles.th}>Status</th>
                            <th style={{ ...styles.th, textAlign: 'center' }}>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {users.map(user => (
                            <tr key={user._id}>
                                <td style={styles.td}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                        <div style={{
                                            width: '36px', height: '36px', borderRadius: '50%',
                                            background: '#E0F2FE', display: 'flex',
                                            alignItems: 'center', justifyContent: 'center'
                                        }}>
                                            <FiUser size={16} color="#0284C7" />
                                        </div>
                                        <span style={{ fontWeight: 500 }}>{user.username}</span>
                                    </div>
                                </td>
                                <td style={styles.td}>{user.email}</td>
                                <td style={styles.td}>
                                    <span style={{
                                        ...styles.badge,
                                        ...(user.teamRole === 'teamOwner' ? styles.badgeOwner : styles.badgeMember)
                                    }}>
                                        {user.teamRole === 'teamOwner' && <FiShield size={12} />}
                                        {user.teamRole === 'teamOwner' ? 'Owner' : 'Member'}
                                    </span>
                                </td>
                                <td style={styles.td}>
                                    <span style={{
                                        ...styles.badge,
                                        ...(user.isActive ? styles.badgeActive : styles.badgeInactive)
                                    }}>
                                        {user.isActive ? 'Active' : 'Inactive'}
                                    </span>
                                </td>
                                <td style={{ ...styles.td, textAlign: 'center' }}>
                                    <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
                                        <button style={styles.actionBtn} onClick={() => handleEdit(user)}>
                                            <FiEdit2 size={14} />
                                        </button>
                                        <button
                                            style={{ ...styles.actionBtn, background: '#FEE2E2', color: '#DC2626' }}
                                            onClick={() => handleDelete(user)}
                                        >
                                            <FiTrash2 size={14} />
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Modal */}
            {showModal && (
                <div style={styles.modal} onClick={() => setShowModal(false)}>
                    <div style={styles.modalContent} onClick={e => e.stopPropagation()}>
                        <div style={styles.modalHeader}>
                            <h2 style={styles.modalTitle}>
                                {editingUser ? 'Edit User' : 'Add New User'}
                            </h2>
                            <button style={styles.closeBtn} onClick={() => setShowModal(false)}>
                                <FiX size={18} />
                            </button>
                        </div>
                        <form onSubmit={handleSubmit}>
                            <div style={styles.formGroup}>
                                <label style={styles.label}>Username *</label>
                                <input
                                    type="text"
                                    style={styles.input}
                                    value={formData.username}
                                    onChange={e => setFormData({ ...formData, username: e.target.value })}
                                    required
                                />
                            </div>
                            <div style={styles.formGroup}>
                                <label style={styles.label}>Email *</label>
                                <input
                                    type="email"
                                    style={styles.input}
                                    value={formData.email}
                                    onChange={e => setFormData({ ...formData, email: e.target.value })}
                                    required
                                />
                            </div>
                            <div style={styles.formGroup}>
                                <label style={styles.label}>
                                    Password {editingUser ? '(leave empty to keep current)' : '*'}
                                </label>
                                <input
                                    type="password"
                                    style={styles.input}
                                    value={formData.password}
                                    onChange={e => setFormData({ ...formData, password: e.target.value })}
                                    required={!editingUser}
                                    minLength={6}
                                />
                            </div>
                            <div style={styles.formGroup}>
                                <label style={styles.label}>Role *</label>
                                <select
                                    style={styles.select}
                                    value={formData.teamRole}
                                    onChange={e => setFormData({ ...formData, teamRole: e.target.value })}
                                >
                                    <option value="member">Member</option>
                                    <option value="teamOwner">Team Owner</option>
                                </select>
                            </div>
                            <div style={styles.formGroup}>
                                <label style={styles.checkbox}>
                                    <input
                                        type="checkbox"
                                        checked={formData.isActive}
                                        onChange={e => setFormData({ ...formData, isActive: e.target.checked })}
                                    />
                                    <span>Active</span>
                                </label>
                            </div>
                            <button type="submit" style={{ ...styles.btn, ...styles.btnPrimary, width: '100%', justifyContent: 'center' }}>
                                <FiCheck size={16} />
                                {editingUser ? 'Update User' : 'Create User'}
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Users;
