'use client';

import {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from 'react';
import { login as loginApi, signup as signupApi, getMe } from '../lib/auth-api';
import { AuthUser } from '../types/auth';

interface AuthContextType {
  user: AuthUser | null;
  token: string | null;
  refreshTokenId: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  signup: (
    email: string,
    password: string,
    confirmPassword: string,
    username: string,
    birthday: string,
    displayName?: string
  ) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const ACCESS_TOKEN_KEY = 'auth_token';
const REFRESH_TOKEN_KEY = 'refresh_token_id';

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [refreshTokenId, setRefreshTokenId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function restoreSession() {
      const storedToken = localStorage.getItem(ACCESS_TOKEN_KEY);
      const storedRefreshTokenId = localStorage.getItem(REFRESH_TOKEN_KEY);

      if (!storedToken) {
        setIsLoading(false);
        return;
      }

      try {
        const me = await getMe(storedToken);
        setToken(storedToken);
        setRefreshTokenId(storedRefreshTokenId);
        setUser(me);
      } catch {
        localStorage.removeItem(ACCESS_TOKEN_KEY);
        localStorage.removeItem(REFRESH_TOKEN_KEY);
        setUser(null);
        setToken(null);
        setRefreshTokenId(null);
      } finally {
        setIsLoading(false);
      }
    }

    restoreSession();
  }, []);

  async function login(email: string, password: string) {
    const res = await loginApi({ email, password });
    const me = await getMe(res.accessToken);

    setUser(me);
    setToken(res.accessToken);
    setRefreshTokenId(res.refreshTokenId);

    localStorage.setItem(ACCESS_TOKEN_KEY, res.accessToken);
    localStorage.setItem(REFRESH_TOKEN_KEY, res.refreshTokenId);
  }

  async function signup(
    email: string,
    password: string,
    confirmPassword: string,
    username: string,
    birthday: string,
    displayName?: string
  ) {
    const res = await signupApi({
      email,
      password,
      confirmPassword,
      username,
      birthday,
      displayName,
    });

    const me = await getMe(res.accessToken);

    setUser(me);
    setToken(res.accessToken);
    setRefreshTokenId(res.refreshTokenId);

    localStorage.setItem(ACCESS_TOKEN_KEY, res.accessToken);
    localStorage.setItem(REFRESH_TOKEN_KEY, res.refreshTokenId);
  }

  function logout() {
    setUser(null);
    setToken(null);
    setRefreshTokenId(null);
    localStorage.removeItem(ACCESS_TOKEN_KEY);
    localStorage.removeItem(REFRESH_TOKEN_KEY);
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        refreshTokenId,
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
