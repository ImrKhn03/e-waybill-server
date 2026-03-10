import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

const api = axios.create({
    baseURL: API_BASE_URL,
    headers: { 'Content-Type': 'application/json' }
});

// Request interceptor — attach token
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

// Response interceptor — handle 401
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            if (window.location.pathname !== '/login' && window.location.pathname !== '/signup') {
                window.location.href = '/login';
            }
        }
        return Promise.reject(error);
    }
);

// Auth APIs
export const authAPI = {
    signup: (data) => api.post('/auth/signup', data),
    login: (credentials) => api.post('/auth/login', credentials),
    verifyEmail: (token) => api.get(`/auth/verify-email/${token}`),
    logout: () => api.post('/auth/logout'),
    getMe: () => api.get('/auth/me'),
    changePassword: (data) => api.post('/auth/change-password', data),
};

// Team/Company APIs
export const companyAPI = {
    getInfo: () => api.get('/team/settings'),
    update: (data) => api.put('/team/settings', data),
};

// Vendor APIs
export const vendorAPI = {
    getAll: (params) => api.get('/vendors', { params }),
    getById: (id) => api.get(`/vendors/${id}`),
    getByGstin: (gstin) => api.get(`/vendors/gstin/${gstin}`),
    create: (data) => api.post('/vendors', data),
    update: (id, data) => api.put(`/vendors/${id}`, data),
    delete: (id) => api.delete(`/vendors/${id}`),
};

// Bill APIs
export const billAPI = {
    getAll: (params) => api.get('/bills', { params }),
    getById: (id) => api.get(`/bills/${id}`),
    getNextNumber: () => api.get('/bills/next-number'),
    getDashboard: () => api.get('/bills/dashboard'),
    create: (data) => api.post('/bills', data),
    update: (id, data) => api.put(`/bills/${id}`, data),
    cancel: (id, data) => api.post(`/bills/${id}/cancel`, data),
    delete: (id) => api.delete(`/bills/${id}`),
};

// HSN APIs
export const hsnAPI = {
    getAll: (params) => api.get('/hsn', { params }),
    create: (data) => api.post('/hsn', data),
    update: (id, data) => api.put(`/hsn/${id}`, data),
    delete: (id) => api.delete(`/hsn/${id}`),
};

// User APIs (teamOwner only)
export const userAPI = {
    getAll: () => api.get('/users'),
    getById: (id) => api.get(`/users/${id}`),
    create: (data) => api.post('/users', data),
    update: (id, data) => api.put(`/users/${id}`, data),
    delete: (id) => api.delete(`/users/${id}`),
};

// Admin APIs (approval management)
export const adminAPI = {
    getPendingUsers: () => api.get('/admin/pending-users'),
    approveUser: (id) => api.post(`/admin/approve/${id}`),
    rejectUser: (id) => api.post(`/admin/reject/${id}`),
};

export default api;
