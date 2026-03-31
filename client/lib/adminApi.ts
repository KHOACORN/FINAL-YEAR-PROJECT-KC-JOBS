/**
 * Admin API Library - Enhanced Version
 * Fixes authentication, endpoints, and type safety issues
 * 
 * Base URL: /api/admin
 * Authentication: Bearer Token from sessionStorage
 */

// ==================== CONFIGURATION ====================
const API_URL = import.meta.env.VITE_API_URL || '/api';

// ==================== TYPES ====================
export interface User {
  id: string;
  email: string;
  name: string;
  role: 'ADMIN' | 'EMPLOYER' | 'CANDIDATE' | 'GUEST';
  avatarUrl?: string;
  phone?: string;
  address?: string;
  bio?: string;
  createdAt: string;
  updatedAt: string;
  company?: {
    id: string;
    name: string;
  };
  _count?: {
    applications: number;
    cvs: number;
  };
}

// Add the ContactMessage interface here as well to ensure consistency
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

export interface Job {
  id: string;
  title: string;
  description: string;
  location: string;
  type: 'FULL_TIME' | 'PART_TIME' | 'CONTRACT' | 'INTERNSHIP' | 'REMOTE';
  experienceLevel: 'ENTRY' | 'JUNIOR' | 'MID' | 'SENIOR' | 'LEAD' | 'EXECUTIVE';
  salaryMin?: number;
  salaryMax?: number;
  imageUrl?: string;
  isActive: boolean;
  deadline?: string;
  createdAt: string;
  updatedAt: string;
  company: {
    id: string;
    name: string;
    logoUrl?: string;
  };
  industry?: {
    id: string;
    name: string;
  };
  skills?: Array<{
    skill: {
      id: string;
      name: string;
    };
  }>;
  _count?: {
    applications: number;
  };
}

export interface Company {
  id: string;
  name: string;
  website?: string;
  logoUrl?: string;
  description?: string;
  size?: string;
  founded?: number;
  location?: string;
  createdAt: string;
  updatedAt: string;
  industry?: {
    id: string;
    name: string;
  };
  _count?: {
    jobs: number;
    owner: number;
  };
}

export interface Application {
  id: string;
  coverNote?: string;
  status: 'PENDING' | 'REVIEWING' | 'INTERVIEW' | 'OFFER' | 'REJECTED';
  feedback?: string;
  interviewDate?: string;
  createdAt: string;
  updatedAt: string;
  user: {
    id: string;
    name: string;
    email: string;
  };
  job: {
    id: string;
    title: string;
    company: {
      name: string;
    };
  };
  cv?: {
    id: string;
    fileName: string;
  };
}

export interface Blog {
  id: string;
  title: string;
  slug: string;
  content: string;
  excerpt?: string;
  imageUrl?: string;
  author: {
    id: string;
    name: string;
  };
  status: 'draft' | 'published';
  publishedAt?: string;
  category?: string;
  tags?: string[];
  createdAt: string;
  updatedAt: string;
  _count?: {
    comments: number;
  };
}

export interface DashboardStats {
  success: boolean;
  stats: {
    totalUsers: number;
    totalJobs: number;
    totalCompanies: number;
    totalApplications: number;
    activeJobs: number;
    inactiveJobs?: number;
    pendingApplications: number;
    approvedApplications?: number;
    rejectedApplications?: number;
    newUsersToday?: number;
    newUsersThisWeek?: number;
  };
  recent: {
    users: Array<{
      id: string;
      name: string;
      email: string;
      role: string;
      createdAt: string;
    }>;
    jobs: Job[];
  };
}

export interface PaginatedResponse<T> {
  success: boolean;
  data?: T[];
  users?: T[];
  jobs?: T[];
  companies?: T[];
  applications?: T[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  user?: T;
  job?: T;
  company?: T;
  application?: T;
  file?: T;
  error?: string;
  message?: string;
}

// ==================== AUTHENTICATION ====================
/**
 * Get authentication token from sessionStorage
 * FIXED: Use same storage as useSmartAuth.ts
 */
const getAuthToken = (): string | null => {
  return sessionStorage.getItem('auth_token');
};

/**
 * Set authentication token
 */
const setAuthToken = (token: string): void => {
  sessionStorage.setItem('auth_token', token);
};

/**
 * Remove authentication token
 */
const removeAuthToken = (): void => {
  sessionStorage.removeItem('auth_token');
  sessionStorage.removeItem('user');
};

/**
 * Check if user is authenticated
 */
const isAuthenticated = (): boolean => {
  return !!getAuthToken();
};

// ==================== BASE FETCH WRAPPER ====================
/**
 * Base fetch wrapper for admin API
 * FIXED: Handle both JSON and FormData
 */
async function adminFetch<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getAuthToken();
  
