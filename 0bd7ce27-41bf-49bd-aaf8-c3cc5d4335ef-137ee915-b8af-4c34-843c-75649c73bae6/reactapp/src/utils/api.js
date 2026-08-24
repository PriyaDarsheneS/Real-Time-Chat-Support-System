import axios from 'axios';

const SERVER_BASE = process.env.REACT_APP_BACKEND_URL || 'http://localhost:8080';
const API_BASE = `${SERVER_BASE}/api`;
const AUTH_BASE = `${SERVER_BASE}/auth`;

// Set up Axios request interceptor for JWT Bearer token
if (axios.interceptors && axios.interceptors.request && axios.interceptors.request.use) {
  axios.interceptors.request.use(
    (config) => {
      try {
        const token = localStorage.getItem('token') || sessionStorage.getItem('token');
        if (token && !config.headers.Authorization) {
          config.headers.Authorization = `Bearer ${token}`;
        }
      } catch {
        // ignore storage errors in non-browser environments
      }
      return config;
    },
    (error) => Promise.reject(error)
  );
}

// ---------------- AUTHENTICATION APIs ---------------- //

export const login = async (credentials) => {
  const response = await axios.post(`${AUTH_BASE}/login`, {
    username: credentials.username ? credentials.username.trim() : '',
    password: credentials.password ? credentials.password.trim() : ''
  });
  const data = response.data;
  if (data && data.token) {
    try {
      localStorage.setItem('token', data.token);
      localStorage.setItem('currentUser', JSON.stringify({
        username: data.username || (credentials.username ? credentials.username.trim() : ''),
        role: data.role || 'CUSTOMER',
        userId: data.userId || null,
        token: data.token
      }));
    } catch (e) {
      console.warn('Storage unavailable:', e);
    }
  }
  return data;
};

export const register = async (userData) => {
  const response = await axios.post(`${AUTH_BASE}/register`, {
    username: userData.username ? userData.username.trim() : '',
    email: userData.email ? userData.email.trim() : '',
    password: userData.password ? userData.password.trim() : '',
    role: userData.role || 'CUSTOMER',
    department: userData.department || null,
    phone: userData.phone || null
  });
  return response.data;
};

export const logout = () => {
  try {
    localStorage.removeItem('token');
    localStorage.removeItem('currentUser');
    sessionStorage.removeItem('token');
  } catch (e) {
    console.warn('Storage error on logout:', e);
  }
};

export const getToken = () => {
  try {
    return localStorage.getItem('token') || sessionStorage.getItem('token');
  } catch {
    return null;
  }
};

export const setToken = (token) => {
  try {
    localStorage.setItem('token', token);
  } catch (e) {
    console.warn('Storage error setting token:', e);
  }
};

