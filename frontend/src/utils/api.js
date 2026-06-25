import axios from 'axios';

// Create Axios instance. The backend is proxied through /api in development.
const api = axios.create({
  baseURL: '', // Empty because proxy handles /api prefix relative to host
  headers: {
    'Content-Type': 'application/json',
  },
});

export const apiService = {
  healthCheck: async () => {
    const response = await api.get('/api/health');
    return response.data;
  },

  launchProduct: async (productName) => {
    const response = await api.post('/api/launch-product', { product_name: productName });
    return response.data;
  },

  submitSupportTicket: async (message, days) => {
    const response = await api.post('/api/support-ticket', { message, days });
    return response.data;
  },

  getStats: async (daysRange = 30) => {
    const response = await api.get(`/api/stats?days_range=${daysRange}`);
    return response.data;
  },
};

export default apiService;
