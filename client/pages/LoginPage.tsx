// Smart Login Page with Role-based Routing
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Mail, Lock, Eye, EyeOff, LogIn } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useSmartAuth } from '@/hooks/useSmartAuth';

// Mock API - Replace with real API
const mockLoginApi = async (credentials: { email: string; password: string }) => {
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 1000));

  // Mock users database
  const mockUsers = [
    {
      email: 'admin@example.com',
      password: 'admin123',
      user: {
        id: '1',
        email: 'admin@example.com',
        name: 'Admin User',
        role: 'ADMIN' as const,
      },
    },
    {
      email: 'employer@example.com',
      password: 'employer123',
      user: {
        id: '2',
        email: 'employer@example.com',
        name: 'Employer User',
        role: 'EMPLOYER' as const,
      },
    },
    {
      email: 'user@example.com',
      password: 'user123',
      user: {
        id: '3',
        email: 'user@example.com',
        name: 'Regular User',
        role: 'USER' as const,
      },
    },
  ];

  // Find user
  const foundUser = mockUsers.find(
    u => u.email === credentials.email && u.password === credentials.password
  );

  if (!foundUser) {
    throw new Error('Invalid email or password');
  }

  return {
    success: true,
    token: 'mock-jwt-token-' + Math.random().toString(36).substr(2, 9),
    user: foundUser.user,
  };
};

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const { handleSmartLogin } = useSmartAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!email || !password) {
      return;
    }

    try {
      setLoading(true);
      await handleSmartLogin({ email, password }, mockLoginApi);
    } catch (error) {
      // Error already handled in useSmartAuth
    } finally {
      setLoading(false);
    }
  };

  const quickLoginButtons = [
    { label: 'Login as Admin', email: 'admin@example.com', password: 'admin123', color: 'red' },
    { label: 'Login as Employer', email: 'employer@example.com', password: 'employer123', color: 'blue' },
    { label: 'Login as User', email: 'user@example.com', password: 'user123', color: 'green' },
  ];

  const handleQuickLogin = (email: string, password: string) => {
    setEmail(email);
    setPassword(password);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md"
      >
        {/* Logo/Brand */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-primary to-accent rounded-2xl mb-4">
            <span className="text-3xl font-bold text-white">KC</span>
          </div>
          <h1 className="text-3xl font-bold text-white mb-2">
            Đăng nhập / Đăng ký
          </h1>
          <p className="text-slate-400">
            Truy cập tài khoản hoá và ứng tuyển nhanh chóng
          </p>
        </div>

        {/* Login Form */}
        <div className="rounded-xl border border-slate-700 bg-slate-800 p-8 shadow-xl">
          <div className="flex gap-4 mb-6">
            <button className="flex-1 py-3 px-4 bg-primary text-white rounded-lg font-bold text-lg shadow-lg hover:bg-primary/90 transition-all duration-200 transform hover:scale-105">
              Đăng nhập
            </button>
            <Link 
              to="/auth/register"
              className="flex-1 py-3 px-4 bg-gradient-to-r from-accent to-secondary text-white rounded-lg font-bold text-lg text-center hover:from-accent/90 hover:to-secondary/90 transition-all duration-200 shadow-lg transform hover:scale-105"
            >
              Tạo tài khoản
            </Link>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Email */}
            <div>
              <label className="block text-sm font-medium text-slate-200 mb-2">
                Email
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
                <Input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="pl-10 bg-slate-700 border-slate-600 text-white placeholder:text-slate-400"
                  required
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="block text-sm font-medium text-slate-200 mb-2">
                Mật khẩu
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
                <Input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="pl-10 pr-10 bg-slate-700 border-slate-600 text-white placeholder:text-slate-400"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-300"
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
            </div>

            {/* Remember & Forgot */}
            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 text-sm text-slate-300 cursor-pointer">
                <input type="checkbox" className="rounded border-slate-600 bg-slate-700" />
                Ghi nhớ tôi
              </label>
              <Link to="/auth/forgot-password" className="text-sm text-primary hover:underline">
                Quên mật khẩu?
              </Link>
            </div>

            {/* Submit Button */}
            <Button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-primary to-accent hover:opacity-90 text-white font-medium"
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent" />
                  Đang đăng nhập...
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  <LogIn size={20} />
                  Đăng nhập
                </span>
              )}
            </Button>
          </form>

          {/* Divider */}
          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-slate-700"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-2 bg-slate-800 text-slate-400">hoặc</span>
            </div>
          </div>

          {/* Social Login */}
          <Button
            type="button"
            variant="outline"
            className="w-full border-slate-600 text-slate-300 hover:bg-slate-700"
          >
            <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24">
              <path
                fill="currentColor"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="currentColor"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="currentColor"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
              />
              <path
                fill="currentColor"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
              />
            </svg>
            Tiếp tục với Google
          </Button>

          {/* Demo Info */}
          <div className="mt-6 p-4 bg-slate-700/50 rounded-lg">
            <p className="text-xs font-semibold text-slate-300 mb-3">🎯 Quick Login (Demo):</p>
            <div className="space-y-2">
              {quickLoginButtons.map((btn) => (
                <button
                  key={btn.email}
                  type="button"
                  onClick={() => handleQuickLogin(btn.email, btn.password)}
                  className={`w-full text-left text-xs py-2 px-3 rounded bg-${btn.color}-500/10 text-${btn.color}-400 hover:bg-${btn.color}-500/20 transition-colors flex items-center justify-between`}
                >
                  <span>{btn.label}</span>
                  <span className="text-slate-500">{btn.email}</span>
                </button>
              ))}
            </div>
            <p className="text-xs text-slate-500 mt-3">
              * Click để tự động điền thông tin
            </p>
          </div>
        </div>

        {/* Features */}
        <div className="mt-6 text-center">
          <p className="text-sm text-slate-400 mb-4">
            Tại sao nên đăng ký tài khoản?
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="text-center p-3 bg-slate-800/50 rounded-lg border border-slate-700">
              <p className="text-xs text-slate-300">📄 Lưu CV & theo dõi trạng thái ứng tuyển</p>
            </div>
            <div className="text-center p-3 bg-slate-800/50 rounded-lg border border-slate-700">
              <p className="text-xs text-slate-300">💼 Gợi ý công việc và khoá học phù hợp</p>
            </div>
            <div className="text-center p-3 bg-slate-800/50 rounded-lg border border-slate-700">
              <p className="text-xs text-slate-300">🎨 Đồng bộ da thiết bị – Dark/Light mode</p>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}