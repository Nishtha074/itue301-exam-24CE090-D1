import React, { createContext, useState, useEffect } from 'react';
import API from '../services/api';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [employee, setEmployee] = useState(null);
  const [token, setToken] = useState(null);
  const [role, setRole] = useState(null);
  const [loading, setLoading] = useState(true);

  // Restore session from localStorage on application load
  useEffect(() => {
    const savedToken = localStorage.getItem('token');
    const savedEmployee = localStorage.getItem('employee');
    const savedRole = localStorage.getItem('role');

    if (savedToken && savedEmployee && savedRole) {
      setToken(savedToken);
      setEmployee(JSON.parse(savedEmployee));
      setRole(savedRole);
    }
    setLoading(false);
  }, []);

  // Login handler
  const login = async (email) => {
    try {
      const response = await API.post('/auth/login', { email });
      const { token: receivedToken, employee: receivedEmployee, role: receivedRole } = response.data;

      // Update state
      setToken(receivedToken);
      setEmployee(receivedEmployee);
      setRole(receivedRole);

      // Save to localStorage
      localStorage.setItem('token', receivedToken);
      localStorage.setItem('employee', JSON.stringify(receivedEmployee));
      localStorage.setItem('role', receivedRole);

      return { success: true, role: receivedRole };
    } catch (error) {
      console.error('Login error details:', error.response?.data || error.message);
      return {
        success: false,
        message: error.response?.data?.message || 'Login failed. Please verify your email.'
      };
    }
  };

  // Logout handler
  const logout = () => {
    // Clear state
    setToken(null);
    setEmployee(null);
    setRole(null);

    // Clear localStorage
    localStorage.removeItem('token');
    localStorage.removeItem('employee');
    localStorage.removeItem('role');
  };

  return (
    <AuthContext.Provider value={{ employee, token, role, login, logout, loading }}>
      {!loading && children}
    </AuthContext.Provider>
  );
};
