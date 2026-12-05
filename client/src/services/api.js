import axios from 'axios';

export const TOKEN_STORAGE_KEY = 'skillbridge_token';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

// Attach JWT from localStorage to outgoing requests when present
api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_STORAGE_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Clear invalid/expired tokens on 401 responses outside login/register
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const url = error.config?.url || '';
    const isAuthAttempt = url.includes('/auth/login') || url.includes('/auth/register');

    if (error.response?.status === 401 && !isAuthAttempt) {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
      window.dispatchEvent(new Event('skillbridge:unauthorized'));
    }

    return Promise.reject(error);
  }
);

export const checkHealth = async () => {
  const response = await api.get('/health');
  return response.data;
};

export const authApi = {
  register: async (payload) => {
    const response = await api.post('/auth/register', payload);
    return response.data;
  },
  login: async (payload) => {
    const response = await api.post('/auth/login', payload);
    return response.data;
  },
  getMe: async () => {
    const response = await api.get('/auth/me');
    return response.data;
  },
};

export const profileApi = {
  getProfile: async () => {
    const response = await api.get('/profile');
    return response.data;
  },
  updateProfile: async (payload) => {
    const response = await api.put('/profile', payload);
    return response.data;
  },
};

export const assessmentApi = {
  getSkills: async () => {
    const response = await api.get('/skills');
    return response.data;
  },
  getAssessments: async () => {
    const response = await api.get('/assessments');
    return response.data;
  },
  getAssessmentById: async (id) => {
    const response = await api.get(`/assessments/${id}`);
    return response.data;
  },
  submitAssessment: async (id, payload) => {
    const response = await api.post(`/assessments/${id}/submit`, payload);
    return response.data;
  },
};

export const resultApi = {
  getMyResults: async () => {
    const response = await api.get('/results/me');
    return response.data;
  },
  getResultById: async (id) => {
    const response = await api.get(`/results/${id}`);
    return response.data;
  },
};

export const analysisApi = {
  getSkillGaps: async () => {
    const response = await api.get('/analysis/skill-gaps');
    return response.data;
  },
  getSummary: async () => {
    const response = await api.get('/analysis/summary');
    return response.data;
  },
  getProgress: async () => {
    const response = await api.get('/analysis/progress');
    return response.data;
  },
  getRoles: async () => {
    const response = await api.get('/roles');
    return response.data;
  },
  getRoleSkills: async (roleId) => {
    const response = await api.get(`/roles/${encodeURIComponent(roleId)}/skills`);
    return response.data;
  },
};

export const roadmapApi = {
  getMyRoadmap: async () => {
    const response = await api.get('/roadmaps/me');
    return response.data;
  },
  generateRoadmap: async () => {
    const response = await api.post('/roadmaps/generate');
    return response.data;
  },
  updateTaskStatus: async (taskId, status) => {
    const response = await api.patch(`/roadmaps/tasks/${taskId}/status`, { status });
    return response.data;
  },
};

export const aiApi = {
  getSuggestions: async () => {
    const response = await api.get('/ai/suggestions');
    return response.data;
  },
  generateQuiz: async (payload) => {
    const response = await api.post('/ai/generate-quiz', payload, { timeout: 25000 });
    return response.data;
  },
  explainAnswer: async (payload) => {
    const response = await api.post('/ai/explain-answer', payload, { timeout: 25000 });
    return response.data;
  },
};

export default api;
