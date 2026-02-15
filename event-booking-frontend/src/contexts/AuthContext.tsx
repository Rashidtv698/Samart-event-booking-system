import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User } from '../types';
import { authAPI, usersAPI } from '../services/api';

interface AuthContextType {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (userData: any) => Promise<void>;
  logout: () => void;
  updateProfile: (data: Partial<User>) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Initialize auth from localStorage
  // Add console logs to see what's happening
useEffect(() => {
  console.log('AuthProvider: Initializing auth...');
  console.log('LocalStorage token:', localStorage.getItem('token'));
  console.log('LocalStorage user:', localStorage.getItem('user'));
  
  const initializeAuth = async () => {
    const storedToken = localStorage.getItem('token');
    const storedUser = localStorage.getItem('user');

    console.log('Stored token:', storedToken);
    console.log('Stored user:', storedUser);

    if (storedToken && storedUser) {
      console.log('Setting auth state from localStorage');
      setToken(storedToken);
      
      try {
        const userData = JSON.parse(storedUser);
        console.log('Parsed user data:', userData);
        setUser(userData);
      } catch (error) {
        console.error('Error parsing user data:', error);
        localStorage.removeItem('user');
      }
    } else {
      console.log('No auth data in localStorage');
    }
    setIsLoading(false);
  };

  initializeAuth();
}, []);

 const login = async (email: string, password: string) => {
  try {
    console.log('AuthContext: Attempting login...');
    const response = await authAPI.login({ email, password });
    const data = response.data;
    
    console.log('Login response data:', data);
    
    const token = data.token || data.Token;
    const user = data.user || data.User || data;
    
    if (!token) {
      throw new Error('No token received from server');
    }
    
    console.log('Setting token and user:', { token, user });
    
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(user));
    
    // IMPORTANT: Update state
    setToken(token);
    setUser(user);
    
    console.log('AuthContext: Login successful, state updated');
    
  } catch (error) {
    console.error('AuthContext: Login error:', error);
    throw new Error('Login failed');
  }
};
  const register = async (userData: any) => {
    try {
      const response = await authAPI.register(userData);
      const data = response.data;
      
      const token = data.token || data.Token;
      const user = data.user || data.User || data;
      
      if (!token) {
        throw new Error('No token received from server');
      }
      
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(user));
      
      setToken(token);
      setUser(user);
    } catch (error) {
      throw new Error('Registration failed');
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setToken(null);
    setUser(null);
    window.location.href = '/login';
  };

  const updateProfile = async (data: Partial<User>) => {
    try {
      const response = await usersAPI.updateProfile(data);
      const updatedUser = response.data;
      
      localStorage.setItem('user', JSON.stringify(updatedUser));
      setUser(updatedUser);
    } catch (error) {
      throw new Error('Profile update failed');
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: !!user,
        isLoading,
        login,
        register,
        logout,
        updateProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};