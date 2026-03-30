import { apiRequest } from './api-client';
import { LoginDto, SignupDto, AuthResponse } from '../types/auth';

const AUTH_API = process.env.NEXT_PUBLIC_AUTH_API_URL;

export async function login(data: LoginDto): Promise<AuthResponse> {
  return apiRequest<AuthResponse>(`${AUTH_API}/auth/login`, {
    method: 'POST',
    body: data,
  });
}

export async function signup(data: SignupDto): Promise<AuthResponse> {
  return apiRequest<AuthResponse>(`${AUTH_API}/auth/register`, {
    method: 'POST',
    body: data,
  });
}

export function getGoogleOAuthUrl(): string {
  return `${AUTH_API}/auth/google`;
}

export async function getMe(token: string) {
  return apiRequest(`${AUTH_API}/auth/me`, {
    token,
  });
}
