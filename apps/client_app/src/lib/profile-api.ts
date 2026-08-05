import { UpdateProfileDto } from '../interfaces/update-profile';
import { apiRequest } from './api-client';
import { env } from './env';

const CORE_API = env.CORE_API_URL;

export interface UserDetailsResponse {
  id: string;
  role?: string;
  disabled?: boolean;
  accounts?: Array<{
    id: string;
    email: string;
    provider?: string;
    providerId?: string | null;
  }>;
  profiles?: Array<{
    id: string;
    username: string;
    displayName: string;
    birthday: string;
    bio?: string | null;
    avatarUrl?: string | null;
    isPublic?: boolean;
    deleted?: boolean;
  }>;
}

export async function getUserById(
  userId: string,
  token: string
): Promise<UserDetailsResponse> {
  return apiRequest<UserDetailsResponse>(`${CORE_API}/users/${userId}`, {
    token,
  });
}

export async function updateUserProfile(
  userId: string,
  dto: UpdateProfileDto,
  token: string
): Promise<UserDetailsResponse> {
  return apiRequest<UserDetailsResponse>(`${CORE_API}/users/${userId}`, {
    method: 'PATCH',
    body: dto,
    token,
  });
}

export async function getUsers(token: string): Promise<UserDetailsResponse[]> {
  return apiRequest<UserDetailsResponse[]>(`${CORE_API}/users`, {
    token,
  });
}

export async function deleteUserAccount(
  userId: string,
  token: string
): Promise<void> {
  await apiRequest(`${CORE_API}/users/${userId}`, {
    method: 'DELETE',
    token,
  });
}
