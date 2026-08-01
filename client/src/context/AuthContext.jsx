import React, { createContext, useContext, useState, useEffect } from 'react';
import { authAPI } from '../services/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  // Initialize stored session on boot
  useEffect(() => {
    const savedToken = localStorage.getItem('v360_token') || sessionStorage.getItem('v360_token');
    const savedUser = localStorage.getItem('v360_user') || sessionStorage.getItem('v360_user');

    if (savedToken && savedUser) {
      try {
        setToken(savedToken);
        setUser(JSON.parse(savedUser));
      } catch (e) {
        localStorage.removeItem('v360_user');
        localStorage.removeItem('v360_token');
      }
    }
    setLoading(false);
  }, []);

  const handleLogin = async (email, password, rememberMe = true) => {
    const data = await authAPI.login({ email, password });
    const storage = rememberMe ? localStorage : sessionStorage;

    setUser(data);
    setToken(data.token);

    storage.setItem('v360_token', data.token);
    storage.setItem('v360_user', JSON.stringify(data));
    return data;
  };

  const handleRegisterVolunteer = async (volunteerData, rememberMe = true) => {
    const data = await authAPI.registerVolunteer(volunteerData);
    const storage = rememberMe ? localStorage : sessionStorage;

    setUser(data);
    setToken(data.token);

    storage.setItem('v360_token', data.token);
    storage.setItem('v360_user', JSON.stringify(data));
    return data;
  };

  const handleRegisterOrganization = async (orgData, rememberMe = true) => {
    const data = await authAPI.registerOrganization(orgData);
    const storage = rememberMe ? localStorage : sessionStorage;

    setUser(data);
    setToken(data.token);

    storage.setItem('v360_token', data.token);
    storage.setItem('v360_user', JSON.stringify(data));
    return data;
  };

  const handleLogout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('v360_token');
    localStorage.removeItem('v360_user');
    sessionStorage.removeItem('v360_token');
    sessionStorage.removeItem('v360_user');
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        login: handleLogin,
        registerVolunteer: handleRegisterVolunteer,
        registerOrganization: handleRegisterOrganization,
        logout: handleLogout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
