import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

const api = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Request interceptor to add token
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers['Authorization'] = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Response interceptor to handle 401
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response && error.response.status === 401) {
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            window.location.href = '/';
        }
        return Promise.reject(error);
    }
);

// Chat APIs
export const fetchChatUsers = () => api.get('/chat/users');
export const fetchConversations = () => api.get('/chat/conversations');
export const fetchMessages = (userId) => api.get(`/chat/${userId}`);
export const fetchUnreadCounts = () => api.get('/chat/unread');
export const markMessagesAsRead = (senderId) => api.put(`/chat/read/${senderId}`);
export const deleteConversation = (userId) => api.delete(`/chat/conversation/${userId}`);

// Admin Chat APIs
export const fetchChatUsersAdmin = (targetUserId) => api.get(`/chat/admin/users/${targetUserId}`);
export const fetchConversationsAdmin = (targetUserId) => api.get(`/chat/admin/conversations/${targetUserId}`);
export const fetchMessagesAdmin = (targetUserId, otherUserId) => api.get(`/chat/admin/messages/${targetUserId}/${otherUserId}`);

// Medication APIs
export const fetchMedications = () => api.get('/medications');
export const addMedication = (data) => api.post('/medications', data);
export const deleteMedication = (id) => api.delete(`/medications/${id}`);

// Health APIs (assumed from Dashboard context)
export const fetchHealthLogs = () => api.get('/health');
export const addHealthLog = (data) => api.post('/health', data);

// User Data Export
export const exportHealthData = () => api.get('/users/export', { responseType: 'blob' });

// Upload APIs
export const uploadFile = (formData) => api.post('/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
});
export const fetchDocuments = () => api.get('/upload');
export const fetchUserDocumentsAdmin = (userId) => api.get(`/upload/user/${userId}`);
export const deleteDocument = (id) => api.delete(`/upload/${id}`);

export { API_URL };
export default api;
