const API_BASE = '/api';

// Customer API
export const customerAPI = {
    getAll: () => fetch(`${API_BASE}/customers`).then(r => r.json()),
    getById: (id) => fetch(`${API_BASE}/customers/${id}`).then(r => r.json()),
    create: (data) => fetch(`${API_BASE}/customers`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
    }).then(r => r.json()),
    update: (id, data) => fetch(`${API_BASE}/customers/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
    }).then(r => r.json()),
};

// Hairstyle API
export const hairstyleAPI = {
    getAll: () => fetch(`${API_BASE}/hairstyles`).then(r => r.json()),
    getByGender: (gender) => fetch(`${API_BASE}/hairstyles/gender/${gender}`).then(r => r.json()),
    getById: (id) => fetch(`${API_BASE}/hairstyles/${id}`).then(r => r.json()),
    getRecommendations: (data) => fetch(`${API_BASE}/hairstyles/recommend`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
    }).then(r => r.json()),
};

// Rating API
export const ratingAPI = {
    getByCustomer: (customerId) => fetch(`${API_BASE}/ratings/customer/${customerId}`).then(r => r.json()),
    create: (data) => fetch(`${API_BASE}/ratings`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
    }).then(r => r.json()),
};

// Generate API
export const generateAPI = {
    preview: (data) => fetch(`${API_BASE}/generate/preview`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
    }).then(r => r.json()),
    confirm: (visitId) => fetch(`${API_BASE}/generate/confirm`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ visitId })
    }).then(r => r.json()),
};

// Health check
export const healthCheck = () => fetch(`${API_BASE}/health`).then(r => r.json());
