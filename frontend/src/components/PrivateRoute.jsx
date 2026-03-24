import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.jsx';

const PrivateRoute = ({ children, allowedRoles }) => {
  const { role, loading } = useAuth();

  if (loading) return <div>Loading...</div>;

  if (!role || !allowedRoles.includes(role)) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

export default PrivateRoute;