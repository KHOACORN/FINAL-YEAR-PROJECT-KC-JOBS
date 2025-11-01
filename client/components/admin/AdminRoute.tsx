import { Navigate } from "react-router-dom";
import { useAuth } from "@/components/AuthProvider";
import { adminAuthApi } from "@/lib/adminApi";
import { ReactNode, useEffect, useState } from "react";

interface AdminRouteProps {
  children: ReactNode;
}

export default function AdminRoute({ children }: AdminRouteProps) {
  const { user, token: mainToken, isLoading: mainLoading } = useAuth();
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    // Check for admin token in sessionStorage
    const token = adminAuthApi.getToken();
    setAdminToken(token);
    setChecking(false);
  }, []);

  // Đang load auth data - hiển thị loading
  if (mainLoading || checking) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-muted-foreground">Đang tải...</p>
        </div>
      </div>
    );
  }

  // Check admin token first (for admin login)
  if (adminToken) {
    // Verify user is admin
    const storedUser = sessionStorage.getItem('user');
    if (storedUser) {
      try {
        const parsedUser = JSON.parse(storedUser);
        if (parsedUser.role === 'ADMIN') {
          return <>{children}</>;
        }
      } catch (e) {
        console.error('Failed to parse user:', e);
      }
    }
  }

  // Check main auth token (for regular user with ADMIN role)
  if (mainToken && user && user.role === "ADMIN") {
    return <>{children}</>;
  }

  // Not authenticated or not admin - redirect to admin login
  return <Navigate to="/admin/login" replace />;
}