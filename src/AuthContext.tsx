import React, { createContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { jwtDecode } from 'jwt-decode';

const API_URL = 'http://192.168.0.121:3000';

export const AuthContext = createContext<any>(null);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [userToken, setUserToken] = useState<string | null>(null);
  const [user, setUser] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  const login = async (username: string, password: string) => {
    try {
      const response = await axios.post(`${API_URL}/auth/login`, {
        username,
        password,
      });
      const token = response.data.access_token;
      if (token) {
        setUserToken(token);
        const decodedToken = jwtDecode(token);
        setUser(decodedToken);
        await AsyncStorage.setItem('userToken', token);
      }
    } catch (error) {
      console.error(error);
      throw error;
    }
  };

  const loginWithToken = async (token: string) => {
    if (token) {
      setUserToken(token);
      const decodedToken = jwtDecode(token);
      setUser(decodedToken);
      await AsyncStorage.setItem('userToken', token);
    }
  };

  const logout = async () => {
    setUserToken(null);
    setUser(null);
    await AsyncStorage.removeItem('userToken');
  };

  const isLoggedIn = async () => {
    try {
      setIsLoading(true);
      const token = await AsyncStorage.getItem('userToken');
      setUserToken(token);
      if (token) {
        const decodedToken = jwtDecode(token);
        setUser(decodedToken);
      }
    } catch (e) {
      console.log(`isLoggedIn error ${e}`);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    isLoggedIn();
  }, []);

  return (
    <AuthContext.Provider value={{ login, logout, userToken, isLoading, user, loginWithToken }}>
      {children}
    </AuthContext.Provider>
  );
};