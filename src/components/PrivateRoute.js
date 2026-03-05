import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const PrivateRoute = ({ children, role }) => {
  const { user, loading, getUserRole } = useAuth();

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mb-4"></div>
          <p className="text-gray-500">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" />;
  }

  const userRole = getUserRole();

  // If a specific role is required, check if user has it
  if (role && userRole !== role) {
    const redirectPath = getDashboardPath(userRole);
    return <Navigate to={redirectPath} />;
  }

  return children;
};

const getDashboardPath = (role) => {
  switch(role) {
    case 'super_admin':
      return '/super-admin';
    case 'admin':
      return '/admin';
    case 'verifier':
      return '/verifier';
    case 'student':
      return '/student';
    default:
      return '/login';
  }
};

export default PrivateRoute;