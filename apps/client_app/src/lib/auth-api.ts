import { apiRequest } from './api-client';
import { LoginDto, SignupDto, AuthResponse, AuthUser } from '../types/auth';

const AUTH_API = process.env.NEXT_PUBLIC_AUTH_API_URL;

export async function login(data: LoginDto): Promise<AuthResponse> {
  return apiRequest<AuthResponse>(`${AUTH_API}/internal/auth/login`, {
    method: 'POST',
    body: data,
  });
}

export async function signup(data: SignupDto): Promise<AuthResponse> {
  // const { confirmPassword, ...payload } = data;
  const { confirmPassword: _confirmPassword, ...payload } = data;

  return apiRequest<AuthResponse>(`${AUTH_API}/internal/auth/register`, {
    method: 'POST',
    body: payload,
  });
}

export function getGoogleOAuthUrl(): string {
  return `${AUTH_API}/internal/auth/google`;
}

export async function getMe(token: string): Promise<AuthUser> {
  return apiRequest<AuthUser>(`${AUTH_API}/internal/auth/me`, {
    token,
  });
}
