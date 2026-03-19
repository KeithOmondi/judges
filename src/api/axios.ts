import axios, { type AxiosRequestConfig } from "axios";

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

let logoutHandler: (reason?: string) => void = () => {};

// Updated to allow passing a reason to the UI (e.g., "Logged in elsewhere")
export const injectLogout = (handler: (reason?: string) => void) => {
  logoutHandler = handler;
};

let isRefreshing = false;
let failedQueue: FailedRequest[] = [];

const processQueue = (error: any = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(api.request(prom.originalRequest));
    }
  });
  failedQueue = [];
};

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    const errorMessage = error.response?.data?.message;

    /* -----------------------------------------------------------
       1️⃣ THE "KICKOUT" CHECK (Priority #1)
       If the server says someone else logged in, do NOT 
       attempt a refresh. Kill the session immediately.
    ----------------------------------------------------------- */
    if (
      error.response?.status === 401 &&
      errorMessage?.includes("another device")
    ) {
      isRefreshing = false;
      failedQueue = [];
      logoutHandler(
        "Your account was accessed from another device. For security, you have been logged out.",
      );
      return Promise.reject(error);
    }

    if (error.code === "ECONNABORTED" || error.message.includes("timeout")) {
      return Promise.reject(error);
    }

    /* -----------------------------------------------------------
       2️⃣ STANDARD REFRESH LOGIC
    ----------------------------------------------------------- */
    if (error.response?.status === 401 && !originalRequest._retry) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject, originalRequest });
        });
      }

      // If refresh fails itself, logout
      if (originalRequest.url?.includes("/auth/refresh")) {
        isRefreshing = false;
        logoutHandler();
        return Promise.reject(error);
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        await axios.post(
          `${import.meta.env.VITE_API_URL}/auth/refresh`,
          {},
          { withCredentials: true },
        );

        isRefreshing = false;
        processQueue(null);

        return api.request(originalRequest);
      } catch (err: any) {
        isRefreshing = false;
        processQueue(err);

        // Specific check for refresh-path kickout
        const refreshErrMessage = err.response?.data?.message;
        logoutHandler(
          refreshErrMessage?.includes("another device")
            ? "Session invalidated by another login."
            : undefined,
        );

        return Promise.reject(err);
      }
    }

    return Promise.reject(error);
  },
);
