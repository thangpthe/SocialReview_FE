'use client';

import {
  createContext, useContext, useState, useEffect, ReactNode
} from 'react';

interface AuthUser {
  userId: number;
  username: string;
  fullName: string;
  role: string;
  avatar?: string;
}

interface AuthResponse {
  userId: number;
  username: string;
  fullName: string;
  role: string;
  avatar?: string;
  token: string;
}

interface AuthContextType {
  user: AuthUser | null;
  token: string | null;
  login: (authResponse: AuthResponse) => void;
  logout: () => void;
  isAuthenticated: boolean;
  isAdmin: boolean;
  isCompany: boolean;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [token, setToken] = useState<string | null>(null);

  useEffect(() => {
    try {
      const savedToken = localStorage.getItem('token');
      const savedUser = localStorage.getItem('user');
      if (savedToken && savedUser) {
        const parsedUser = JSON.parse(savedUser) as AuthUser;
        setToken(savedToken);
        setUser(parsedUser);
      }
    } catch (error) {
      console.warn('Failed to load auth from localStorage:', error);
      localStorage.removeItem('token');
      localStorage.removeItem('user');
    }
  }, []);

  const login = (authResponse: AuthResponse) => {
    const userData: AuthUser = {
      userId: authResponse.userId,
      username: authResponse.username,
      fullName: authResponse.fullName,
      role: authResponse.role,
      avatar: authResponse.avatar,
    };
    setToken(authResponse.token);
    setUser(userData);
    localStorage.setItem('token', authResponse.token);
    localStorage.setItem('user', JSON.stringify(userData));
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  };

  return (
    <AuthContext.Provider value={{
      user, token, login, logout,
      isAuthenticated: !!token,
      isAdmin: user?.role === 'Admin',
      isCompany: user?.role === 'Company',
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
};
