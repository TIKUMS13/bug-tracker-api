import axios from 'axios';

// Жестко прописываем адрес бэкенда на Railway
const API_URL = 'https://bug-tracker-api-production-44f7d32d.up.railway.app';

const api = axios.create({
  baseURL: API_URL,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// === PostgreSQL API ===
export const fetchBugs = (signal) => api.get('/bugs', { signal });
export const addBug = (bug) => api.post('/bugs', bug);
export const updateBug = (id, updatedBug) => api.put(`/bugs/${id}`, updatedBug);
export const deleteBug = (id) => api.delete(`/bugs/${id}`);
export const shareBug = (id, email) => api.post(`/bugs/${id}/share`, { email });

// === MongoDB API ===
export const fetchMongoBugs = (signal) => api.get('/mongo/bugs', { signal });
export const addMongoBug = (bug) => api.post('/mongo/bugs', bug);
export const updateMongoBug = (id, updatedBug) => api.put(`/mongo/bugs/${id}`, updatedBug);
export const deleteMongoBug = (id) => api.delete(`/mongo/bugs/${id}`);
export const shareMongoBug = (id, email) => api.post(`/mongo/bugs/${id}/share`, { email });
export const addMongoComment = (id, text) => api.post(`/mongo/bugs/${id}/comments`, { text });

// === Пользователи для шаринга ===
export const fetchAllUsers = () => api.get('/auth/all-users');

// === Admin API ===
export const fetchAdminUsers = () => api.get('/auth/users');
export const deleteUser = (id) => api.delete(`/auth/users/${id}`);