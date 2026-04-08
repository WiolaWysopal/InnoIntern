import { apiRequest } from './api-client';

const CORE_API = process.env.NEXT_PUBLIC_CORE_API_URL;

export interface FollowItem {
  id: string;
  followerProfileId: string;
  followedProfileId: string;
  accepted?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export async function getFollowers(profileId: string, token: string) {
  return apiRequest<FollowItem[]>(
    `${CORE_API}/follows/followers/${profileId}`,
    {
      token,
    }
  );
}

export async function getFollowing(profileId: string, token: string) {
  return apiRequest<FollowItem[]>(
    `${CORE_API}/follows/following/${profileId}`,
    {
      token,
    }
  );
}

export async function followProfile(profileId: string, token: string) {
  return apiRequest(`${CORE_API}/follows/${profileId}`, {
    method: 'POST',
    token,
  });
}

export async function unfollowProfile(profileId: string, token: string) {
  return apiRequest(`${CORE_API}/follows/${profileId}`, {
    method: 'DELETE',
    token,
  });
}
