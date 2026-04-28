'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '../../hooks/use-auth';
import {
  createComment,
  deleteComment,
  getRepliesByComment,
  likeComment,
  unlikeComment,
  updateComment,
} from '../../lib/comments-api';
import { ICommentItem as TCommentItem } from '../../types/comment';
import { renderMentions } from '../../utils/render-mentions';
import { CommentItemProps } from '../../interfaces/comment-item-props';

export default function CommentItem({
  comment,
  postId,
  isReply = false,
  currentProfileId,
  postOwnerProfileId,
}: CommentItemProps) {
  const { token } = useAuth();

  const [replies, setReplies] = useState<TCommentItem[]>([]);
  const [showReplyForm, setShowReplyForm] = useState(false);
  const [replyContent, setReplyContent] = useState('');
  const [isLoadingReplies, setIsLoadingReplies] = useState(false);
  const [isSubmittingReply, setIsSubmittingReply] = useState(false);

  const [isEditing, setIsEditing] = useState(false);
  const [editedContent, setEditedContent] = useState(comment.content);
  const [isSavingEdit, setIsSavingEdit] = useState(false);

  const [isDeleted, setIsDeleted] = useState(false);
  const [currentContent, setCurrentContent] = useState(comment.content);

  const [likesCount, setLikesCount] = useState(
    comment._count?.likes ?? comment.likes?.length ?? 0
  );
  const [isLiked, setIsLiked] = useState(false);

  const canEditComment = comment.profileId === currentProfileId;

  const canDeleteComment =
    comment.profileId === currentProfileId ||
    postOwnerProfileId === currentProfileId;

  useEffect(() => {
    async function fetchReplies() {
      if (!token || isReply) return;

      try {
        setIsLoadingReplies(true);
        const data = await getRepliesByComment(postId, comment.id, token);
        setReplies(data);
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoadingReplies(false);
      }
    }

    fetchReplies();
  }, [comment.id, postId, token, isReply]);

  const handleReplySubmit = async () => {
    if (!token) return;

    const trimmedReply = replyContent.trim();
    if (!trimmedReply) return;

    try {
      setIsSubmittingReply(true);

      const newReply = await createComment(
        {
          content: trimmedReply,
          postId,
          parentCommentId: comment.id,
        },
        token
      );

      setReplies((prev) => [newReply, ...prev]);
      setReplyContent('');
      setShowReplyForm(false);
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmittingReply(false);
    }
  };

  const handleEditSubmit = async () => {
    if (!token) return;

    const trimmedContent = editedContent.trim();
    if (!trimmedContent) return;

    try {
      setIsSavingEdit(true);

      const updatedComment = await updateComment(
        comment.id,
        { content: trimmedContent },
        token
      );

      setCurrentContent(updatedComment.content);
      setEditedContent(updatedComment.content);
      setIsEditing(false);
    } catch (err) {
      console.error(err);
    } finally {
      setIsSavingEdit(false);
    }
  };

  const handleDelete = async () => {
    if (!token) return;

    try {
      await deleteComment(comment.id, token);
      setIsDeleted(true);
    } catch (err) {
      console.error(err);
    }
  };

  const handleLikeToggle = async () => {
    if (!token) return;

    try {
      if (isLiked) {
        await unlikeComment(comment.id, token);
        setIsLiked(false);
        setLikesCount((prev) => Math.max(prev - 1, 0));
      } else {
        await likeComment(comment.id, token);
        setIsLiked(true);
        setLikesCount((prev) => prev + 1);
      }
    } catch (err) {
      console.error(err);
    }
  };

  if (isDeleted) {
    return null;
  }

  return (
    <div
      id={`comment-${comment.id}`}
      className={
        isReply
          ? 'ml-6 rounded-2xl border border-gray-100 bg-gray-50 px-3 py-2 text-sm shadow-sm'
          : 'rounded-2xl border border-gray-200 bg-white px-4 py-3 shadow-sm'
      }
    >
      <p
        className={
          isReply
            ? 'text-xs font-semibold text-gray-700'
            : 'text-sm font-semibold text-gray-900'
        }
      >
        {comment.profile?.displayName ||
          comment.profile?.username ||
          'Unknown user'}
      </p>

      <p
        className={
          isReply ? 'text-[11px] text-gray-400' : 'text-xs text-gray-500'
        }
      >
        {new Date(comment.createdAt).toLocaleString()}
      </p>

      {isEditing ? (
        <div className="mt-2">
          <textarea
            value={editedContent}
            onChange={(e) => setEditedContent(e.target.value)}
            rows={2}
            className="w-full rounded-lg border border-gray-300 p-3 text-sm outline-none focus:border-gray-500"
          />

          <div className="mt-2 flex gap-2">
            <button
              type="button"
              onClick={handleEditSubmit}
              disabled={isSavingEdit}
              className="rounded-md bg-gray-900 px-3 py-2 text-sm font-medium text-white hover:bg-gray-800 disabled:opacity-60"
            >
              {isSavingEdit ? 'Saving...' : 'Save'}
            </button>

            <button
              type="button"
              onClick={() => {
                setEditedContent(currentContent);
                setIsEditing(false);
              }}
              className="rounded-md bg-gray-100 px-3 py-2 text-sm font-medium hover:bg-gray-200"
            >
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <p
          className={
            isReply
              ? 'mt-1 whitespace-pre-wrap text-xs leading-relaxed text-gray-700'
              : 'mt-2 whitespace-pre-wrap text-sm leading-relaxed text-gray-800'
          }
        >
          {renderMentions(currentContent)}
        </p>
      )}

      <div className={isReply ? 'mt-2 flex gap-2' : 'mt-3 flex gap-2'}>
        <button
          type="button"
          onClick={handleLikeToggle}
          className={
            isReply
              ? 'rounded-md bg-gray-100 px-2 py-1 text-xs font-medium hover:bg-gray-200'
              : 'rounded-md bg-gray-100 px-3 py-2 text-sm font-medium hover:bg-gray-200'
          }
        >
          {isLiked ? 'Unlike' : 'Like'} ({likesCount})
        </button>

        {!isReply ? (
          <button
            type="button"
            onClick={() => setShowReplyForm((prev) => !prev)}
            className="rounded-md bg-gray-100 px-3 py-2 text-sm font-medium hover:bg-gray-200"
          >
            Reply
          </button>
        ) : null}

        {canEditComment ? (
          <button
            type="button"
            onClick={() => setIsEditing(true)}
            className={
              isReply
                ? 'rounded-md bg-blue-100 px-2 py-1 text-xs font-medium text-blue-700 hover:bg-blue-200'
                : 'rounded-md bg-blue-100 px-3 py-2 text-sm font-medium text-blue-700 hover:bg-blue-200'
            }
          >
            Edit
          </button>
        ) : null}

        {canDeleteComment ? (
          <button
            type="button"
            onClick={handleDelete}
            className={
              isReply
                ? 'rounded-md bg-red-100 px-2 py-1 text-xs font-medium text-red-700 hover:bg-red-200'
                : 'rounded-md bg-red-100 px-3 py-2 text-sm font-medium text-red-700 hover:bg-red-200'
            }
          >
            Delete
          </button>
        ) : null}
      </div>

      {showReplyForm ? (
        <div className="mt-3">
          <textarea
            value={replyContent}
            onChange={(e) => setReplyContent(e.target.value)}
            rows={2}
            placeholder="Write a reply..."
            className="w-full rounded-lg border border-gray-300 p-3 text-sm outline-none focus:border-gray-500"
          />

          <button
            type="button"
            onClick={handleReplySubmit}
            disabled={isSubmittingReply}
            className="mt-2 rounded-md bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-800 disabled:opacity-60"
          >
            {isSubmittingReply ? 'Replying...' : 'Add reply'}
          </button>
        </div>
      ) : null}

      {!isReply ? (
        <div className="mt-4 space-y-2 border-l-2 border-gray-200 pl-3">
          {isLoadingReplies ? (
            <p className="text-sm text-gray-500">Loading replies...</p>
          ) : null}

          {replies.map((reply) => (
            <CommentItem
              key={reply.id}
              comment={reply}
              postId={postId}
              isReply
              currentProfileId={currentProfileId}
              postOwnerProfileId={postOwnerProfileId}
            />
          ))}
        </div>
      ) : null}
    </div>
  );
}
