import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import React, { ReactNode } from 'react';

interface ProtectedRouteProps {
  children?: ReactNode;
  redirectTo?: string;
  requiredRole?: string; // Single required role
  allowedRoles?: string[]; // Alternative: array of allowed roles
  fallbackPath?: string; // Optional different path for role mismatch
}

/**
 * ProtectedRoute component with optional role-based access control
 * 
 * Usage examples:
 * 1. Basic authentication: <ProtectedRoute> or <ProtectedRoute />
 * 2. Single role requirement: <ProtectedRoute requiredRole="admin">
 * 3. Multiple allowed roles: <ProtectedRoute allowedRoles={['admin', 'editor']}>
 */
const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ 
  children, 
  redirectTo = '/login',
  requiredRole,
  allowedRoles,
  fallbackPath = '/'
}) => {
  const { user, isLoading } = useAuth();

  // Show loading state while checking authentication
  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  // If no user is authenticated, redirect to login
  if (!user) {
    return <Navigate to={redirectTo} replace />;
  }

  // Check for single required role (as mentioned in the chat)
  if (requiredRole && user?.role !== requiredRole) {
    return <Navigate to={fallbackPath} replace />;
  }

  // Alternative: Check for multiple allowed roles
  if (allowedRoles && allowedRoles.length > 0) {
    if (!user.role || !allowedRoles.includes(user.role)) {
      return <Navigate to={fallbackPath} replace />;
    }
  }

  // If children are provided, render them, otherwise render Outlet for nested routes
  return children ? <>{children}</> : <Outlet />;
};

export default ProtectedRoute;