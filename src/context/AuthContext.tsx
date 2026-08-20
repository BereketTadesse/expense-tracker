"use client";

import React, { createContext, useContext, useEffect, useState, ReactNode } from "react";
import {
  authService,
  UserProfile,
  LoginDto,
  RegisterDto,
  ForgotPasswordDto,
  ResetPasswordDto,
} from "@/lib/auth-service";
import { getStoredToken, removeStoredToken } from "@/lib/api";

interface AuthContextType {
  user: UserProfile | null;
  token: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (credentials: LoginDto) => Promise<UserProfile | undefined>;
  register: (data: RegisterDto) => Promise<any>;
  forgotPassword: (data: ForgotPasswordDto) => Promise<any>;
  resetPassword: (data: ResetPasswordDto) => Promise<any>;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<UserProfile | null>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const fetchProfile = async (): Promise<UserProfile | null> => {
    try {
      const profile = await authService.getProfile();
      setUser(profile);
      return profile;
    } catch (err) {
      console.warn("Failed to retrieve profile, session may be expired:", err);
      await authService.logout();
      setUser(null);
      setToken(null);
      return null;
    }
  };

  useEffect(() => {
    const initAuth = async () => {
      const stored = getStoredToken();
      if (stored) {
        setToken(stored);
        await fetchProfile();
      }
      setIsLoading(false);
    };

    initAuth();
  }, []);

  const login = async (credentials: LoginDto) => {
    setIsLoading(true);
    try {
      const result = await authService.login(credentials);
      setToken(result.token);

      // If backend returned user object directly, use it; otherwise fetch /api/auth/profile
      let currentUser = result.user;
      if (!currentUser) {
        currentUser = await authService.getProfile();
      }
      setUser(currentUser || null);
      return currentUser;
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (data: RegisterDto) => {
    return await authService.register(data);
  };

  const forgotPassword = async (data: ForgotPasswordDto) => {
    return await authService.forgotPassword(data);
  };

  const resetPassword = async (data: ResetPasswordDto) => {
    return await authService.resetPassword(data);
  };

  const logout = async () => {
    await authService.logout();
    setToken(null);
    setUser(null);
  };

  const refreshProfile = async () => {
    return await fetchProfile();
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isLoading,
        isAuthenticated: !!token && !!user,
        login,
        register,
        forgotPassword,
        resetPassword,
        logout,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
