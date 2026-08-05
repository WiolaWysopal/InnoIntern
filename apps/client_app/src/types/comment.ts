export interface CommentAuthor {
  id: string;
  username?: string;
  displayName?: string;
  avatarUrl?: string | null;
}

export interface CommentLike {
  id: string;
  commentId?: string;
  profileId?: string;
}

export interface CommentCount {
  likes?: number;
  replies?: number;
}

export interface ICommentItem {
  id: string;
  content: string;
  postId: string;
  profileId: string;
  parentCommentId?: string | null;
  createdAt: string;
  updatedAt: string;
  profile?: CommentAuthor;
  likes?: CommentLike[];
  _count?: CommentCount;
}

export interface CommentsSectionProps {
  postId: string;
  highlightedCommentId?: string;
  currentProfileId?: string;
  postOwnerProfileId?: string;
}
