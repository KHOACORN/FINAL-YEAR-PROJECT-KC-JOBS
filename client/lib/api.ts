// API Base URL
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api';

// Get token from localStorage
const getToken = () => localStorage.getItem('token');

// Base fetch wrapper
async function apiFetch<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getToken();

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Request failed' }));
    throw new Error(error.error || `HTTP ${response.status}`);
  }

  return response.json();
}

// ==================== AUTH API ====================
export const authApi = {
  register: (data: {
    email: string;
    password: string;
    name: string;
    role?: 'CANDIDATE' | 'EMPLOYER';
    phone?: string;
  }) => apiFetch('/auth/register', { method: 'POST', body: JSON.stringify(data) }),

  login: (data: { email: string; password: string }) =>
    apiFetch<{ user: any; token: string }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  getMe: () => apiFetch('/me', { method: 'GET' }),
};

// ==================== USER PROFILE API ====================
export const userApi = {
  // Lấy profile của user hiện tại
  getProfile: () => apiFetch<{ data: any }>('/user/profile'),
  
  // Cập nhật profile
  updateProfile: async (data: any, avatarFile?: File) => {
    const token = getToken();
    const formData = new FormData();
    
    Object.entries(data).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        formData.append(key, String(value));
      }
    });
    
    if (avatarFile) {
      formData.append('avatar', avatarFile);
    }
    
    const response = await fetch(`${API_URL}/user/profile`, {
      method: 'PUT',
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      body: formData,
    });
    
    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: 'Update failed' }));
      throw new Error(error.error || `HTTP ${response.status}`);
    }
    
    return response.json();
  },
  
  // Lấy danh sách companies của user
  getUserCompanies: () => apiFetch<{ companies: any[] }>('/user/companies'),
  
  // Lấy danh sách skills của user
  getMySkills: () => apiFetch<{ data: any[] }>('/user/skills'),
  
  // Thêm skill cho user
  addSkill: (data: { skillId: string; proficiency?: number; yearsOfExperience?: number }) =>
    apiFetch('/user/skills', { method: 'POST', body: JSON.stringify(data) }),
  
  // Xóa skill
  deleteSkill: (skillId: string) => 
    apiFetch(`/user/skills/${skillId}`, { method: 'DELETE' }),
  
  // Lấy danh sách CV
  getMyCVs: () => apiFetch<{ data: any[] }>('/user/cvs'),
  
  // Upload CV
  uploadCV: async (file: File) => {
    const token = getToken();
    const formData = new FormData();
    formData.append('cv', file);
    
    const response = await fetch(`${API_URL}/user/cvs`, {
      method: 'POST',
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      body: formData,
    });
    
    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: 'Upload failed' }));
      throw new Error(error.error || `HTTP ${response.status}`);
    }
    
    return response.json();
  },
  
  // Xóa CV
  deleteCV: (cvId: string) => 
    apiFetch(`/user/cvs/${cvId}`, { method: 'DELETE' }),
  
  // Get user by ID
  getById: (id: string) =>
    apiFetch<{ user: any }>(`/users/${id}`),
};

// ==================== JOBS API ====================
export const jobsApi = {
  getAll: (params?: {
    search?: string;
    location?: string;
    type?: string;
    experienceLevel?: string;
    companyId?: string;
    industryId?: string;
  }) => {
    const query = new URLSearchParams(params as any).toString();
    return apiFetch<{ jobs: any[] }>(`/jobs?${query}`);
  },

  getById: (id: string) => apiFetch<any>(`/jobs/${id}`),

  create: (data: any) =>
    apiFetch('/jobs', { method: 'POST', body: JSON.stringify(data) }),

  update: (id: string, data: any) =>
    apiFetch(`/jobs/${id}`, { method: 'PUT', body: JSON.stringify(data) }),

  delete: (id: string) => apiFetch(`/jobs/${id}`, { method: 'DELETE' }),
};

