/**
 * Unified API Client
 * Routes API calls to appropriate backend based on platform
 */

import { getConfig } from '../config/platform';

const config = getConfig();

/**
 * Enhanced fetch wrapper with error handling and platform detection
 */
async function apiFetch(endpoint, options = {}) {
  const url = `${config.apiBase}${endpoint}`;

  try {
    const response = await fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(
        errorData.error || `API Error: ${response.status} ${response.statusText}`
      );
    }

    return await response.json();
  } catch (error) {
    console.error(`API call failed: ${endpoint}`, error);
    throw error;
  }
}

/**
 * Customer API
 */
export const customerAPI = {
  // Get all customers
  getAll: () => apiFetch('/customers'),

  // Get customer by ID
  getById: (id) => apiFetch(`/customers/${id}`),

  // Create new customer
  create: (data) =>
    apiFetch('/customers', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  // Update customer
  update: (id, data) =>
    apiFetch(`/customers/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),

  // Delete customer
  delete: (id) =>
    apiFetch(`/customers/${id}`, {
      method: 'DELETE',
    }),
};

/**
 * Hairstyle API
 */
export const hairstyleAPI = {
  // Get all hairstyles
  getAll: () => apiFetch('/hairstyles'),

  // Get hairstyles by gender
  getByGender: (gender) => apiFetch(`/hairstyles/gender/${gender}`),

  // Get hairstyle by ID
  getById: (id) => apiFetch(`/hairstyles/${id}`),

  // Get personalized recommendations
  getRecommendations: (data) =>
    apiFetch('/hairstyles/recommend', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  // Create new hairstyle (admin)
  create: (data) =>
    apiFetch('/hairstyles', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
};

/**
 * Rating API
 */
export const ratingAPI = {
  // Get all ratings
  getAll: () => apiFetch('/ratings'),

  // Get ratings by customer
  getByCustomer: (customerId) => apiFetch(`/ratings/customer/${customerId}`),

  // Get rating by customer and hairstyle
  getByCustomerAndStyle: (customerId, styleId) =>
    apiFetch(`/ratings/customer/${customerId}/style/${styleId}`),

  // Create new rating
  create: (data) =>
    apiFetch('/ratings', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  // Update rating
  update: (id, data) =>
    apiFetch(`/ratings/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),

  // Delete rating
  delete: (id) =>
    apiFetch(`/ratings/${id}`, {
      method: 'DELETE',
    }),
};

/**
 * Generate API (AI-powered)
 */
export const generateAPI = {
  // Generate preview
  preview: (data) =>
    apiFetch('/generate/preview', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  // Confirm and save generated preview
  confirm: (visitId) =>
    apiFetch('/generate/confirm', {
      method: 'POST',
      body: JSON.stringify({ visitId }),
    }),
};

/**
 * Health Check API
 */
export const healthAPI = {
  check: () => apiFetch('/health'),
};

/**
 * Export all APIs as a single object
 */
export const api = {
  customer: customerAPI,
  hairstyle: hairstyleAPI,
  rating: ratingAPI,
  generate: generateAPI,
  health: healthAPI,
};

export default api;
