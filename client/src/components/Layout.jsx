import { useState } from 'react';
import { NavLink, useNavigate, Outlet } from 'react-router-dom';
import { useAuth } from '../App';
import toast from 'react-hot-toast';
import { authAPI } from '../api';
import {
    FiGrid, FiPlus, FiFileText, FiTruck, FiUsers, FiSettings, FiLogOut,
    FiBell, FiSearch
} from 'react-icons/fi';

const Layout = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [sidebarOpen, setSidebarOpen] = useState(false);

    const handleLogout = async () => {
        try {
            await authAPI.logout();
        } catch (e) { /* ignore */ }
        logout();
        toast.success('Logged out');
        navigate('/login');
    };

    const initials = user?.username
        ? user.username.slice(0, 2).toUpperCase()
        : '??';

    const roleLabel = user?.teamRole === 'teamOwner' ? 'Team Owner' : 'Member';
    const companyName = user?.companyName || 'Optraze';

    const navItems = [
        { to: '/dashboard', icon: <FiGrid size={18} />, label: 'Dashboard' },
        { to: '/bills/new', icon: <FiPlus size={18} />, label: 'Create Bill' },
        { to: '/bills', icon: <FiFileText size={18} />, label: 'Bills' },
        { to: '/vendors', icon: <FiTruck size={18} />, label: 'Vendors' },
    ];

    // Only show Users nav for teamOwner
    if (user?.teamRole === 'teamOwner') {
        navItems.push({ to: '/users', icon: <FiUsers size={18} />, label: 'Users' });
    }

    const settingsItems = [
        { to: '/account-setup', icon: <FiSettings size={18} />, label: 'Company Settings' },
    ];

    return (
        <div className="app-layout">
            {/* Mobile overlay */}
            {sidebarOpen && (
                <div
                    style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 99 }}
                    onClick={() => setSidebarOpen(false)}
                />
            )}

            {/* Sidebar */}
            <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
                <div className="sidebar-brand">
                    <div className="sidebar-brand-icon">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                            <rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>
                        </svg>
                    </div>
                    <div className="sidebar-brand-text">
                        <div className="sidebar-brand-name">{companyName}</div>
                        <div className="sidebar-brand-sub">Powered by Optraze</div>
                    </div>
                </div>

                <nav className="sidebar-nav">
                    <div className="sidebar-section-title">Main Menu</div>
                    {navItems.map((item) => (
                        <NavLink
                            key={item.to}
                            to={item.to}
                            className={({ isActive }) => `sidebar-nav-item ${isActive ? 'active' : ''}`}
                            onClick={() => setSidebarOpen(false)}
                            end={item.to === '/dashboard'}
                        >
                            <span className="nav-icon">{item.icon}</span>
                            {item.label}
                        </NavLink>
                    ))}

                    <div className="sidebar-section-title">Settings</div>
                    {settingsItems.map((item) => (
                        <NavLink
                            key={item.to}
                            to={item.to}
                            className={({ isActive }) => `sidebar-nav-item ${isActive ? 'active' : ''}`}
                            onClick={() => setSidebarOpen(false)}
                        >
                            <span className="nav-icon">{item.icon}</span>
                            {item.label}
                        </NavLink>
                    ))}
                </nav>

                <div className="sidebar-footer">
                    <div className="sidebar-footer-user">
                        <div className="sidebar-avatar">{initials}</div>
                        <div className="sidebar-footer-info">
                            <div className="sidebar-footer-name">{user?.username}</div>
                            <div className="sidebar-footer-role">{roleLabel}</div>
                        </div>
                    </div>
                    <button className="sidebar-logout-btn" onClick={handleLogout} title="Logout">
                        <FiLogOut size={16} />
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <div className="main-content">
                <header className="topbar">
                    <div className="topbar-left">
                        <button className="mobile-menu-btn" onClick={() => setSidebarOpen(!sidebarOpen)}>
                            ☰
                        </button>
                    </div>
                    <div className="topbar-right">
                        <button className="topbar-icon-btn" title="Notifications"><FiBell size={18} /></button>
                        <div className="topbar-avatar" onClick={handleLogout} title="Logout">
                            {initials}
                        </div>
                    </div>
                </header>

                <main className="page-content">
                    <Outlet />
                </main>
            </div>
        </div>
    );
};

export default Layout;
