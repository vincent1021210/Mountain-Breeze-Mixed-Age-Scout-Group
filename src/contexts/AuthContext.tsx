"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  type ReactNode,
} from "react";
import { useRouter, usePathname } from "next/navigation";
import {
  type AuthUser,
  authenticate,
  saveAuth,
  clearAuth,
  loadAuth,
} from "@/lib/auth";
import { isAdminUser, isAdminOnlyPath } from "@/lib/permissions";
import { isNativeApp, NATIVE_AUTO_LOGIN_ID } from "@/lib/native";
import { useSettings } from "@/contexts/SettingsContext";

interface AuthContextValue {
  user: AuthUser | null;
  loading: boolean;
  isAdmin: boolean;
  login: (idNumber: string) => boolean;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const pathname = usePathname();
  const { allMembers, ready, adminIds } = useSettings();

  useEffect(() => {
    if (!ready) return;
    const stored = loadAuth();
    if (stored) {
      // 依最新名冊重新驗證，同步管理員身分
      const refreshed = authenticate(stored.idNumber, allMembers, adminIds);
      if (refreshed) {
        saveAuth(refreshed);
        setUser(refreshed);
        setLoading(false);
        return;
      }
      clearAuth();
    }

    if (isNativeApp()) {
      const autoUser = authenticate(NATIVE_AUTO_LOGIN_ID, allMembers, adminIds);
      if (autoUser) {
        saveAuth(autoUser);
        setUser(autoUser);
        setLoading(false);
        return;
      }
    }

    setUser(null);
    setLoading(false);
  }, [ready, allMembers, adminIds]);

  useEffect(() => {
    if (loading) return;
    const path = (pathname || "/").replace(/\/$/, "") || "/";
    const onLoginPage = path === "/login";
    if (!user && !onLoginPage) {
      router.replace("/login");
    } else if (user && onLoginPage) {
      router.replace("/");
    } else if (user && isAdminOnlyPath(path) && !isAdminUser(user)) {
      router.replace("/");
    }
  }, [user, loading, pathname, router]);

  const login = useCallback(
    (idNumber: string) => {
      const authUser = authenticate(idNumber, allMembers, adminIds);
      if (!authUser) return false;
      saveAuth(authUser);
      setUser(authUser);
      router.replace("/");
      return true;
    },
    [adminIds, allMembers, router]
  );

  const logout = useCallback(() => {
    clearAuth();
    setUser(null);
    router.replace("/login");
  }, [router]);

  const isAdmin = isAdminUser(user);

  return (
    <AuthContext.Provider value={{ user, loading, isAdmin, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
