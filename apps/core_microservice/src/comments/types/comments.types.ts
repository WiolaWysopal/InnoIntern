export type TCtx = {
  userId: string;
  profileId: string;
};

export type CreateCommentRecordInput = {
  id: string;
  postId: string;
  profileId: string;
  parentCommentId: string | null;
  content: string;
  createdAt: Date;
  updatedAt: Date;
  createdById: string;
  updatedById: string | null;
};

export type UpdateCommentRecordInput = {
  content?: string;
  updatedAt: Date;
  updatedById: string;
};

export type FindCommentsQuery = {
  postId?: string;
  parentCommentId?: string | null;
};
