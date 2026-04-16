'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '../../hooks/use-auth';
import { createComment, getCommentsByPost } from '../../lib/comments-api';
import { CommentItem } from '../../types/comment';

interface CommentsSectionProps {
  postId: string;
}

export default function CommentsSection({ postId }: CommentsSectionProps) {
  const { token } = useAuth();

  const [comments, setComments] = useState<CommentItem[]>([]);
  const [content, setContent] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    async function fetchComments() {
      if (!token) return;

      try {
        setIsLoading(true);
        setError('');

        const data = await getCommentsByPost(postId, token, null);
        setComments(data);
      } catch (err) {
        console.error(err);
        setError('Failed to load comments.');
      } finally {
        setIsLoading(false);
      }
    }

    fetchComments();
  }, [postId, token]);

  const handleSubmit = async () => {
    if (!token) return;

    const trimmedContent = content.trim();

    if (!trimmedContent) return;

    try {
      setIsSubmitting(true);
      setError('');

      const newComment = await createComment(
        {
          content: trimmedContent,
          postId,
          parentCommentId: null,
        },
        token
      );

      setComments((prev) => [newComment, ...prev]);
      setContent('');
    } catch (err) {
      console.error(err);
      setError('Failed to create comment.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="mt-4 rounded-xl border border-gray-200 bg-gray-50 p-4">
      <h3 className="mb-3 text-lg font-semibold text-gray-900">Comments</h3>

      <div className="mb-4">
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          rows={3}
          placeholder="Write a comment..."
          className="w-full rounded-lg border border-gray-300 p-3 text-sm outline-none focus:border-gray-500"
        />

        <button
          type="button"
          onClick={handleSubmit}
          disabled={isSubmitting}
          className="mt-2 rounded-md bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-800 disabled:opacity-60"
        >
          {isSubmitting ? 'Posting...' : 'Add comment'}
        </button>
      </div>

      {isLoading ? (
        <p className="text-sm text-gray-500">Loading comments...</p>
      ) : null}
      {error ? <p className="text-sm text-red-600">{error}</p> : null}

      {!isLoading && !comments.length ? (
        <p className="text-sm text-gray-500">No comments yet.</p>
      ) : null}

      <div className="space-y-3">
        {comments.map((comment) => (
          <div
            key={comment.id}
            className="rounded-lg border border-gray-200 bg-white p-3"
          >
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
          </div>
        ))}
      </div>
    </div>
  );
}
