'use client';

import {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from 'react';
import { login as loginApi, signup as signupApi } from '../lib/auth-api';
import { AuthUser } from '../types/auth';

interface AuthContextType {
  user: AuthUser | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  signup: (
    email: string,
    password: string,
    confirmPassword: string
  ) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const STORAGE_KEY = 'auth_token';

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const storedToken = localStorage.getItem(STORAGE_KEY);

    if (storedToken) {
      setToken(storedToken);
      // możesz tu później dodać fetch /me
    }

    setIsLoading(false);
  }, []);

  async function login(email: string, password: string) {
    const res = await loginApi({ email, password });

    setUser(res.user);
    setToken(res.tokens.accessToken);

    localStorage.setItem(STORAGE_KEY, res.tokens.accessToken);
  }

  async function signup(
    email: string,
    password: string,
    confirmPassword: string
  ) {
    const res = await signupApi({ email, password, confirmPassword });

    setUser(res.user);
    setToken(res.tokens.accessToken);

    localStorage.setItem(STORAGE_KEY, res.tokens.accessToken);
  }

  function logout() {
    setUser(null);
    setToken(null);
    localStorage.removeItem(STORAGE_KEY);
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: !!token,
        isLoading,
        login,
        signup,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);

  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider');
  }

  return ctx;
}
