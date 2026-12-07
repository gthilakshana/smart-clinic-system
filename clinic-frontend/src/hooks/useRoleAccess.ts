import { useAuth } from '../context/AuthContext';
import type { Role } from '../types/clinic';

export function getHomePathForRole(role?: Role | null): string {
  switch (role) {
    case 'ADMIN':
      return '/admin/dashboard';
    case 'DOCTOR':
      return '/doctor/dashboard';
    case 'PATIENT':
      return '/patient/dashboard';
    default:
      return '/login';
  }
}

export function useRoleAccess() {
  const { currentUser, isAuthenticated } = useAuth();

  const role = currentUser?.role ?? null;

  const hasRole = (allowedRoles: Role[]): boolean => {
    if (!role) return false;
    return allowedRoles.includes(role);
  };

  const defaultRoute = getHomePathForRole(role);

  return {
    currentUser,
    role,
    isAuthenticated,
    hasRole,
    isAdmin: role === 'ADMIN',
    isDoctor: role === 'DOCTOR',
    isPatient: role === 'PATIENT',
    defaultRoute,
  };
}

