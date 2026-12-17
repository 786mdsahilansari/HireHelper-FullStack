import axios from 'axios';

/**
 * Centralized API Client using Axios
 * Handles base URL, authentication headers via interceptors, and error responses.
 */

const apiClient = axios.create({
      baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
      withCredentials: true,
      headers: {
            'Content-Type': 'application/json',
      },
});

// Request Interceptor: Attach the hirehelper_token to every outgoing request
apiClient.interceptors.request.use(
      (config) => {
            const token = localStorage.getItem('hirehelper_token');
            if (token) {
                  config.headers.Authorization = `Bearer ${token}`;
            }
            return config;
      },
      (error) => {
            return Promise.reject(error);
      }
);

// Response Interceptor: Unified error handling
apiClient.interceptors.response.use(
      (response) => {
            return response;
      },
      (error) => {
            const message = error.response?.data?.message || error.message || 'Something went wrong';

            console.error('API Error:', {
                  url: error.config?.url,
                  method: error.config?.method,
                  message,
            });

            const standardizedError = new Error(message);
            standardizedError.status = error.response?.status;
            standardizedError.data = error.response?.data;

            return Promise.reject(standardizedError);
      }
);

// Named export for legacy support if needed
export const apiCall = async (url, options = {}) => {
      const { method = 'GET', data, ...rest } = options;
      const response = await apiClient({
            url,
            method,
            data,
            ...rest
      });
      return response.data;
};

export default apiClient;
