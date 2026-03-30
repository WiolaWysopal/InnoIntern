import { apiRequest } from './api-client';
import { UserProfile, UpdateProfileDto } from '../types/user';

const CORE_API = process.env.NEXT_PUBLIC_CORE_API_URL;

export async function getMyProfile(token: string): Promise<UserProfile> {
  return apiRequest<UserProfile>(`${CORE_API}/profiles/me`, {
    token,
  });
}

export async function updateMyProfile(
  token: string,
  data: UpdateProfileDto
): Promise<UserProfile> {
  return apiRequest<UserProfile>(`${CORE_API}/profiles/me`, {
    method: 'PATCH',
    token,
    body: data,
  });
}
