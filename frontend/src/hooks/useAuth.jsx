import React, { createContext, useContext, useState, useEffect } from 'react';
import API from '../api/api.jsx';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [role, setRole] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const savedRole = localStorage.getItem('role');
    if (token && savedRole) {
      setRole(savedRole);
      setUser({}); // optionally fetch user info
    }
    setLoading(false);
  }, []);

  // ----------------- USER -----------------
  const login = async (email, password) => {
    try {
      const res = await API.post('/auth/login', { email, password });
      const token = res.data;
      const decoded = JSON.parse(atob(token.split('.')[1]));
      localStorage.setItem('token', token);
      localStorage.setItem('role', decoded.role);
      setRole(decoded.role);
      setUser(decoded);
      return { success: true };
    } catch (err) {
      return { success: false, message: err.response?.data?.message || 'Login failed' }; // ✅ actual error
    }
  };

  const registerUser = async (name, email, password) => {
    try {
      await API.post('/auth/register', { name, email, password });
      return { success: true };
    } catch (err) {
      return { success: false, message: err.response?.data?.message || 'Register failed' };
    }
  };

  // ----------------- ADMIN / DRIVER -----------------
  // const requestOtp = async (phoneNumber) => {
  //   try {
  //     const params = new URLSearchParams();
  //     params.append('phoneNumber', phoneNumber);
  //     await API.post('/auth/request-otp', params, {
  //       headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
  //     });
  //     return { success: true };
  //   } catch (err) {
  //     return { success: false, message: err.response?.data?.message || 'OTP request failed' };
  //   }
  // };
  const requestOtp = async (phone, role) => {
    try {
      await API.post('/auth/request-otp', null, {  // ✅ API not api
        params: { phoneNumber: phone, role }
      });
      return { success: true };
    } catch (err) {
      return { success: false, message: err.response?.data?.message || err.message };
    }
  };
  const verifyOtp = async (phoneNumber, otp) => {
    try {
      const params = new URLSearchParams();
      params.append('phoneNumber', phoneNumber);
      params.append('otp', otp);
  
      const res = await API.post('/auth/verify-otp', params, {
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      });
  
      const token = res.data;
      const decoded = JSON.parse(atob(token.split('.')[1]));
  
      localStorage.setItem('token', token);
      localStorage.setItem('role', decoded.role);
  
      setUser(decoded);
      setRole(decoded.role);
  
      return { success: true };
    } catch (err) {
      return { success: false, message: err.response?.data?.message || 'OTP verification failed' }; // ✅ actual error
    }
  };
  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    setUser(null);
    setRole(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        role,
        loading,
        login,
        registerUser,
        requestOtp,
        verifyOtp,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);