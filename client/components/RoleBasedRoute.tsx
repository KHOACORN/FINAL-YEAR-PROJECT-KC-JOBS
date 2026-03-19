import { Navigate } from "react-router-dom";
import { useAuth } from "@/components/AuthProvider";
import { ReactNode, useEffect } from "react";
import { toast } from "sonner";

interface RoleBasedRouteProps {
  children: ReactNode;
  allowedRoles: Array<"ADMIN" | "EMPLOYER" | "CANDIDATE" | "GUEST">;
  redirectTo?: string;
  showAccessDenied?: boolean; // Hiển thị trang Access Denied thay vì redirect
}

/**
 * RoleBasedRoute Component
 * - Kiểm tra user có quyền truy cập route này không
 * - Redirect về trang phù hợp nếu không có quyền
 */
export default function RoleBasedRoute({ 
  children, 
  allowedRoles,
  redirectTo,
  showAccessDenied = false
}: RoleBasedRouteProps) {
  const { user, token, isLoading } = useAuth();

  // Đang load auth data
  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-muted-foreground">Đang tải...</p>
        </div>
      </div>
    );
  }

  // Chưa đăng nhập - redirect về landing
  if (!token || !user) {
    return <Navigate to="/landing" replace />;
  }

  // Không có quyền truy cập - redirect hoặc hiển thị Access Denied
  if (!allowedRoles.includes(user.role)) {
    // Show toast notification
    useEffect(() => {
      toast.error("Bạn không có quyền truy cập trang này!", {
        description: `Trang này chỉ dành cho: ${allowedRoles.map(r => {
          if (r === 'CANDIDATE') return 'Ứng viên';
          if (r === 'EMPLOYER') return 'Nhà tuyển dụng';
          if (r === 'ADMIN') return 'Quản trị viên';
          if (r === 'GUEST') return 'Khách tham quan';
          return r;
        }).join(', ')}`
      });
    }, []);
    
    // Nếu set showAccessDenied = true, hiển thị trang Access Denied
    if (showAccessDenied) {
      return <Navigate to="/access-denied" replace />;
    }
    
    if (redirectTo) {
      return <Navigate to={redirectTo} replace />;
    }
    
    // Auto redirect về dashboard phù hợp với role
    const defaultRedirect = {
      ADMIN: "/admin",
      EMPLOYER: "/employer/dashboard",
      CANDIDATE: "/dashboard",
      GUEST: "/guest/dashboard"
    };
    
    return <Navigate to={defaultRedirect[user.role]} replace />;
  }

  // Có quyền - hiển thị page
  return <>{children}</>;
}
