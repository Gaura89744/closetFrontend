import React, { createContext, useContext, useEffect, useState } from "react";
import { Platform } from "react-native";
import * as SecureStore from "expo-secure-store";
import authService from "../services/authService";
import { setAuthToken } from "../services/api";

const AuthContext = createContext(null);

const storage = {
  getItem: async (key) =>
    Platform.OS === "web"
      ? localStorage.getItem(key)
      : await SecureStore.getItemAsync(key),
  setItem: async (key, value) =>
    Platform.OS === "web"
      ? localStorage.setItem(key, value)
      : await SecureStore.setItemAsync(key, value),
  deleteItem: async (key) =>
    Platform.OS === "web"
      ? localStorage.removeItem(key)
      : await SecureStore.deleteItemAsync(key),
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const restoreSession = async () => {
      try {
        const token = await storage.getItem("token");
        if (token) {
          setAuthToken(token);
          const data = await authService.getMe();
          setUser(data.user);
        }
      } catch (error) {
        await storage.deleteItem("token");
        setAuthToken(null);
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    restoreSession();
  }, []);

  const signup = async (userData) => {
    const data = await authService.signup(userData);
    await storage.setItem("token", data.token);
    setAuthToken(data.token);
    setUser(data.user);
    return data;
  };

  const login = async (userData) => {
    const data = await authService.login(userData);
    await storage.setItem("token", data.token);
    setAuthToken(data.token);
    setUser(data.user);
    return data;
  };

  const logout = async () => {
    await storage.deleteItem("token");
    setAuthToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, signup, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  return useContext(AuthContext);
};
