'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '../../hooks/use-auth';
import { createComment, getRepliesByComment } from '../../lib/comments-api';
import { ICommentItem as TCommentItem } from '../../types/comment';

interface CommentItemProps {
  comment: TCommentItem;
  postId: string;
}

export default function CommentItem({ comment, postId }: CommentItemProps) {
  const { token } = useAuth();

  const [replies, setReplies] = useState<TCommentItem[]>([]);
  const [showReplyForm, setShowReplyForm] = useState(false);
  const [replyContent, setReplyContent] = useState('');
  const [isLoadingReplies, setIsLoadingReplies] = useState(false);
  const [isSubmittingReply, setIsSubmittingReply] = useState(false);

  useEffect(() => {
    async function fetchReplies() {
      if (!token) return;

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
  }, [comment.id, postId, token]);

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

  return (
    <div className="rounded-lg border border-gray-200 bg-white p-3">
      <p className="font-medium text-gray-900">
        {comment.profile?.displayName ||
          comment.profile?.username ||
          'Unknown user'}
      </p>

      <p className="text-xs text-gray-500">
        {new Date(comment.createdAt).toLocaleString()}
      </p>

      <p className="mt-2 whitespace-pre-wrap text-sm text-gray-800">
        {comment.content}
      </p>

      <button
        type="button"
        onClick={() => setShowReplyForm((prev) => !prev)}
        className="mt-3 rounded-md bg-gray-100 px-3 py-2 text-sm font-medium hover:bg-gray-200"
      >
        Reply
      </button>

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

      <div className="mt-4 space-y-3 border-l-2 border-gray-200 pl-4">
        {isLoadingReplies ? (
          <p className="text-sm text-gray-500">Loading replies...</p>
        ) : null}

        {replies.map((reply) => (
          <div
            key={reply.id}
            className="rounded-lg border border-gray-100 bg-gray-50 p-3"
          >
            <p className="font-medium text-gray-900">
              {reply.profile?.displayName ||
                reply.profile?.username ||
                'Unknown user'}
            </p>

            <p className="text-xs text-gray-500">
              {new Date(reply.createdAt).toLocaleString()}
            </p>

            <p className="mt-2 whitespace-pre-wrap text-sm text-gray-800">
              {reply.content}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
