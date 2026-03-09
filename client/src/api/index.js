import axios from 'axios';

const API_BASE_URL = '/api';

const api = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json'
    }
});

// Request interceptor to add auth token
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

// Response interceptor to handle auth errors
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            window.location.href = '/login';
        }
        return Promise.reject(error);
    }
);

// Auth APIs
export const authAPI = {
    login: (credentials) => api.post('/auth/login', credentials),
    logout: () => api.post('/auth/logout'),
    getMe: () => api.get('/auth/me'),
    changePassword: (data) => api.post('/auth/change-password', data)
};

// Vendor APIs
export const vendorAPI = {
    getAll: (params) => api.get('/vendors', { params }),
    getById: (id) => api.get(`/vendors/${id}`),
    getByGstin: (gstin) => api.get(`/vendors/gstin/${gstin}`),
    create: (data) => api.post('/vendors', data),
    update: (id, data) => api.put(`/vendors/${id}`, data),
    delete: (id) => api.delete(`/vendors/${id}`)
};

// Bill APIs
export const billAPI = {
    getAll: (params) => api.get('/bills', { params }),
    getById: (id) => api.get(`/bills/${id}`),
    getNextNumber: () => api.get('/bills/next-number'),
    getDashboard: () => api.get('/bills/dashboard'),
    create: (data) => api.post('/bills', data),
    update: (id, data) => api.put(`/bills/${id}`, data),
    cancel: (id, reason) => api.delete(`/bills/${id}`, { data: { reason } }),
    delete: (id) => api.delete(`/bills/${id}/permanent`),
    getPdf: (id, copyType = 'Original') => api.get(`/bills/${id}/pdf`, { params: { copy: copyType }, responseType: 'blob' }),
    exportCSV: (params) => api.get('/bills/export/csv', { params, responseType: 'blob' }),
    exportExcel: (params) => api.get('/bills/export/excel', { params, responseType: 'blob' })
};

// HSN APIs
export const hsnAPI = {
    getAll: (params) => api.get('/hsn', { params }),
    create: (data) => api.post('/hsn', data),
    update: (id, data) => api.put(`/hsn/${id}`, data),
    delete: (id) => api.delete(`/hsn/${id}`)
};

// Company API
export const companyAPI = {
    getInfo: () => api.get('/company')
};

// User APIs (admin only)
export const userAPI = {
    getAll: () => api.get('/users'),
    getById: (id) => api.get(`/users/${id}`),
    create: (data) => api.post('/users', data),
    update: (id, data) => api.put(`/users/${id}`, data),
    delete: (id) => api.delete(`/users/${id}`)
};

export default api;