export const getCurrentUser = () => {
  try {
    const raw = localStorage.getItem('currentUser');
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

export const setCurrentUser = (user) => {
  try {
    localStorage.setItem('currentUser', JSON.stringify(user));
  } catch (e) {
    console.warn('Storage error setting user:', e);
  }
};

export const isAuthenticated = () => {
  return Boolean(getToken());
};

// ---------------- SESSIONS APIs ---------------- //

export const createSession = async (sessionData) => {
  const response = await axios.post(`${API_BASE}/sessions`, sessionData);
  return response.data;
};

export const getSessionById = async (id) => {
  const response = await axios.get(`${API_BASE}/sessions/${id}`);
  return response.data;
};

export const closeSession = async (id) => {
  const response = await axios.put(`${API_BASE}/sessions/${id}/close`);
  return response.data;
};

export const deleteSession = async (id) => {
  const response = await axios.delete(`${API_BASE}/sessions/${id}`);
  return response.data;
};

export const getAllSessions = async () => {
  const response = await axios.get(`${API_BASE}/sessions`);
  return response.data;
};

// ---------------- MESSAGES APIs ---------------- //

export const createMessage = async (messageData) => {
  const response = await axios.post(`${API_BASE}/messages`, messageData);
  return response.data;
};

export const getMessagesBySessionId = async (sessionId) => {
  try {
    const response = await axios.get(`${API_BASE}/messages/${sessionId}`);
    return Array.isArray(response.data) ? response.data : [];
  } catch (error) {
    try {
      const fallback = await axios.get(`${API_BASE}/messages/session/${sessionId}`);
      return Array.isArray(fallback.data) ? fallback.data : [];
    } catch (fallbackError) {
      if (fallbackError?.response?.status === 404 || error?.response?.status === 404) {
        return [];
      }
      throw fallbackError;
    }
  }
};

export const markMessageAsRead = async (id) => {
  const response = await axios.put(`${API_BASE}/messages/${id}/read`);
  return response.data;
};

export const markSessionMessagesAsRead = async (sessionId, readerId) => {
  try {
    const params = readerId ? { readerId } : {};
    const response = await axios.put(`${API_BASE}/messages/session/${sessionId}/read`, null, { params });
    return response.data;
  } catch (e) {
    console.warn('Error marking session messages as read:', e);
    return null;
  }
};


// ---------------- QUEUE APIs ---------------- //

export const getAllQueueItems = async () => {
  const response = await axios.get(`${API_BASE}/queue`);
  return response.data;
};

export const getQueueItemById = async (id) => {
  const response = await axios.get(`${API_BASE}/queue/${id}`);
  return response.data;
};

export const createQueueItem = async (queueData) => {
  const response = await axios.post(`${API_BASE}/queue`, queueData);
  return response.data;
};

export const addToQueue = createQueueItem;

export const updateQueueStatus = async (id, status) => {
  const response = await axios.put(`${API_BASE}/queue/${id}/status`, { status });
  return response.data;
};

export const deleteQueueItem = async (id) => {
  const response = await axios.delete(`${API_BASE}/queue/${id}`);
  return response.data;
};

// ---------------- NOTIFICATIONS APIs ---------------- //

export const getAllNotifications = async () => {
  const response = await axios.get(`${API_BASE}/notifications`);
  return response.data;
};

export const getNotificationById = async (id) => {
  const response = await axios.get(`${API_BASE}/notifications/${id}`);
  return response.data;
};

export const createNotification = async (notificationData) => {
  const response = await axios.post(`${API_BASE}/notifications`, notificationData);
  return response.data;
};

export const markNotificationAsRead = async (id) => {
  const response = await axios.put(`${API_BASE}/notifications/${id}/read`);
  return response.data;
};

export const deleteNotification = async (id) => {
  const response = await axios.delete(`${API_BASE}/notifications/${id}`);
  return response.data;
};

// ---------------- AGENT AVAILABILITY APIs ---------------- //

export const getAllAvailability = async () => {
  const response = await axios.get(`${API_BASE}/availability`);
  return response.data;
};

export const getAvailability = async (agentId) => {
  const response = await axios.get(`${API_BASE}/availability/${agentId}`);
  return response.data;
};

export const createAvailability = async (availabilityData) => {
  const response = await axios.post(`${API_BASE}/availability`, availabilityData);
  return response.data;
};

export const updateAvailability = async (id, availabilityData) => {
  const response = await axios.put(`${API_BASE}/availability/${id}`, availabilityData);
  return response.data;
};

// ---------------- AUDIT LOGS APIs ---------------- //

export const getAllAuditLogs = async () => {
  const response = await axios.get(`${API_BASE}/audit`);
  return response.data;
};

export const getAuditLogsByUser = async (userId) => {
  const response = await axios.get(`${API_BASE}/audit/user/${userId}`);
  return response.data;
};

export const createAuditLog = async (logData) => {
  const response = await axios.post(`${API_BASE}/audit`, logData);
  return response.data;
};

// ---------------- USERS APIs ---------------- //

export const getAllUsers = async () => {
  const response = await axios.get(`${API_BASE}/users`);
  return response.data;
};

export const getUserById = async (id) => {
  const response = await axios.get(`${API_BASE}/users/${id}`);
  return response.data;
};

export const createUser = async (userData) => {
  const response = await axios.post(`${API_BASE}/users`, userData);
  return response.data;
};

export const deleteUser = async (id) => {
  const response = await axios.delete(`${API_BASE}/users/${id}`);
  return response.data;
};

// ---------------- ANALYTICS APIs ---------------- //

export const getAnalyticsSummary = async () => {
  try {
    const response = await axios.get(`${API_BASE}/analytics/summary`);
    return response.data;
  } catch (err) {
    console.warn('Error fetching analytics summary:', err);
    return {
      totalSessions: 0,
      totalMessages: 0,
      queueLength: 0,
      totalUsers: 0,
      availableAgents: 0,
      busyAgents: 0,
      averageRating: 5.0,
      averageResponseTimeSeconds: 15
    };
  }
};

export const getAllAnalytics = async () => {
  try {
    const response = await axios.get(`${API_BASE}/analytics`);
    return Array.isArray(response.data) ? response.data : [];
  } catch (err) {
    console.warn('Error fetching analytics list:', err);
    return [];
  }
};

export const createAnalytics = async (analyticsData) => {
  const response = await axios.post(`${API_BASE}/analytics`, analyticsData);
  return response.data;
};

export const getAvailableAgents = async () => {
  try {
    const response = await axios.get(`${API_BASE}/availability/status/AVAILABLE`);
    return Array.isArray(response.data) ? response.data : [];
  } catch (err) {
    console.warn('Error fetching available agents:', err);
    return [];
  }
};

export const updateAgentStatusDirect = async (agentId, status) => {
  const response = await axios.put(`${API_BASE}/availability/agent/${agentId}/status`, { status });
  return response.data;
};

const api = {
  // Auth
  login,
  register,
  logout,
  getToken,
  setToken,
  getCurrentUser,
  setCurrentUser,
  isAuthenticated,
  // Sessions
  createSession,
  getSessionById,
  closeSession,
  deleteSession,
  getAllSessions,
  // Messages
  createMessage,
  getMessagesBySessionId,
  markMessageAsRead,
  markSessionMessagesAsRead,
  // Queue
  getAllQueueItems,
  getQueueItemById,
  createQueueItem,
  addToQueue,
  updateQueueStatus,
  deleteQueueItem,
  // Notifications
  getAllNotifications,
  getNotificationById,
  createNotification,
  markNotificationAsRead,
  deleteNotification,
  // Availability
  getAllAvailability,
  getAvailability,
  createAvailability,
  updateAvailability,
  // Audit
  getAllAuditLogs,
  getAuditLogsByUser,
  createAuditLog,
  // Analytics
  getAnalyticsSummary,
  getAllAnalytics,
  createAnalytics,
  // Availability Helpers
  getAvailableAgents,
  updateAgentStatusDirect,
  // Users
  getAllUsers,
  getUserById,
  createUser,
  deleteUser,
};

export default api;

