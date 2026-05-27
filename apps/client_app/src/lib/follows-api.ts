import { apiRequest } from './api-client';

const CORE_API = process.env.NEXT_PUBLIC_CORE_API_URL;

export interface FollowItem {
  id: string;
  followerProfileId: string;
  followedProfileId: string;
  accepted?: boolean | null;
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

export async function followProfile(
  profileId: string,
  token: string
): Promise<FollowItem> {
  return apiRequest<FollowItem>(`${CORE_API}/follows/${profileId}`, {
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

export interface PendingFollowRequestItem {
  id: string;
  followerProfileId: string;
  followedProfileId: string;
  accepted?: boolean | null;
  createdAt?: string;
  updatedAt?: string;
  followerProfile?: {
    id: string;
    username: string;
    displayName: string;
  };
}

export async function getPendingFollowRequests(token: string) {
  return apiRequest<PendingFollowRequestItem[]>(
    `${CORE_API}/follows/requests/pending`,
    {
      token,
    }
  );
}

export async function acceptFollowRequest(followId: string, token: string) {
  return apiRequest(`${CORE_API}/follows/requests/${followId}/accept`, {
    method: 'POST',
    token,
  });
}

export async function rejectFollowRequest(followId: string, token: string) {
  return apiRequest(`${CORE_API}/follows/requests/${followId}/reject`, {
    method: 'POST',
    token,
  });
}
