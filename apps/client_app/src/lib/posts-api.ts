import { apiRequest } from './api-client';
import { env } from './env';

import {
  CreatePostDto,
  PaginatedPostsResponse,
  PostItem,
  UpdatePostDto,
} from '../types/post';

const CORE_API = env.CORE_API_URL;

interface FeedParams {
  page?: number;
  limit?: number;
  token: string;
}

interface SearchPostsParams extends FeedParams {
  q: string;
}

export async function getFeed({
  page = 1,
  limit = 10,
  token,
}: FeedParams): Promise<PaginatedPostsResponse> {
  const params = new URLSearchParams({
    page: String(page),
    limit: String(limit),
  });

  return apiRequest<PaginatedPostsResponse>(
    `${CORE_API}/posts/feed?${params.toString()}`,
    {
      token,
    }
  );
}

export async function searchPosts({
  q,
  page = 1,
  limit = 10,
  token,
}: SearchPostsParams): Promise<PaginatedPostsResponse> {
  const params = new URLSearchParams({
    q,
    page: String(page),
    limit: String(limit),
  });

  return apiRequest<PaginatedPostsResponse>(
    `${CORE_API}/posts/search?${params.toString()}`,
    {
      token,
    }
  );
}

export async function getPostById(
  postId: string,
  token: string
): Promise<PostItem> {
  return apiRequest<PostItem>(`${CORE_API}/posts/${postId}`, { token });
}

export async function createPost(
  dto: CreatePostDto,
  token: string
): Promise<PostItem> {
  return apiRequest<PostItem>(`${CORE_API}/posts`, {
    method: 'POST',
    body: dto,
    token,
  });
}

export async function updatePost(
  postId: string,
  dto: UpdatePostDto,
  token: string
): Promise<PostItem> {
  return apiRequest<PostItem>(`${CORE_API}/posts/${postId}`, {
    method: 'PATCH',
    body: dto,
    token,
  });
}

export async function deletePost(postId: string, token: string): Promise<void> {
  await apiRequest(`${CORE_API}/posts/${postId}`, {
    method: 'DELETE',
    token,
  });
}

export async function archivePost(
  postId: string,
  token: string
): Promise<PostItem> {
  return apiRequest<PostItem>(`${CORE_API}/posts/${postId}/archive`, {
    method: 'POST',
    token,
  });
}

export async function unarchivePost(
  postId: string,
  token: string
): Promise<PostItem> {
  return apiRequest<PostItem>(`${CORE_API}/posts/${postId}/unarchive`, {
    method: 'POST',
    token,
  });
}

export async function likePost(postId: string, token: string) {
  return apiRequest(`${CORE_API}/posts/${postId}/like`, {
    method: 'POST',
    token,
  });
}

export async function unlikePost(postId: string, token: string) {
  return apiRequest(`${CORE_API}/posts/${postId}/like`, {
    method: 'DELETE',
    token,
  });
}

export async function getPosts(
  token: string,
  includeArchived = false
): Promise<PostItem[]> {
  const params = new URLSearchParams({
    includeArchived: String(includeArchived),
  });

  return apiRequest<PostItem[]>(`${CORE_API}/posts?${params.toString()}`, {
    token,
  });
}

export async function getPostsByProfile(
  profileId: string,
  token: string
): Promise<PostItem[]> {
  return apiRequest<PostItem[]>(`${CORE_API}/posts/profile/${profileId}`, {
    token,
  });
}
