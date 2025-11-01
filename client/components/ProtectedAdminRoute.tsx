// Protected Route for Admin Panel
// Only allows ADMIN role to access

import { Navigate } from 'react-router-dom';
import { useSmartAuth } from '@/hooks/useSmartAuth';
import { motion } from 'framer-motion';
import { ShieldX } from 'lucide-react';

interface ProtectedAdminRouteProps {
  children: React.ReactNode;
}

export default function ProtectedAdminRoute({ children }: ProtectedAdminRouteProps) {
  const { isAuthenticated, isAdmin, getCurrentUser } = useSmartAuth();

  // Not authenticated → redirect to login
  if (!isAuthenticated()) {
    return <Navigate to="/auth/login" replace />;
  }

  // Authenticated but not admin → show access denied
  if (!isAdmin()) {
    const user = getCurrentUser();
    
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="w-full max-w-md"
        >
          <div className="rounded-xl border border-slate-700 bg-slate-800 p-8 shadow-xl text-center">
            <div className="flex items-center justify-center mb-6">
              <div className="rounded-lg bg-red-500/20 p-4">
                <ShieldX size={48} className="text-red-500" />
              </div>
            </div>
            
            <h1 className="text-2xl font-bold text-white mb-2">
              Access Denied
            </h1>
            <p className="text-slate-400 mb-6">
              You don't have permission to access the admin panel.
            </p>

            <div className="bg-slate-700 rounded-lg p-4 mb-6">
              <p className="text-sm text-slate-300">
                Current user: <span className="font-semibold text-white">{user?.name}</span>
              </p>
              <p className="text-sm text-slate-300">
                Role: <span className="font-semibold text-white">{user?.role}</span>
              </p>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => window.history.back()}
                className="flex-1 px-4 py-2 bg-slate-700 text-white rounded-lg hover:bg-slate-600 transition-colors"
              >
                Go Back
              </button>
              <button
                onClick={() => window.location.href = '/'}
                className="flex-1 px-4 py-2 bg-gradient-to-r from-primary to-accent text-white rounded-lg hover:opacity-90 transition-opacity"
              >
                Go Home
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    );
  }

  // Admin user → render children
  return <>{children}</>;
}