// ==================== COMPANIES API ====================
export const companiesApi = {
  getAll: (params?: { search?: string; industryId?: string }) => {
    const query = new URLSearchParams(params as any).toString();
    return apiFetch<{ companies: any[] }>(`/companies?${query}`);
  },

  getById: (id: string) => apiFetch<{ company: any }>(`/companies/${id}`),

  create: (data: any) =>
    apiFetch('/companies', { method: 'POST', body: JSON.stringify(data) }),

  update: (id: string, data: any) =>
    apiFetch(`/companies/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
};

// ==================== APPLICATIONS API ====================
export const applicationsApi = {
  getAll: (params?: { jobId?: string; userId?: string; status?: string }) => {
    const query = new URLSearchParams(params as any).toString();
    return apiFetch<{ applications: any[] }>(`/applications?${query}`);
  },

  getById: (id: string) => apiFetch<{ application: any }>(`/applications/${id}`),

  create: (data: { jobId: string; cvId?: string; coverNote?: string }) =>
    apiFetch('/applications', { method: 'POST', body: JSON.stringify(data) }),

  update: (id: string, data: { status?: string; feedback?: string; interviewDate?: string }) =>
    apiFetch(`/applications/${id}`, { method: 'PUT', body: JSON.stringify(data) }),

  delete: (id: string) => apiFetch(`/applications/${id}`, { method: 'DELETE' }),

  getStats: (params?: { companyId?: string }) => {
    const query = new URLSearchParams(params as any).toString();
    return apiFetch<{ stats: any }>(`/applications/stats?${query}`);
  },
};

// ==================== SKILLS API ====================
export const skillsApi = {
  getAll: (params?: { category?: string; search?: string }) => {
    const query = new URLSearchParams(params as any).toString();
    return apiFetch<{ skills: any[] }>(`/skills?${query}`);
  },

  getById: (id: string) => apiFetch<{ skill: any }>(`/skills/${id}`),

  create: (data: { name: string; category?: string; description?: string }) =>
    apiFetch('/skills', { method: 'POST', body: JSON.stringify(data) }),

  update: (id: string, data: any) =>
    apiFetch(`/skills/${id}`, { method: 'PUT', body: JSON.stringify(data) }),

  delete: (id: string) => apiFetch(`/skills/${id}`, { method: 'DELETE' }),
};

// ==================== USER SKILLS API ====================
export const userSkillsApi = {
  getMy: () => apiFetch<{ skills: any[] }>('/user-skills'),

  getByUserId: (userId: string) => apiFetch<{ skills: any[] }>(`/user-skills/${userId}`),

  add: (data: { skillId: string; proficiency?: number; yearsOfExperience?: number }) =>
    apiFetch('/user-skills', { method: 'POST', body: JSON.stringify(data) }),

  remove: (skillId: string) => apiFetch(`/user-skills/${skillId}`, { method: 'DELETE' }),
};

// ==================== COURSE TYPE ====================
export interface Course {
  id: string;
  title: string;
  slug: string;
  description: string;
  level: string;
  price: number;
  duration: string;
  students: number;
  rating: number;
  image: string;
  instructor: string;
  skills: string[];
  featured: boolean;
  status: string;
  createdAt: string;
  updatedAt: string;
}

// ==================== COURSES API ====================
export const coursesApi = {
  getAll: (params?: { provider?: string; skillId?: string; search?: string }) => {
    const query = new URLSearchParams(params as any).toString();
    return apiFetch<{ courses: Course[] }>(`/courses?${query}`);
  },

  getById: (id: string) => apiFetch<{ course: Course }>(`/courses/${id}`),

  getRecommended: () => 
    apiFetch<{ courses: Course[]; missingSkills: number }>('/courses/recommended'),

  create: (data: Partial<Course>) =>
    apiFetch<{ message: string; course: Course }>('/courses', { method: 'POST', body: JSON.stringify(data) }),

  update: (id: string, data: Partial<Course>) =>
    apiFetch<{ message: string; course: Course }>(`/courses/${id}`, { method: 'PUT', body: JSON.stringify(data) }),

  delete: (id: string) =>
    apiFetch<{ message: string }>(`/courses/${id}`, { method: 'DELETE' }),
};

// ==================== CV UPLOAD API ====================
export const cvApi = {
  upload: async (file: File) => {
    const formData = new FormData();
    formData.append('cv', file);

    const token = getToken();
    const response = await fetch(`${API_URL}/upload-cv`, {
      method: 'POST',
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      body: formData,
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: 'Upload failed' }));
      throw new Error(error.error || `HTTP ${response.status}`);
    }

    return response.json();
  },
};

// ==================== CONTACT MESSAGE TYPE ====================
export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: 'unread' | 'read' | 'replied';
  createdAt: string;
  updatedAt: string;
  response?: string;
  respondedAt?: string;
  respondedBy?: string;
}

// ==================== CONTACT API ====================
export const contactApi = {
  // Create a new contact message
  createMessage: (data: { name: string; email: string; subject: string; message: string }) =>
    apiFetch<{ message: string; data: ContactMessage }>('/contact', { method: 'POST', body: JSON.stringify(data) }),
  
  // Admin: Get all contact messages
  getAllMessages: (params?: { status?: string; search?: string }) => {
    const query = new URLSearchParams(params as any).toString();
    return apiFetch<{ data: ContactMessage[] }>(`/contact?${query}`);
  },
  
  // Admin: Get contact message by ID
  getMessageById: (id: string) =>
    apiFetch<{ data: ContactMessage }>(`/contact/${id}`),
  
  // Admin: Update contact message status
  updateMessageStatus: (id: string, data: { status: string; response?: string; respondedBy?: string }) =>
    apiFetch<{ message: string; data: ContactMessage }>(`/contact/${id}/status`, { method: 'PUT', body: JSON.stringify(data) }),
  
  // Admin: Delete contact message
  deleteMessage: (id: string) =>
    apiFetch<{ message: string }>(`/contact/${id}`, { method: 'DELETE' }),
  
  // User: Get own contact messages
  getUserMessages: () =>
    apiFetch<{ data: ContactMessage[] }>('/contact/user'),
};

// ==================== AUTH HELPERS ====================
export const auth = {
  setToken: (token: string) => localStorage.setItem('token', token),
  
  removeToken: () => localStorage.removeItem('token'),
  
  getToken,
  
  isAuthenticated: () => !!getToken(),
};