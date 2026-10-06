import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

// Request interceptor to attach JWT token if present
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor to handle common error responses
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      const isAuthRoute = error.config.url?.includes('/auth/login') || error.config.url?.includes('/auth/register');
      if (!isAuthRoute) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        if (!window.location.pathname.startsWith('/login')) {
          window.location.href = '/login?session_expired=true';
        }
      }
    }
    return Promise.reject(error);
  }
);

export const authApi = {
  register: async (payload) => {
    const response = await api.post('/auth/register', payload);
    return response.data;
  },
  login: async (credentials) => {
    const response = await api.post('/auth/login', credentials);
    return response.data;
  },
  getMe: async () => {
    const response = await api.get('/auth/me');
    return response.data;
  },
};

export const healthApi = {
  check: async () => {
    const response = await api.get('/health');
    return response.data;
  },
};

export const studentsApi = {
  getProfile: async () => {
    const response = await api.get('/students/me/profile');
    return response.data;
  },
  updateProfile: async (data) => {
    const response = await api.put('/students/me/profile', data);
    return response.data;
  },
  getSkills: async () => {
    const response = await api.get('/students/me/skills');
    return response.data;
  },
  addSkill: async (skillData) => {
    const response = await api.post('/students/me/skills', skillData);
    return response.data;
  },
  removeSkill: async (skillId) => {
    const response = await api.delete(`/students/me/skills/${skillId}`);
    return response.data;
  },
  getBookmarks: async () => {
    const response = await api.get('/students/me/bookmarks');
    return response.data;
  },
  getCatalog: async () => {
    const response = await api.get('/students/skills/catalog');
    return response.data;
  },
};

export const problemsApi = {
  list: async (params = {}) => {
    const response = await api.get('/problems', { params });
    return response.data;
  },
  get: async (id) => {
    const response = await api.get(`/problems/${id}`);
    return response.data;
  },
  create: async (data) => {
    const response = await api.post('/problems', data);
    return response.data;
  },
  update: async (id, data) => {
    const response = await api.put(`/problems/${id}`, data);
    return response.data;
  },
  delete: async (id) => {
    const response = await api.delete(`/problems/${id}`);
    return response.data;
  },
  myProblems: async () => {
    const response = await api.get('/problems/my');
    return response.data;
  },
  bookmark: async (id) => {
    const response = await api.post(`/problems/${id}/bookmark`);
    return response.data;
  },
  unbookmark: async (id) => {
    const response = await api.delete(`/problems/${id}/bookmark`);
    return response.data;
  },
  apply: async (id, data) => {
    const response = await api.post(`/problems/${id}/apply`, data);
    return response.data;
  },
  matchingStudents: async (id) => {
    const response = await api.get(`/problems/${id}/matching-students`);
    return response.data;
  },
};

export const applicationsApi = {
  myApplications: async () => {
    const response = await api.get('/applications/my');
    return response.data;
  },
  forProblem: async (problemId) => {
    const response = await api.get(`/applications/problem/${problemId}`);
    return response.data;
  },
  accept: async (id) => {
    const response = await api.post(`/applications/${id}/accept`);
    return response.data;
  },
  reject: async (id) => {
    const response = await api.post(`/applications/${id}/reject`);
    return response.data;
  },
  withdraw: async (id) => {
    const response = await api.post(`/applications/${id}/withdraw`);
    return response.data;
  },
};

export const teamsApi = {
  myTeams: async () => {
    const response = await api.get('/teams/my');
    return response.data;
  },
  get: async (id) => {
    const response = await api.get(`/teams/${id}`);
    return response.data;
  },
  create: async (data) => {
    const response = await api.post('/teams', data);
    return response.data;
  },
  update: async (id, data) => {
    const response = await api.put(`/teams/${id}`, data);
    return response.data;
  },
  addMember: async (teamId, data) => {
    const response = await api.post(`/teams/${teamId}/members`, data);
    return response.data;
  },
  removeMember: async (teamId, userId) => {
    const response = await api.delete(`/teams/${teamId}/members/${userId}`);
    return response.data;
  },
  listTasks: async (teamId) => {
    const response = await api.get(`/teams/${teamId}/tasks`);
    return response.data;
  },
  createTask: async (teamId, data) => {
    const response = await api.post(`/teams/${teamId}/tasks`, data);
    return response.data;
  },
  updateTask: async (teamId, taskId, data) => {
    const response = await api.put(`/teams/${teamId}/tasks/${taskId}`, data);
    return response.data;
  },
  deleteTask: async (teamId, taskId) => {
    const response = await api.delete(`/teams/${teamId}/tasks/${taskId}`);
    return response.data;
  },
};

export const recommendationsApi = {
  getForStudent: async () => {
    const response = await api.get('/recommendations/problems');
    return response.data;
  },
  getSkillGaps: async () => {
    const response = await api.get('/recommendations/skill-gaps');
    return response.data;
  },
};

export const notificationsApi = {
  getAll: async () => {
    const response = await api.get('/notifications');
    return response.data;
  },
  getUnreadCount: async () => {
    const response = await api.get('/notifications/unread-count');
    return response.data;
  },
  markRead: async (id) => {
    const response = await api.post(`/notifications/${id}/read`);
    return response.data;
  },
  markAllRead: async () => {
    const response = await api.post('/notifications/read-all');
    return response.data;
  },
};

export const analyticsApi = {
  getStudentStats: async () => {
    const response = await api.get('/analytics/student');
    return response.data;
  },
  getOrganizationStats: async () => {
    const response = await api.get('/analytics/organization');
    return response.data;
  },
};

export const adminApi = {
  getStats: async () => {
    const response = await api.get('/admin/stats');
    return response.data;
  },
  getUsers: async (params = {}) => {
    const response = await api.get('/admin/users', { params });
    return response.data;
  },
  updateUserStatus: async (userId, data) => {
    const response = await api.put(`/admin/users/${userId}/status`, data);
    return response.data;
  },
  getProblems: async () => {
    const response = await api.get('/admin/problems');
    return response.data;
  },
};

export default api;

