import axios from 'axios';
import { useAuthStore } from '../stores/auth';

const request = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api',
  timeout: 15000
});

request.interceptors.request.use((config) => {
  const auth = useAuthStore();

  if (auth.token) {
    config.headers.Authorization = `Bearer ${auth.token}`;
  }

  return config;
});

request.interceptors.response.use(
  (response) => {
    const payload = response.data;

    if (payload && payload.code === 0) {
      return payload.data;
    }

    return payload;
  },
  (error) => {
    const auth = useAuthStore();
    const status = error.response?.status;
    const payload = error.response?.data;

    if (status === 401) {
      auth.logout();
      if (window.location.pathname !== '/login') {
        window.location.assign('/login');
      }
    }

    return Promise.reject({
      ...payload,
      message: payload?.message || error.message || '\u8bf7\u6c42\u5931\u8d25'
    });
  }
);

export default request;
