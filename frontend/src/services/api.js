import axios from 'axios';

const baseURL = import.meta.env.VITE_API_BASE_URL || '/api';

const api = axios.create({
  baseURL,
  timeout: 30000,
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('shipman_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      const hasToken = localStorage.getItem('shipman_token');
      const isAuthEndpoint =
        error.config?.url?.includes('/auth/login') || error.config?.url?.includes('/auth/register');
      if (hasToken && !isAuthEndpoint) {
        localStorage.removeItem('shipman_token');
        localStorage.removeItem('shipman_user');
      }
    }
    return Promise.reject(error);
  }
);

export function getErrorMessage(err, fallback = 'Something went wrong. Please try again.') {
  return err?.response?.data?.message || err?.message || fallback;
}

export function buildDocumentUrl(docId) {
  const token = localStorage.getItem('shipman_token') || '';
  return `${baseURL}/admin/documents/${docId}/file?token=${encodeURIComponent(token)}`;
}

export function buildPaymentScreenshotUrl(paymentId) {
  const token = localStorage.getItem('shipman_token') || '';
  return `${baseURL}/payments/${paymentId}/screenshot?token=${encodeURIComponent(token)}`;
}

export default api;
