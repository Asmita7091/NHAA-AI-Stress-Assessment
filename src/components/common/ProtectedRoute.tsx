import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { UserRole } from '../../types/auth';

interface ProtectedRouteProps {
  allowedRoles?: (UserRole | string)[];
  children: React.ReactNode;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ allowedRoles, children }) => {
  const { isAuthenticated, role, user } = useAuth();
  const location = useLocation();

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  const currentRole = role || user.role;
  const isOfficial = currentRole === 'OFFICER' || currentRole === 'COUNSELLOR' || currentRole === 'ADMIN';

  // Unapproved official accounts are rejected from accessing protected dashboards
  if (isOfficial && user.isApproved === false) {
    return <Navigate to="/unauthorized" state={{ reason: 'PENDING_APPROVAL' }} replace />;
  }

  if (allowedRoles && currentRole) {
    const normCurrent = String(currentRole).toUpperCase();
    const hasRole = allowedRoles.some((r) => String(r).toUpperCase() === normCurrent);
    if (!hasRole) {
      return <Navigate to="/unauthorized" replace />;
    }
  }

  return <>{children}</>;
};
