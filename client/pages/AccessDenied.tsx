import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/components/AuthProvider';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ShieldAlert, ArrowLeft, Home } from 'lucide-react';
import { motion } from 'framer-motion';

export default function AccessDenied() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const getDashboardRoute = () => {
    if (!user) return '/landing';
    
    switch (user.role) {
      case 'ADMIN':
        return '/admin';
      case 'EMPLOYER':
        return '/employer/dashboard';
      case 'CANDIDATE':
        return '/dashboard';
      default:
        return '/home';
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-lg"
      >
        <Card className="border-red-500/20">
          <CardHeader className="text-center pb-4">
            <div className="mx-auto mb-4 p-3 bg-red-500/10 rounded-full w-fit">
              <ShieldAlert className="h-12 w-12 text-red-500" />
            </div>
            <CardTitle className="text-2xl font-bold">Truy cập bị từ chối</CardTitle>
            <CardDescription className="text-base mt-2">
              Bạn không có quyền truy cập trang này
            </CardDescription>
          </CardHeader>
          
          <CardContent className="space-y-4">
            <div className="bg-muted/50 rounded-lg p-4">
              <p className="text-sm text-muted-foreground text-center">
                {user ? (
                  <>
                    Bạn đang đăng nhập với vai trò: <br />
                    <span className="font-semibold text-foreground">
                      {user.role === 'CANDIDATE' && '🎯 Ứng viên'}
                      {user.role === 'EMPLOYER' && '🏢 Nhà tuyển dụng'}
                      {user.role === 'ADMIN' && '👑 Quản trị viên'}
                    </span>
                    <br />
                    Trang này yêu cầu quyền truy cập khác.
                  </>
                ) : (
                  'Vui lòng đăng nhập để tiếp tục.'
                )}
              </p>
            </div>

            <div className="space-y-2">
              <Button 
                onClick={() => navigate(getDashboardRoute())} 
                className="w-full"
                size="lg"
              >
                <Home className="mr-2 h-4 w-4" />
                Về trang chủ
              </Button>
              
              <Button 
                onClick={() => navigate(-1)} 
                variant="outline"
                className="w-full"
                size="lg"
              >
                <ArrowLeft className="mr-2 h-4 w-4" />
                Quay lại
              </Button>
            </div>

            <div className="pt-4 border-t text-center">
              <p className="text-xs text-muted-foreground">
                Nếu bạn cho rằng đây là lỗi, vui lòng liên hệ với quản trị viên
              </p>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
