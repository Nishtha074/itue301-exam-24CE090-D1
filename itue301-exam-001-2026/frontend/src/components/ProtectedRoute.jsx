import React, { useContext } from 'react';
import { Navigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

const ProtectedRoute = ({ children, allowedRoles }) => {
  const { token, role, loading } = useContext(AuthContext);

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <p style={{ fontSize: '1.2rem', color: '#94a3b8' }}>Loading...</p>
      </div>
    );
  }

  // If not logged in, redirect to login page
  if (!token) {
    return <Navigate to="/" replace />;
  }

  // If role checking is enabled and user doesn't have the appropriate role, redirect to my-leaves dashboard
  if (allowedRoles && !allowedRoles.includes(role)) {
    return <Navigate to="/my-leaves" replace />;
  }

  return children;
};

export default ProtectedRoute;
