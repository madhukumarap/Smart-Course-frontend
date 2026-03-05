import React, { createContext, useState, useContext, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [token, setToken] = useState(sessionStorage.getItem('token'));

  useEffect(() => {
    if (token) {
      fetchUser();
    } else {
      setLoading(false);
    }
  }, [token]);

  const fetchUser = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/auth/me', {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      setUser(response.data);
    } catch (error) {
      console.error('Error fetching user:', error);
      logout();
    } finally {
      setLoading(false);
    }
  };

  const login = async (email, password) => {
    try {
      const response = await axios.post('http://localhost:5000/api/auth/login', {
        email,
        password
      });
      
      const { token, ...userData } = response.data;
      
      sessionStorage.setItem('token', token);
      setToken(token);
      setUser(userData);
      
      toast.success('Login successful!');
      return userData;
    } catch (error) {
      toast.error(error.response?.data?.message || 'Login failed');
      return false;
    }
  };

  const register = async (userData) => {
    try {
      const response = await axios.post('http://localhost:5000/api/auth/register', userData);
      
      const { token, ...user } = response.data;
      sessionStorage.setItem('token', token);
      setToken(token);
      setUser(user);
      toast.success('Registration successful!');
      return true;
    } catch (error) {
      toast.error(error.response?.data?.message || 'Registration failed');
      return false;
    }
  };

  const logout = () => {
    sessionStorage.removeItem('token');
    setToken(null);
    setUser(null);
    toast.success('Logged out successfully');
  };

  // Get user's role slug (prioritize roleData if available, fallback to role)
  const getUserRole = () => {
    return user?.roleData?.slug || user?.role || null;
  };

  // Check if user has specific role
  const hasRole = (roleSlug) => {
    const userRole = getUserRole();
    return userRole === roleSlug;
  };

  // Check if user has permission
  const hasPermission = (permissionSlug) => {
    return user?.roleData?.permissions?.includes(permissionSlug) || false;
  };

  const value = {
    user,
    loading,
    login,
    register,
    logout,
    getUserRole,
    hasRole,
    hasPermission,
    token
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};