import axios from "axios";

const API = axios.create({
  baseURL: process.env.REACT_APP_API_URL || "http://localhost:5000/api",
});

// Attach token to every request
API.interceptors.request.use((config) => {
  const token = localStorage.getItem("feedsync_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Handle 401 globally
API.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem("feedsync_token");
      localStorage.removeItem("feedsync_user");
      window.location.href = "/login";
    }
    return Promise.reject(err);
  }
);

// ── Auth ─────────────────────────────────────────────────────────────────────
export const registerUser = (data) => API.post("/auth/register", data);
export const loginUser = (data) => API.post("/auth/login", data);
export const getMe = () => API.get("/auth/me");
export const updateProfile = (data) => API.put("/auth/update-profile", data);
export const changePassword = (data) => API.put("/auth/change-password", data);

// ── Food ─────────────────────────────────────────────────────────────────────
export const getAllFood = (params) => API.get("/food", { params });
export const getFoodById = (id) => API.get(`/food/${id}`);
export const getMyListings = () => API.get("/food/my/listings");
export const createFood = (data) => API.post("/food", data);
export const updateFood = (id, data) => API.put(`/food/${id}`, data);
export const deleteFood = (id) => API.delete(`/food/${id}`);
export const updateFoodStatus = (id, status) => API.put(`/food/${id}/status`, { status });
export const getFoodStats = () => API.get("/food/stats/summary");

// ── NGO ──────────────────────────────────────────────────────────────────────
export const getAllNGOs = (params) => API.get("/ngo", { params });
export const getNGOById = (id) => API.get(`/ngo/${id}`);
export const getMyNGO = () => API.get("/ngo/my/profile");
export const registerNGO = (data) => API.post("/ngo/register", data);
export const updateNGO = (data) => API.put("/ngo/my/profile", data);
export const getNearbyNGOs = (location) => API.get("/ngo/nearby", { params: { location } });

// ── Requests ─────────────────────────────────────────────────────────────────
export const createRequest = (data) => API.post("/requests", data);
export const getMyRequests = () => API.get("/requests/my");
export const getDonorRequests = () => API.get("/requests/donor");
export const getAllRequests = () => API.get("/requests");
export const getRequestById = (id) => API.get(`/requests/${id}`);
export const acceptRequest = (id) => API.put(`/requests/${id}/accept`);
export const rejectRequest = (id, data) => API.put(`/requests/${id}/reject`, data);
export const markPicked = (id) => API.put(`/requests/${id}/picked`);
export const completeRequest = (id) => API.put(`/requests/${id}/complete`);

// ── Ratings ──────────────────────────────────────────────────────────────────
export const createRating = (data) => API.post("/ratings", data);
export const getNGORatings = (ngoId) => API.get(`/ratings/ngo/${ngoId}`);

// ── Notifications ─────────────────────────────────────────────────────────────
export const getNotifications = () => API.get("/notifications");
export const markAsRead = (id) => API.put(`/notifications/${id}/read`);
export const markAllRead = () => API.put("/notifications/read-all");
export const deleteNotification = (id) => API.delete(`/notifications/${id}`);

// ── Admin ─────────────────────────────────────────────────────────────────────
export const getAdminDashboard = () => API.get("/admin/dashboard");
export const getAllUsers = (params) => API.get("/admin/users", { params });
export const deleteUser = (id) => API.delete(`/admin/users/${id}`);
export const verifyUser = (id) => API.put(`/admin/users/${id}/verify`);

export default API;