import axios, { type AxiosRequestConfig } from "axios";

// Define an interface for our queue items
interface FailedRequest {
  resolve: (value: any) => void;
  reject: (reason?: any) => void;
  originalRequest: AxiosRequestConfig;
}

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  withCredentials: true,
  timeout: 60000, 
});

let logoutHandler: () => void = () => {};

export const injectLogout = (handler: () => void) => {
  logoutHandler = handler;
};

let isRefreshing = false;
let failedQueue: FailedRequest[] = [];

const processQueue = (error: any = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      // Use api.request to ensure headers/body are preserved correctly
      prom.resolve(api.request(prom.originalRequest));
    }
  });
  failedQueue = [];
};

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error.code === 'ECONNABORTED' || error.message.includes('timeout')) {
      return Promise.reject(error);
    }

    // 401 Unauthorized Logic
    if (error.response?.status === 401 && !originalRequest._retry) {
      
      // If we are already refreshing, wait in line
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject, originalRequest });
        });
      }

      // If the 401 came FROM the refresh endpoint itself, kill the session
      if (originalRequest.url?.includes("/auth/refresh")) {
        isRefreshing = false;
        logoutHandler();
        return Promise.reject(error);
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        // Use the base axios to avoid recursion
        await axios.post(
          `${import.meta.env.VITE_API_URL}/auth/refresh`,
          {},
          { withCredentials: true }
        );

        isRefreshing = false;
        processQueue(null);
        
        return api.request(originalRequest);
      } catch (err) {
        isRefreshing = false;
        processQueue(err);
        logoutHandler(); // This is what's throwing you back to login
        return Promise.reject(err);
      }
    }

    return Promise.reject(error);
  }
);