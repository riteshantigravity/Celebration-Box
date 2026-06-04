import React, { createContext, useState, useEffect, useContext } from 'react';
import { authApi } from '../utils/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [role, setRole] = useState(localStorage.getItem('role'));
  const [loading, setLoading] = useState(true);
  const [addresses, setAddresses] = useState([]);

  // Fetch profile when token changes
  useEffect(() => {
    const fetchProfile = async () => {
      if (token) {
        try {
          const res = await authApi.getProfile();
          setUser(res.data);
          // Keep role in sync with the database (source of truth for admin access)
          if (res.data.role) {
            setRole(res.data.role);
            localStorage.setItem('role', res.data.role);
          }
          try {
            const addrRes = await authApi.getAddresses();
            setAddresses(addrRes.data);
          } catch (addrErr) {
            console.warn('Could not load addresses', addrErr);
            setAddresses([]);
          }
        } catch (err) {
          console.error('Error loading user profile', err);
          logout();
        }
      } else {
        setUser(null);
        setAddresses([]);
      }
      setLoading(false);
    };

    fetchProfile();
  }, [token]);

  const login = async (email, password) => {
    setLoading(true);
    try {
      const res = await authApi.login({ email, password });
      const { access_token, role: userRole } = res.data;

      localStorage.setItem('token', access_token);
      localStorage.setItem('role', userRole);
      setToken(access_token);
      setRole(userRole);
      return res.data;
    } finally {
      setLoading(false);
    }
  };

  const register = async (email, password, fullName, phone) => {
    setLoading(true);
    try {
      const res = await authApi.register({ email, password, full_name: fullName, phone });
      return res.data;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    setToken(null);
    setRole(null);
    setUser(null);
    setAddresses([]);
  };

  const refreshAddresses = async () => {
    if (token) {
      const res = await authApi.getAddresses();
      setAddresses(res.data);
    }
  };

  const addAddress = async (addressData) => {
    const res = await authApi.createAddress(addressData);
    await refreshAddresses();
    return res.data;
  };

  const removeAddress = async (id) => {
    await authApi.deleteAddress(id);
    await refreshAddresses();
  };

  const value = {
    user,
    token,
    role,
    loading,
    addresses,
    login,
    register,
    logout,
    refreshAddresses,
    addAddress,
    removeAddress
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