  const headers: Record<string, string> = {
    ...(options.headers as Record<string, string>),
  };

  // Only add Content-Type for non-FormData requests
  if (!(options.body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
  }

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ 
      error: `Request failed with status ${response.status}` 
    }));
    throw new Error(error.error || error.message || `HTTP ${response.status}`);
  }

  return response.json();
}

// ==================== ADMIN AUTH API ====================
export const adminAuthApi = {
  /**
   * Admin login
   * FIXED: Endpoint should match backend route
   */
  login: (data: { email: string; password: string }) =>
    adminFetch<{ success: boolean; token: string; admin: User }>('/admin/login', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  /**
   * Admin logout
   */
  logout: () => adminFetch('/admin/logout', { method: 'POST' }),

  /**
   * Get admin profile
   */
  getProfile: () => adminFetch<{ success: boolean; admin: User }>('/admin/profile'),

  /**
   * Set authentication token
   */
  setToken: setAuthToken,
  
  /**
   * Remove authentication token
   */
  removeToken: removeAuthToken,
  
  /**
   * Get authentication token
   */
  getToken: getAuthToken,
  
  /**
   * Check if authenticated
   */
  isAuthenticated,
};

// ==================== ADMIN DASHBOARD API ====================
export const adminDashboardApi = {
  /**
   * Get dashboard statistics
   * FIXED: Endpoint matches backend controller
   */
  getStats: () => adminFetch<DashboardStats>('/admin/dashboard/stats'),
};

// ==================== ADMIN USER MANAGEMENT API ====================
export const adminUsersApi = {
  /**
   * Get all users with pagination and filters
   */
  getAll: (params?: {
    page?: number;
    limit?: number;
    search?: string;
    role?: 'ADMIN' | 'EMPLOYER' | 'CANDIDATE';
  }) => {
    const query = new URLSearchParams(params as any).toString();
    return adminFetch<PaginatedResponse<User>>(`/admin/users?${query}`);
  },

  /**
   * Get single user by ID
   */
  getById: (id: string) => 
    adminFetch<ApiResponse<User>>(`/admin/users/${id}`),

  /**
   * Create new user
   */
  create: (data: {
    name: string;
    email: string;
    role: 'ADMIN' | 'EMPLOYER' | 'CANDIDATE' | 'GUEST';
    phone?: string;
    address?: string;
    bio?: string;
  }) =>
    adminFetch<ApiResponse<User>>('/admin/users', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  /**
   * Update user
   * FIXED: Use PATCH method to match backend
   */
  update: (id: string, data: {
    name?: string;
    email?: string;
    role?: 'ADMIN' | 'EMPLOYER' | 'CANDIDATE' | 'GUEST';
    phone?: string;
    address?: string;
    bio?: string;
  }) =>
    adminFetch<ApiResponse<User>>(`/admin/users/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    }),

  /**
   * Delete user
   */
  delete: (id: string) =>
    adminFetch<ApiResponse>(`/admin/users/${id}`, { method: 'DELETE' }),
};

// ==================== ADMIN JOB MANAGEMENT API ====================
export const adminJobsApi = {
  /**
   * Get all jobs with pagination and filters
   */
  getAll: (params?: {
    page?: number;
    limit?: number;
    search?: string;
    status?: 'active' | 'inactive';
  }) => {
    const query = new URLSearchParams(params as any).toString();
    return adminFetch<PaginatedResponse<Job>>(`/admin/jobs?${query}`);
  },

  /**
   * Get single job by ID
   */
  getById: (id: string) =>
    adminFetch<ApiResponse<Job>>(`/admin/jobs/${id}`),

  /**
   * Create new job
   */
  create: (data: {
    title: string;
    description: string;
    location: string;
    type: Job['type'];
    experienceLevel: Job['experienceLevel'];
    salaryMin?: number;
    salaryMax?: number;
    companyId: string;
    isActive?: boolean;
  }) =>
    adminFetch<ApiResponse<Job>>('/admin/jobs', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  /**
   * Update job
   * FIXED: Use PATCH method to match backend
   */
  update: (id: string, data: {
    title?: string;
    description?: string;
    location?: string;
    type?: Job['type'];
    experienceLevel?: Job['experienceLevel'];
    salaryMin?: number;
    salaryMax?: number;
    isActive?: boolean;
  }) =>
    adminFetch<ApiResponse<Job>>(`/admin/jobs/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    }),

  /**
   * Delete job
   */
  delete: (id: string) =>
    adminFetch<ApiResponse>(`/admin/jobs/${id}`, { method: 'DELETE' }),

  /**
   * Toggle job active status
   */
  toggleActive: (id: string, isActive: boolean) =>
    adminFetch<ApiResponse<Job>>(`/admin/jobs/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ isActive }),
    }),
};

// ==================== ADMIN COMPANY MANAGEMENT API ====================
export const adminCompaniesApi = {
  /**
   * Get all companies with pagination and filters
   */
  getAll: (params?: {
    page?: number;
    limit?: number;
    search?: string;
  }) => {
    const query = new URLSearchParams(params as any).toString();
    return adminFetch<PaginatedResponse<Company>>(`/admin/companies?${query}`);
  },

  /**
   * Get single company by ID
   */
  getById: (id: string) =>
    adminFetch<ApiResponse<Company>>(`/admin/companies/${id}`),

  /**
   * Create new company
   */
  create: (data: {
    name: string;
    website?: string;
    description?: string;
    size?: string;
    founded?: number;
    location?: string;
    industryId?: string;
  }) =>
    adminFetch<ApiResponse<Company>>('/admin/companies', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  /**
   * Update company
   * FIXED: Use PATCH method to match backend
   */
  update: (id: string, data: {
    name?: string;
    website?: string;
    description?: string;
    size?: string;
    founded?: number;
    location?: string;
    industryId?: string;
  }) =>
    adminFetch<ApiResponse<Company>>(`/admin/companies/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    }),

  /**
   * Delete company
   */
  delete: (id: string) =>
    adminFetch<ApiResponse>(`/admin/companies/${id}`, { method: 'DELETE' }),
};

