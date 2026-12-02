import axios from 'axios';

const BASE = import.meta.env.VITE_API_URL || '';

const api = axios.create({ baseURL: `${BASE}/api` });

export const analyzeProduct = (query, queryType = 'link') =>
  api.post('/analyze', { query, queryType }).then(r => r.data);

export const getAnalysis = (id) =>
  api.get(`/analyze/${id}`).then(r => r.data);

export const getRecentAnalyses = () =>
  api.get('/analyze').then(r => r.data);

export const searchProducts = (q) =>
  api.get('/search', { params: { q } }).then(r => r.data);

export const getVideoStatus = (analysisId) =>
  api.get(`/video/status/${analysisId}`).then(r => r.data);

export const getMarketplaceGuide = (marketplace) =>
  api.get(`/marketplace/guide/${marketplace}`).then(r => r.data);

export const sendToTrendyol = (payload) =>
  api.post('/marketplace/send-to-trendyol', payload).then(r => r.data);

export const searchIkasProducts = (q) =>
  api.get('/marketplace/ikas-products', { params: { q } }).then(r => r.data);

export const pushToIkas = (payload) =>
  api.post('/marketplace/push-to-ikas', payload).then(r => r.data);
