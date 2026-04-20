import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

// ── Search ────────────────────────────────────────────────────────────────────
export const searchOrders = (params) => api.get('/search', { params });

// ── Statistics ────────────────────────────────────────────────────────────────
export const getRevenue = () => api.get('/statistics/revenue');

// ── Chat ──────────────────────────────────────────────────────────────────────
export const sendChatMessage = (message) => api.post('/chat', { message });

export default api;
