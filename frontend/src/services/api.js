import axios from 'axios';

const BASE_URL = import.meta.env.VITE_API_URL || '/api';

const api = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth
export const authAPI = {
  signup: (data) => api.post('/auth/signup', data),
  login:  (data) => api.post('/auth/login', data),
};

// Users
export const usersAPI = {
  getAll:   () => api.get('/users'),
  getMe:    () => api.get('/users/me'),
};

// Projects
export const projectsAPI = {
  getAll:       ()           => api.get('/projects'),
  getById:      (id)         => api.get(`/projects/${id}`),
  create:       (data)       => api.post('/projects', data),
  update:       (id, data)   => api.put(`/projects/${id}`, data),
  delete:       (id)         => api.delete(`/projects/${id}`),
  addMember:    (pid, uid)   => api.post(`/projects/${pid}/members/${uid}`),
  removeMember: (pid, uid)   => api.delete(`/projects/${pid}/members/${uid}`),
};

// Tasks
export const tasksAPI = {
  getByProject: (projectId) => api.get(`/projects/${projectId}/tasks`),
  getById:      (id)        => api.get(`/tasks/${id}`),
  getMyTasks:   ()          => api.get('/tasks/my'),
  getOverdue:   ()          => api.get('/tasks/overdue'),
  create:       (pid, data) => api.post(`/projects/${pid}/tasks`, data),
  update:       (id, data)  => api.put(`/tasks/${id}`, data),
  updateStatus: (id, status)=> api.patch(`/tasks/${id}/status?status=${status}`),
  delete:       (id)        => api.delete(`/tasks/${id}`),
};

// Dashboard
export const dashboardAPI = {
  get: () => api.get('/dashboard'),
};

export default api;
