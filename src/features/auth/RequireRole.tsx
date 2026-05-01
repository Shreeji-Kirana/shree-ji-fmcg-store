import type React from 'react';
import type {StaffRole} from './AuthContext';
import {useAuth} from './AuthContext';
import {AccessDeniedPage} from '../../pages/system/AccessDeniedPage';

interface RequireRoleProps {
  roles: StaffRole[];
  children: React.ReactNode;
}

export function RequireRole({roles, children}: RequireRoleProps) {
  const auth = useAuth();
  const hasRole = auth.isAuthenticated && roles.some((role) => auth.roles.includes(role));

  if (!hasRole) {
    return <AccessDeniedPage />;
  }

  return <>{children}</>;
}
