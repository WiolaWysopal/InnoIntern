import { apiRequest } from './api-client';

const CORE_API = process.env.NEXT_PUBLIC_CORE_API_URL;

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
