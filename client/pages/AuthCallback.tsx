import { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '@/components/AuthProvider';
import { toast } from 'sonner';

export default function AuthCallback() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { setAuth } = useAuth();

  useEffect(() => {
    const token = searchParams.get('token');
    const error = searchParams.get('error');
    const errorMessage = searchParams.get('errorMessage');

    console.log('AuthCallback - Token:', token);
    console.log('AuthCallback - Error:', error);
    console.log('AuthCallback - ErrorMessage:', errorMessage);

    if (error) {
      console.error('OAuth error detected:', error, errorMessage);
      toast.error(errorMessage || 'Đăng nhập Google thất bại. Vui lòng thử lại.');
      navigate('/auth/login');
      return;
    }

    if (!token) {
      console.error('No token received');
      toast.error('Không nhận được token. Vui lòng thử lại.');
      navigate('/auth/login');
      return;
    }

    // Decode token to get user info
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      
      // Fetch user details
      fetch('/api/me', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      })
        .then(res => res.json())
        .then(data => {
          if (data.user) {
            setAuth({ user: data.user, token });
            
            // Xóa pending role sau khi đăng nhập thành công
            localStorage.removeItem('pending_oauth_role');
            
            toast.success(`Chào mừng ${data.user.name}! Đăng nhập thành công.`);
            
            // Redirect based on role
            let redirectTo = '/home';
            if (data.user.role === 'ADMIN') {
              redirectTo = '/admin';
            } else if (data.user.role === 'EMPLOYER') {
              redirectTo = '/employer/dashboard';
            } else {
              redirectTo = '/dashboard'; // CANDIDATE
            }
            navigate(redirectTo);
          } else {
            throw new Error('Invalid user data');
          }
        })
        .catch(err => {
          console.error('Failed to fetch user:', err);
          toast.error('Không thể lấy thông tin người dùng.');
          navigate('/auth/login');
        });
    } catch (err) {
      console.error('Token decode error:', err);
      toast.error('Token không hợp lệ.');
      navigate('/auth/login');
    }
  }, [searchParams, navigate, setAuth]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
      <div className="text-center">
        <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500 mb-4"></div>
        <p className="text-slate-300 text-lg">Đang đăng nhập...</p>
      </div>
    </div>
  );
}
