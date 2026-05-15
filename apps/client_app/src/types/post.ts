import type { PostAsset } from './asset';

export interface PostAuthorProfile {
  id: string;
  username?: string;
  displayName?: string;
  avatarUrl?: string | null;
}

export interface PostLike {
  id: string;
  postId?: string;
  profileId?: string;
}

export interface PostItem {
  id: string;
  content: string;
  profileId: string;
  isArchived: boolean;
  createdAt: string;
  updatedAt: string;
  assets?: PostAsset[];
  profile?: PostAuthorProfile;
  likes?: PostLike[];
  _count?: {
    likes?: number;
    comments?: number;
    assets?: number;
  };
}

export interface PaginatedPostsResponse {
  items: PostItem[];
  total: number;
  page: number;
  limit: number;
  q?: string;
}

export interface CreatePostDto {
  content: string;
  assetIds?: string[];
  isArchived?: boolean;
}

export interface UpdatePostDto {
  content?: string;
  assetIds?: string[];
  isArchived?: boolean;
}
