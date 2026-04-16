import { apiRequest } from './api-client';
import { CommentItem } from '../types/comment';

const CORE_API = process.env.NEXT_PUBLIC_CORE_API_URL;

export interface CreateCommentDto {
  content: string;
  postId: string;
  parentCommentId?: string | null;
}

export interface UpdateCommentDto {
  content?: string;
}

export async function getCommentsByPost(
  postId: string,
  token: string,
  parentCommentId: string | null = null
): Promise<CommentItem[]> {
  const params = new URLSearchParams({
    postId,
    parentCommentId: parentCommentId === null ? 'null' : parentCommentId,
  });

  return apiRequest<CommentItem[]>(
    `${CORE_API}/comments?${params.toString()}`,
    {
      token,
    }
  );
}

export async function createComment(
  dto: CreateCommentDto,
  token: string
): Promise<CommentItem> {
  return apiRequest<CommentItem>(`${CORE_API}/comments`, {
    method: 'POST',
    body: dto,
    token,
  });
}

export async function updateComment(
  commentId: string,
  dto: UpdateCommentDto,
  token: string
): Promise<CommentItem> {
  return apiRequest<CommentItem>(`${CORE_API}/comments/${commentId}`, {
    method: 'PATCH',
    body: dto,
    token,
  });
}

export async function deleteComment(
  commentId: string,
  token: string
): Promise<void> {
  await apiRequest(`${CORE_API}/comments/${commentId}`, {
    method: 'DELETE',
    token,
  });
}

export async function likeComment(commentId: string, token: string) {
  return apiRequest(`${CORE_API}/comments/${commentId}/like`, {
    method: 'POST',
    token,
  });
}

export async function unlikeComment(commentId: string, token: string) {
  return apiRequest(`${CORE_API}/comments/${commentId}/like`, {
    method: 'DELETE',
    token,
  });
}
