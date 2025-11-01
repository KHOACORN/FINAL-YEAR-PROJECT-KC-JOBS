import { Navigate } from "react-router-dom";
import { useAuth } from "@/components/AuthProvider";
import { ReactNode } from "react";

interface ProtectedRouteProps {
  children: ReactNode;
}

/**
 * ProtectedRoute Component
 * - Kiểm tra xem user đã đăng nhập chưa
 * - Nếu chưa có token → Redirect về /landing
 * - Nếu có token → Hiển thị page
 */
export default function ProtectedRoute({ children }: ProtectedRouteProps) {
  const { token, isLoading } = useAuth();

  // Đang load auth data từ localStorage - hiển thị loading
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
  if (!token) {
    return <Navigate to="/landing" replace />;
  }

  // Đã đăng nhập - hiển thị page
  return <>{children}</>;
}