// ==================== ADMIN APPLICATION MANAGEMENT API ====================
export const adminApplicationsApi = {
  /**
   * Get all applications with pagination and filters
   */
  getAll: (params?: {
    page?: number;
    limit?: number;
    status?: Application['status'];
    jobId?: string;
  }) => {
    const query = new URLSearchParams(params as any).toString();
    return adminFetch<PaginatedResponse<Application>>(`/admin/applications?${query}`);
  },

  /**
   * Get single application by ID
   */
  getById: (id: string) =>
    adminFetch<ApiResponse<Application>>(`/admin/applications/${id}`),

  /**
   * Update application
   * FIXED: Use PATCH method to match backend
   */
  update: (id: string, data: {
    status?: Application['status'];
    feedback?: string;
    interviewDate?: string;
  }) =>
    adminFetch<ApiResponse<Application>>(`/admin/applications/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    }),

  /**
   * Delete application
   */
  delete: (id: string) =>
    adminFetch<ApiResponse>(`/admin/applications/${id}`, { method: 'DELETE' }),
};

// ==================== ADMIN BLOG MANAGEMENT API ====================
export const adminBlogsApi = {
  /**
   * Get all blogs with pagination and filters
   */
  getAll: (params?: {
    page?: number;
    limit?: number;
    status?: 'draft' | 'published' | 'all';
    search?: string;
  }) => {
    const query = new URLSearchParams(params as any).toString();
    return adminFetch<{ success: boolean; blogs: Blog[]; pagination: { total: number; page: number; limit: number; totalPages: number } }>(`/admin/blogs?${query}`);
  },

  /**
   * Get single blog by ID
   */
  getById: (id: string) =>
    adminFetch<ApiResponse<Blog>>(`/admin/blogs/${id}`),

  /**
   * Create new blog
   */
  create: (data: {
    title: string;
    content: string;
    excerpt?: string;
    category?: string;
    tags?: string[];
    status: 'draft' | 'published';
    imageUrl?: string;
  }) =>
    adminFetch<ApiResponse<Blog>>('/admin/blogs', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  /**
   * Update blog
   */
  update: (id: string, data: {
    title?: string;
    content?: string;
    excerpt?: string;
    category?: string;
    tags?: string[];
    status?: 'draft' | 'published';
    imageUrl?: string;
  }) =>
    adminFetch<ApiResponse<Blog>>(`/admin/blogs/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),

  /**
   * Delete blog
   */
  delete: (id: string) =>
    adminFetch<ApiResponse>(`/admin/blogs/${id}`, { method: 'DELETE' }),
};

