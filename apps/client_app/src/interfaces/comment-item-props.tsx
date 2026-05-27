import { ICommentItem as TCommentItem } from '../types/comment';

export interface CommentItemProps {
  comment: TCommentItem;
  postId: string;
  isReply?: boolean;
  currentProfileId?: string;
  postOwnerProfileId?: string;
}
