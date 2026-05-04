import axios from 'axios';

const api = axios.create({
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use(config => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  
  // Dynamic port routing for microservices
  const url = config.url || '';
  let port = '8081'; // default user-service
  if (url.startsWith('/api/accounts')) port = '8082';
  else if (url.startsWith('/api/transactions')) port = '8083';
  
  config.baseURL = `http://localhost:${port}`;
  return config;
});

api.interceptors.response.use(
  res => res,
  err => {
    if (err.response?.status === 401) {
      localStorage.clear();
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

export default api;