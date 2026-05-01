import type React from 'react';
import {createContext, useContext, useMemo} from 'react';

export type StaffRole = 'admin' | 'delivery';

interface AuthState {
  isAuthenticated: boolean;
  roles: StaffRole[];
}

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({children}: {children: React.ReactNode}) {
  const value = useMemo<AuthState>(() => {
    const devRole = import.meta.env.VITE_DEV_AUTH_ROLE as StaffRole | undefined;
    const roles = devRole === 'admin' || devRole === 'delivery' ? [devRole] : [];

    return {
      isAuthenticated: roles.length > 0,
      roles,
    };
  }, []);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }

  return context;
}
