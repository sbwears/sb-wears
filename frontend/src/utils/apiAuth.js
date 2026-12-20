import axios from "axios";

// Attaches the login token to every API request, so components don't have to.
// Dashboard pages (/admin/...) send the admin token; all other pages send the
// customer token. Imported once, from index.js.

const isAdminPage = () => window.location.pathname.startsWith("/admin");
const isApiUrl = (url = "") => url.startsWith("/api/");

axios.interceptors.request.use((config) => {
  if (isApiUrl(config.url) && !config.headers.Authorization) {
    const token = localStorage.getItem(isAdminPage() ? "adminToken" : "userToken");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

// The auth middleware answers 401 with "Not authorized..." when a token is
// missing or expired. Other 401s (e.g. a wrong password) are left to the caller.
const isSessionRejected = (error) =>
  error.response?.status === 401 &&
  isApiUrl(error.config?.url) &&
  String(error.response.data?.message || "").startsWith("Not authorized");

axios.interceptors.response.use(undefined, (error) => {
  if (isSessionRejected(error)) {
    if (isAdminPage()) {
      localStorage.removeItem("adminToken");
      window.location.assign("/admin/login");
    } else {
      ["userToken", "userId", "userPhone"].forEach((key) => localStorage.removeItem(key));
      window.location.assign("/");
    }
  }
  return Promise.reject(error);
});
