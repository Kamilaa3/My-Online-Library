
import React, { createContext, useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { jwtDecode } from 'jwt-decode';

// Backend API base URL
const API_URL = 'http://localhost:5000/api/users';

const AuthContext = createContext();
export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [isLoading, setIsLoading] = useState(true);

  // Load user from token on initial load
  useEffect(() => {
    if (token) {
      try {
        const decoded = jwtDecode(token);

        if (decoded.exp * 1000 > Date.now()) {
          setUser({
            id: decoded.user?.id || decoded.id,
            role: decoded.user?.role || decoded.role,
          });

          axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
        } else {
          localStorage.removeItem('token');
          setToken(null);
        }
      } catch {
        localStorage.removeItem('token');
        setToken(null);
      }
    }
    setIsLoading(false);
  }, [token]);

  //LOGIN 
  const login = async (email, password) => {
    try {
      const res = await axios.post(`${API_URL}/login`, { email, password });
      const newToken = res.data.token;

      localStorage.setItem('token', newToken);
      setToken(newToken);

      const decoded = jwtDecode(newToken);
      setUser({
        id: decoded.user?.id || decoded.id,
        role: decoded.user?.role || decoded.role,
      });

      axios.defaults.headers.common['Authorization'] = `Bearer ${newToken}`;
      return true;
    } catch (err) {
      console.error('Login error:', err);
      throw err.response?.data?.msg || 'Login failed';
    }
  };

  //LOGOUT
  const logout = () => {
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
    delete axios.defaults.headers.common['Authorization'];
  };

  //REGISTER (SOLUTION B FIX)
  const register = async (name, email, password) => {
    try {
      await axios.post(`${API_URL}/register`, { name, email, password });
      return true;
    } catch (err) {
      console.error('Registration error:', err);
      throw err.response?.data?.msg || 'Registration failed';
    }
  };

  const value = {
    user,
    token,
    isLoading,
    login,
    logout,
    register,
    isAdmin: user?.role === 'admin',
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
