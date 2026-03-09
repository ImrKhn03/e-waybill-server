import { useState, useEffect } from 'react';
import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../App';
import {
    FiHome,
    FiFileText,
    FiUsers,
    FiLogOut,
    FiPlus,
    FiMenu,
    FiX,
    FiShield
} from 'react-icons/fi';

const Layout = ({ children }) => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const [sidebarExpanded, setSidebarExpanded] = useState(false);
    const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    // Handle window resize
    useEffect(() => {
        const handleResize = () => {
            const mobile = window.innerWidth <= 768;
            setIsMobile(mobile);
            if (!mobile) {
                setMobileMenuOpen(false);
            }
        };
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    // Close mobile menu on route change
    useEffect(() => {
        setMobileMenuOpen(false);
    }, [location.pathname]);

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const toggleSidebar = () => {
        if (isMobile) {
            setMobileMenuOpen(!mobileMenuOpen);
        } else {
            setSidebarExpanded(!sidebarExpanded);
        }
    };

    const sidebarWidth = isMobile ? 260 : (sidebarExpanded ? 220 : 70);
    const showSidebar = isMobile ? mobileMenuOpen : true;

    const styles = {
        overlay: {
            display: isMobile && mobileMenuOpen ? 'block' : 'none',
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.5)',
            zIndex: 998
        },
        sidebar: {
            width: `${sidebarWidth}px`,
            background: 'white',
            position: 'fixed',
            height: '100vh',
            left: isMobile ? (mobileMenuOpen ? 0 : -270) : 0,
            display: 'flex',
            flexDirection: 'column',
            borderRight: '1px solid #e5e7eb',
            transition: 'all 0.25s ease',
            zIndex: 999,
            overflow: 'hidden'
        },
        logoSection: {
            padding: '16px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: (isMobile || sidebarExpanded) ? 'flex-start' : 'center',
            gap: '12px',
            borderBottom: '1px solid #e5e7eb',
            height: '72px'
        },
        menuBtn: {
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
            flexShrink: 0
        },
        logoText: {
            fontWeight: 600,
            fontSize: '16px',
            color: '#1e293b',
            whiteSpace: 'nowrap',
            display: (isMobile || sidebarExpanded) ? 'block' : 'none'
        },
        nav: {
            flex: 1,
            padding: '16px 12px',
            display: 'flex',
            flexDirection: 'column',
            gap: '8px'
        },
        navItem: {
            height: '46px',
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            padding: '0 12px',
            justifyContent: (isMobile || sidebarExpanded) ? 'flex-start' : 'center',
            borderRadius: '12px',
            color: '#64748b',
            textDecoration: 'none',
            transition: 'all 0.15s'
        },
        navItemActive: {
            background: 'linear-gradient(135deg, #0EA5E9, #0284C7)',
            color: 'white',
            boxShadow: '0 4px 12px rgba(14,165,233,0.3)'
        },
        navIcon: {
            width: '22px',
            height: '22px',
            flexShrink: 0
        },
        navText: {
            fontSize: '14px',
            fontWeight: 500,
            whiteSpace: 'nowrap',
            display: (isMobile || sidebarExpanded) ? 'block' : 'none'
        },
        footer: {
            padding: '16px 12px',
            borderTop: '1px solid #e5e7eb'
        },
        logoutBtn: {
            height: '46px',
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            padding: '0 12px',
            justifyContent: (isMobile || sidebarExpanded) ? 'flex-start' : 'center',
            borderRadius: '12px',
            background: '#FEE2E2',
            color: '#DC2626',
            border: 'none',
            cursor: 'pointer',
            width: '100%'
        },
        mainContent: {
            marginLeft: isMobile ? 0 : (sidebarExpanded ? 220 : 70),
            minHeight: '100vh',
            background: '#f8fafc',
            transition: 'margin-left 0.25s ease',
            width: isMobile ? '100%' : `calc(100% - ${sidebarExpanded ? 220 : 70}px)`
        },
        mobileHeader: {
            display: isMobile ? 'flex' : 'none',
            alignItems: 'center',
            gap: '12px',
            padding: '12px 16px',
            background: 'white',
            borderBottom: '1px solid #e5e7eb',
            position: 'sticky',
            top: 0,
            zIndex: 100,
            boxShadow: '0 2px 10px rgba(0,0,0,0.05)'
        }
    };

    const NavItem = ({ to, icon: Icon, label, end }) => {
        const isActive = end
            ? location.pathname === to
            : location.pathname.startsWith(to);

        return (
            <NavLink
                to={to}
                style={{
                    ...styles.navItem,
                    ...(isActive ? styles.navItemActive : {})
                }}
                title={label}
                end={end}
                onMouseEnter={(e) => {
                    if (!isActive) e.currentTarget.style.background = '#f1f5f9';
                }}
                onMouseLeave={(e) => {
                    if (!isActive) e.currentTarget.style.background = 'transparent';
                }}
            >
                <Icon style={styles.navIcon} />
                <span style={styles.navText}>{label}</span>
            </NavLink>
        );
    };

    return (
        <div className="app-container">
            {/* Mobile overlay */}
            <div style={styles.overlay} onClick={() => setMobileMenuOpen(false)} />

            {/* Sidebar */}
            <aside style={styles.sidebar}>
                {/* Logo/Menu toggle */}
                <div style={styles.logoSection}>
                    <button style={styles.menuBtn} onClick={toggleSidebar}>
                        {isMobile && mobileMenuOpen ? <FiX size={20} /> : <FiMenu size={20} />}
                    </button>
                    <span style={styles.logoText}>A.S. STEEL</span>
                </div>

                {/* Navigation */}
                <nav style={styles.nav}>
                    <NavItem to="/" icon={FiHome} label="Dashboard" end />
                    <NavItem to="/bills/new" icon={FiPlus} label="Create Bill" />
                    <NavItem to="/bills" icon={FiFileText} label="Bills" end />
                    <NavItem to="/vendors" icon={FiUsers} label="Vendors" />
                    {user?.role === 'admin' && (
                        <NavItem to="/users" icon={FiShield} label="Users" />
                    )}
                </nav>

                {/* Logout */}
                <div style={styles.footer}>
                    <button onClick={handleLogout} style={styles.logoutBtn} title="Logout">
                        <FiLogOut style={styles.navIcon} />
                        <span style={styles.navText}>Logout</span>
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <main style={styles.mainContent}>
                {/* Mobile header */}
                <div style={styles.mobileHeader}>
                    <button style={styles.menuBtn} onClick={toggleSidebar}>
                        <FiMenu size={22} />
                    </button>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <div style={{
                            width: '32px',
                            height: '32px',
                            background: 'linear-gradient(135deg, #0EA5E9, #0284C7)',
                            borderRadius: '8px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: 'white',
                            fontWeight: 700,
                            fontSize: '10px'
                        }}>ASS</div>
                        <span style={{ fontWeight: 600, color: '#1e293b', fontSize: '16px' }}>A.S. STEEL</span>
                    </div>
                </div>
                {children}
            </main>
        </div>
    );
};

export default Layout;