// ==================== ADMIN CONTACT MANAGEMENT API ====================
export const adminContactApi = {
  // Admin: Get all contact messages
  getAllMessages: (params?: { status?: string; search?: string }) => {
    const query = new URLSearchParams(params as any).toString();
    return adminFetch<{ data: ContactMessage[] }>(`/contact?${query}`);
  },
  
  // Admin: Get contact message by ID
  getMessageById: (id: string) =>
    adminFetch<{ data: ContactMessage }>(`/contact/${id}`),
  
  // Admin: Update contact message status
  updateMessageStatus: (id: string, data: { status: string; response?: string; respondedBy?: string }) =>
    adminFetch<{ message: string; data: ContactMessage }>(`/contact/${id}/status`, { method: 'PUT', body: JSON.stringify(data) }),
  
  // Admin: Delete contact message
  deleteMessage: (id: string) =>
    adminFetch<{ message: string }>(`/contact/${id}`, { method: 'DELETE' }),
};

// ==================== ADMIN MEDIA MANAGEMENT API ====================
export const adminMediaApi = {
  /**
   * Upload media file
   * FIXED: Proper FormData handling
   */
  upload: async (file: File) => {
    const token = getAuthToken();
    const formData = new FormData();
    formData.append('file', file);
    
    const response = await fetch(`${API_URL}/admin/media/upload`, {
      method: 'POST',
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      body: formData,
    });
    
    if (!response.ok) {
      const error = await response.json().catch(() => ({ 
        error: 'Upload failed' 
      }));
      throw new Error(error.error || `HTTP ${response.status}`);
    }
    
    return response.json();
  },

  /**
   * Delete media file
   */
  delete: (filename: string) =>
    adminFetch<ApiResponse>(`/admin/media/${filename}`, { method: 'DELETE' }),

  /**
   * Get all media files
   */
  getAll: () =>
    adminFetch<ApiResponse<any[]>>('/admin/media'),
};

// ==================== ADMIN UTILITIES ====================
export const adminUtils = {
  /**
   * Format date to Vietnamese locale
   */
  formatDate: (date: string | Date) => {
    return new Date(date).toLocaleDateString('vi-VN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  },

  /**
   * Format date to relative time (e.g., "2 hours ago")
   */
  formatRelativeTime: (date: string | Date) => {
    const now = new Date();
    const then = new Date(date);
    const diffMs = now.getTime() - then.getTime();
    const diffSecs = Math.floor(diffMs / 1000);
    const diffMins = Math.floor(diffSecs / 60);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffDays > 30) return adminUtils.formatDate(date);
    if (diffDays > 0) return `${diffDays} ngày trước`;
    if (diffHours > 0) return `${diffHours} giờ trước`;
    if (diffMins > 0) return `${diffMins} phút trước`;
    return 'Vừa xong';
  },

  /**
   * Format currency to Vietnamese Dong
   */
  formatCurrency: (amount: number) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND',
    }).format(amount);
  },

  /**
   * Format file size
   */
  formatFileSize: (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  },

  /**
   * Get status badge color
   */
  getStatusColor: (status: string) => {
    const colors: Record<string, string> = {
      PENDING: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400',
      REVIEWING: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400',
      INTERVIEW: 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400',
      OFFER: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
      REJECTED: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400',
      ACTIVE: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
      INACTIVE: 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400',
    };
    return colors[status] || 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400';
  },

  /**
   * Get role badge color
   */
  getRoleColor: (role: string) => {
    const colors: Record<string, string> = {
      ADMIN: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400',
      EMPLOYER: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400',
      CANDIDATE: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
    };
    return colors[role] || 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400';
  },

  /**
   * Get job type label
   */
  getJobTypeLabel: (type: Job['type']) => {
    const labels: Record<string, string> = {
      FULL_TIME: 'Toàn thời gian',
      PART_TIME: 'Bán thời gian',
      CONTRACT: 'Hợp đồng',
      INTERNSHIP: 'Thực tập',
      REMOTE: 'Từ xa',
    };
    return labels[type] || type;
  },

  /**
   * Get experience level label
   */
  getExperienceLevelLabel: (level: Job['experienceLevel']) => {
    const labels: Record<string, string> = {
      ENTRY: 'Mới bắt đầu',
      JUNIOR: 'Junior',
      MID: 'Middle',
      SENIOR: 'Senior',
      LEAD: 'Lead',
      EXECUTIVE: 'Executive',
    };
    return labels[level] || level;
  },

  /**
   * Truncate text
   */
  truncate: (text: string, maxLength: number = 100) => {
    if (text.length <= maxLength) return text;
    return text.slice(0, maxLength) + '...';
  },
};

// ==================== EXPORT ALL ====================
export const adminApi = {
  auth: adminAuthApi,
  dashboard: adminDashboardApi,
  users: adminUsersApi,
  jobs: adminJobsApi,
  companies: adminCompaniesApi,
  applications: adminApplicationsApi,
  contact: adminContactApi,
  media: adminMediaApi,
  blogs: adminBlogsApi,
  utils: adminUtils,
};

export default adminApi;
