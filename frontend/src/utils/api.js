import axios from 'axios';

// Create axios instance with base configuration
const api = axios.create({
  baseURL: 'http://localhost:5000/api',
  timeout: 10000,
});

// Create a separate instance for auth requests (no token needed)
export const authApi = axios.create({
  baseURL: 'http://localhost:5000/api',
  timeout: 10000,
});

// Request interceptor to add authorization token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle authentication errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid
      localStorage.removeItem('token');
      
      // Only redirect to login if not already on login/register pages
      const currentPath = window.location.pathname;
      const authPaths = ['/admin/login', '/intern/login', '/intern/register'];
      
      if (!authPaths.includes(currentPath)) {
        window.location.href = currentPath.includes('/admin') ? '/admin/login' : '/intern/login';
      }
    }
    return Promise.reject(error);
  }
);

export default api;