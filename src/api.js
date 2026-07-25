import axios from 'axios';

// CRA uses process.env.REACT_APP_* (not import.meta.env.VITE_*)
// Locally, we use '/api' which is proxied to http://localhost:5000 via package.json "proxy" field.
// In production, set REACT_APP_BACKEND_URL=https://dashboard-backend-bice-ten.vercel.app/api
const baseURL = process.env.REACT_APP_BACKEND_URL || '/api';

const API = axios.create({ baseURL });

API.interceptors.request.use(config => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
}, error => {
  return Promise.reject(error);
});

export default API;