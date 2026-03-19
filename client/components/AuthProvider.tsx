import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

export type User = {
  id: string;
  name: string;
  email: string;
  role: "ADMIN" | "EMPLOYER" | "CANDIDATE" | "GUEST";
};

type AuthContextValue = {
  user: User | null;
  token: string | null;
  setAuth: (a: { user: User; token: string } | null) => void;
  logout: () => void;
  isAuthenticated: boolean;
  isLoading: boolean;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);
const STORAGE_KEY = "fusion.auth";
const TOKEN_KEY = "token";

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
};

export const AuthProvider: React.FC<React.PropsWithChildren> = ({
  children,
}) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Load auth data from localStorage on mount
  useEffect(() => {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      try {
        const parsed = JSON.parse(raw) as { user: User; token: string };
        setUser(parsed.user);
        setToken(parsed.token);
        // Đồng bộ token để API có thể sử dụng
        localStorage.setItem(TOKEN_KEY, parsed.token);
      } catch (error) {
        console.error("Failed to parse auth data:", error);
        // Clear invalid data
        localStorage.removeItem(STORAGE_KEY);
        localStorage.removeItem(TOKEN_KEY);
      }
    }
    // Mark loading as complete
    setIsLoading(false);
  }, []);

  const setAuth = (a: { user: User; token: string } | null) => {
    if (!a) {
      // Logout: clear all auth data
      localStorage.removeItem(STORAGE_KEY);
      localStorage.removeItem(TOKEN_KEY);
      setUser(null);
      setToken(null);
    } else {
      // Login: save auth data to both storage keys
      localStorage.setItem(STORAGE_KEY, JSON.stringify(a));
      localStorage.setItem(TOKEN_KEY, a.token); // Để API có thể đọc
      setUser(a.user);
      setToken(a.token);
    }
  };

  const logout = () => {
    setAuth(null);
  };

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      token,
      setAuth,
      logout,
      isAuthenticated: !!token && !!user,
      isLoading,
    }),
    [user, token, isLoading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};