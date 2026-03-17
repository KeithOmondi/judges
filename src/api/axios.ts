import axios from "axios";

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  withCredentials: true,
  // CRITICAL: Prevent infinite hangs if the server is unresponsive
  timeout: 60000, 
});

// Placeholder for the logout function to avoid circular imports
let logoutHandler: () => void = () => {};

export const injectLogout = (handler: () => void) => {
  logoutHandler = handler;
};

let isRefreshing = false;
let failedQueue: any[] = [];

const processQueue = (error: any = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      // Re-run the original request
      prom.resolve(api(prom.originalRequest));
    }
  });
  failedQueue = [];
};

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // 1. Handle timeouts specifically
    if (error.code === 'ECONNABORTED' || error.message.includes('timeout')) {
      console.error("API Timeout: Server took too long to respond.");
      return Promise.reject(error);
    }

    // 2. Prevent infinite loops on the refresh endpoint itself
    if (originalRequest.url?.includes("/auth/refresh")) {
      isRefreshing = false;
      return Promise.reject(error);
    }

    // 3. Handle 401 Unauthorized
    if (error.response?.status === 401 && !originalRequest._retry) {
      
      if (isRefreshing) {
        // Queue the request while we wait for the first refresh to finish
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject, originalRequest });
        });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        // Use a clean axios instance for the refresh to avoid interceptor recursion
        await axios.post(
          `${import.meta.env.VITE_API_URL}/auth/refresh`,
          {},
          { withCredentials: true, timeout: 5000 }
        );

        isRefreshing = false;
        processQueue(null);
        
        // Return the original request now that we are refreshed
        return api(originalRequest);
      } catch (err) {
        isRefreshing = false;
        processQueue(err);
        
        // Session is dead. Clear the UI state.
        logoutHandler();
        
        return Promise.reject(err);
      }
    }

    return Promise.reject(error);
  }
);