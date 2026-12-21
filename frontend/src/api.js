// ok so thi brings in axios so I can make HTTP requests (GET, POST, PUT, DELETE) to my Django backend
import axios from 'axios';

// Edited so it uses VITE_API_URL if set, otherwise /api/ in production (Nginx proxies it to Gunicorn) and http://localhost:8000/api/ when running Vite locally
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || (import.meta.env.PROD ? '/api/' : 'http://localhost:8000/api/'),
});

// Before any request goes out, this is to check if I have a saved token in localStorage and attach it
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Token ${token}`;
  }
  return config;
});

// exports this helper so any React component can import it and call api.get(), api.post(), etc.
export default api;