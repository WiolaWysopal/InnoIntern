import type { PostAsset } from './asset';
import type { ICreatePostDto, IUpdatePostDto } from '@org/shared-dto';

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

export interface PostCount {
  likes?: number;
  comments?: number;
  assets?: number;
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
  _count?: PostCount;
}

export interface PaginatedPostsResponse {
  items: PostItem[];
  total: number;
  page: number;
  limit: number;
  q?: string;
}

export type CreatePostDto = ICreatePostDto;

export type UpdatePostDto = IUpdatePostDto;
