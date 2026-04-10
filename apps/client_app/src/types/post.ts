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

export interface CreatePostDto extends ICreatePostDto {}

export interface UpdatePostDto extends IUpdatePostDto {}
