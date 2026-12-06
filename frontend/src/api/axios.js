import axios from "axios";

// Use environment variable in production (Vercel) and localhost in development
export const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000";

const api = axios.create({
  baseURL: API_BASE_URL,
});

// Automatically attach JWT token to every outgoing request if user is logged in
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("tastygo_token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Extract readable error message from API errors
export function getErrorMessage(error, fallback = "Something went wrong") {
  return (
    error?.response?.data?.message ||
    error?.message ||
    fallback
  );
}

export default api;
