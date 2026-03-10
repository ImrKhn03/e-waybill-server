import { createContext, useContext, useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { authAPI } from './api';

// Pages
import LandingPage from './pages/LandingPage';
import Login from './pages/Login';
import Signup from './pages/Signup';
import VerifyEmail from './pages/VerifyEmail';
import PendingApproval from './pages/PendingApproval';
import AccountSetup from './pages/AccountSetup';
import Dashboard from './pages/Dashboard';
import Bills from './pages/Bills';
import CreateBill from './pages/CreateBill';
import ViewBill from './pages/ViewBill';
import Vendors from './pages/Vendors';
import Users from './pages/Users';
import Layout from './components/Layout';

// Auth Context
const AuthContext = createContext(null);

export const useAuth = () => {
    const ctx = useContext(AuthContext);
    if (!ctx) throw new Error('useAuth must be used within AuthProvider');
    return ctx;
};

const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(() => {
        const stored = localStorage.getItem('user');
        return stored ? JSON.parse(stored) : null;
    });
    const [token, setToken] = useState(() => localStorage.getItem('token'));
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchUser = async () => {
            if (token) {
                try {
                    const res = await authAPI.getMe();
                    const userData = res.data.data;
                    setUser(userData);
                    localStorage.setItem('user', JSON.stringify(userData));
                } catch {
                    // Invalid token
                    setUser(null);
                    setToken(null);
                    localStorage.removeItem('token');
                    localStorage.removeItem('user');
                }
            }
            setLoading(false);
        };
        fetchUser();
    }, [token]);

    const login = (userData, newToken) => {
        setUser(userData);
        setToken(newToken);
        localStorage.setItem('token', newToken);
        localStorage.setItem('user', JSON.stringify(userData));
    };

    const logout = () => {
        setUser(null);
        setToken(null);
        localStorage.removeItem('token');
        localStorage.removeItem('user');
    };

    return (
        <AuthContext.Provider value={{ user, token, loading, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
};

// Protected route wrapper
const ProtectedRoute = () => {
    const { user, loading } = useAuth();

    if (loading) {
        return (
            <div className="status-page">
                <div className="spinner" style={{ margin: '0 auto' }}></div>
            </div>
        );
    }

    if (!user) return <Navigate to="/login" replace />;
    if (!user.isApproved) return <Navigate to="/pending-approval" replace />;

    return <Outlet />;
};

// Team Owner only route
const TeamOwnerRoute = () => {
    const { user } = useAuth();
    if (user?.teamRole !== 'teamOwner') return <Navigate to="/dashboard" replace />;
    return <Outlet />;
};

function App() {
    return (
        <BrowserRouter>
            <AuthProvider>
                <Toaster
                    position="top-right"
                    toastOptions={{
                        duration: 3000,
                        style: {
                            borderRadius: '8px',
                            fontFamily: 'Inter, sans-serif',
                            fontSize: '14px',
                        },
                    }}
                />
                <Routes>
                    {/* Public routes */}
                    <Route path="/" element={<LandingPage />} />
                    <Route path="/login" element={<Login />} />
                    <Route path="/signup" element={<Signup />} />
                    <Route path="/verify-email/:token" element={<VerifyEmail />} />
                    <Route path="/pending-approval" element={<PendingApproval />} />

                    {/* Protected routes (authenticated + approved) */}
                    <Route element={<ProtectedRoute />}>
                        <Route element={<Layout />}>
                            <Route path="/dashboard" element={<Dashboard />} />
                            <Route path="/bills" element={<Bills />} />
                            <Route path="/bills/new" element={<CreateBill />} />
                            <Route path="/bills/:id" element={<ViewBill />} />
                            <Route path="/bills/:id/edit" element={<CreateBill />} />
                            <Route path="/vendors" element={<Vendors />} />
                            <Route path="/account-setup" element={<AccountSetup />} />

                            {/* Team Owner only */}
                            <Route element={<TeamOwnerRoute />}>
                                <Route path="/users" element={<Users />} />
                            </Route>
                        </Route>
                    </Route>

                    {/* Fallback */}
                    <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
            </AuthProvider>
        </BrowserRouter>
    );
}

export default App;
