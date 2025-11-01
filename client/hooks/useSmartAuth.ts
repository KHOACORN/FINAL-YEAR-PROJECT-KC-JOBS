// Smart Authentication Hook
// Handles intelligent routing based on user role

import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';

interface LoginResponse {
  success: boolean;
  token: string;
  user: {
    id: string;
    email: string;
    name: string;
    role: 'ADMIN' | 'USER' | 'EMPLOYER';
  };
}

export const useSmartAuth = () => {
  const navigate = useNavigate();

  /**
   * Handle login with smart routing
   * - ADMIN → /admin (Admin Panel)
   * - USER → / (Homepage)
   * - EMPLOYER → / (Homepage)
   */
  const handleSmartLogin = async (
    credentials: { email: string; password: string },
    loginApi: (creds: any) => Promise<LoginResponse>
  ) => {
    try {
      const response = await loginApi(credentials);

      if (!response.success) {
        throw new Error('Login failed');
      }

      const { user, token } = response;

      // Store token
      sessionStorage.setItem('auth_token', token);
      sessionStorage.setItem('user', JSON.stringify(user));

      // Smart routing based on role
      switch (user.role) {
        case 'ADMIN':
          // Admin → Admin Panel
          toast.success(`Welcome back, Admin ${user.name}!`);
          navigate('/admin', { replace: true });
          break;

        case 'EMPLOYER':
          // Employer → Homepage (or employer dashboard if exists)
          toast.success(`Welcome back, ${user.name}!`);
          navigate('/', { replace: true });
          break;

        case 'USER':
          // Regular user → Homepage
          toast.success(`Welcome back, ${user.name}!`);
          navigate('/', { replace: true });
          break;

        default:
          // Fallback to homepage
          toast.success('Login successful!');
          navigate('/', { replace: true });
      }

      return response;
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Login failed');
      throw error;
    }
  };

  /**
   * Handle logout
   */
  const handleLogout = () => {
    sessionStorage.removeItem('auth_token');
    sessionStorage.removeItem('user');
    sessionStorage.removeItem('admin_token');
    
    toast.success('Logged out successfully');
    navigate('/auth/login', { replace: true });
  };

  /**
   * Get current user
   */
  const getCurrentUser = () => {
    const userStr = sessionStorage.getItem('user');
    if (!userStr) return null;
    
    try {
      return JSON.parse(userStr);
    } catch {
      return null;
    }
  };

  /**
   * Check if user is authenticated
   */
  const isAuthenticated = (): boolean => {
    return !!sessionStorage.getItem('auth_token');
  };

  /**
   * Check if user is admin
   */
  const isAdmin = (): boolean => {
    const user = getCurrentUser();
    return user?.role === 'ADMIN';
  };

  /**
   * Check if user is employer
   */
  const isEmployer = (): boolean => {
    const user = getCurrentUser();
    return user?.role === 'EMPLOYER';
  };

  return {
    handleSmartLogin,
    handleLogout,
    getCurrentUser,
    isAuthenticated,
    isAdmin,
    isEmployer,
  };
};