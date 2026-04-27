'use client';

import { useEffect, useState } from 'react';
import { PostItem } from '../../types/post';
import { ResolvedPostAsset } from '../../types/resolved-post-asset';
import CommentsSection from '../comments/CommentsSection';
import { renderMentions } from '../../utils/render-mentions';

interface PostCardProps {
  post: PostItem;
  onLike?: (postId: string) => void;
  onDelete?: (postId: string) => void;
  onEdit?: (postId: string, content: string) => Promise<void>;
  isOwnPost?: boolean;
  isHighlighted?: boolean;
  initialShowComments?: boolean;
  highlightedCommentId?: string;
  currentProfileId?: string;
}

export default function PostCard({
  post,
  onLike,
  onDelete,
  onEdit,
  isOwnPost = false,
  isHighlighted = false,
  initialShowComments = false,
  highlightedCommentId,
  currentProfileId,
}: PostCardProps) {
  const likeCount = post._count?.likes ?? post.likes?.length ?? 0;
  const commentCount = post._count?.comments ?? 0;

  const [isEditing, setIsEditing] = useState(false);
  const [editedContent, setEditedContent] = useState(post.content);
  const [isSaving, setIsSaving] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const [showComments, setShowComments] = useState(initialShowComments);
  const [shareStatus, setShareStatus] = useState('');

  useEffect(() => {
    if (initialShowComments) {
      setShowComments(true);
    }
  }, [initialShowComments]);

  const handleSave = async () => {
    const trimmedContent = editedContent.trim();

    if (!trimmedContent) {
      setLocalError('Post content is required.');
      return;
    }

    if (!onEdit) return;

    try {
      setIsSaving(true);
      setLocalError(null);
      await onEdit(post.id, trimmedContent);
      setIsEditing(false);
    } catch (err) {
      console.error(err);
      setLocalError('Failed to update post.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = () => {
    setEditedContent(post.content);
    setLocalError(null);
    setIsEditing(false);
  };

  const handleShare = async () => {
    try {
      const postUrl = `${window.location.origin}/feed?postId=${post.id}`;

      await navigator.clipboard.writeText(postUrl);

      setShareStatus('Copied!');
      setTimeout(() => setShareStatus(''), 2000);
    } catch (err) {
      console.error(err);
      setShareStatus('Failed to copy');
      setTimeout(() => setShareStatus(''), 2000);
    }
  };

  return (
    <article
      id={`post-${post.id}`}
      className={`rounded-xl border bg-white p-4 shadow-sm ${
        isHighlighted
          ? 'border-blue-400 ring-2 ring-blue-100'
          : 'border-gray-200'
      }`}
    >
      <div className="mb-3 flex items-center justify-between">
        <div>
          <p className="font-semibold text-gray-900">
            {post.profile?.displayName ??
              post.profile?.username ??
              post.profileId?.slice(0, 6) ??
              'User'}
          </p>
          <p className="text-sm text-gray-500">
            {new Date(post.createdAt).toLocaleString()}
          </p>
        </div>

        {post.isArchived && (
          <span className="rounded-full bg-yellow-100 px-3 py-1 text-xs font-medium text-yellow-800">
            Archived
          </span>
        )}
      </div>

      {isEditing ? (
        <div className="mb-4">
          <textarea
            value={editedContent}
            onChange={(e) => setEditedContent(e.target.value)}
            rows={4}
            className="w-full rounded-lg border border-gray-300 p-3 text-sm outline-none focus:border-gray-500"
          />

          {localError && (
            <div className="mt-3 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              {localError}
            </div>
          )}

          <div className="mt-3 flex gap-2">
            <button
              type="button"
              onClick={handleSave}
              disabled={isSaving}
              className="rounded-md bg-gray-900 px-3 py-2 text-sm font-medium text-white hover:bg-gray-800 disabled:opacity-60"
            >
              {isSaving ? 'Saving...' : 'Save'}
            </button>

            <button
              type="button"
              onClick={handleCancel}
              disabled={isSaving}
              className="rounded-md bg-gray-100 px-3 py-2 text-sm font-medium hover:bg-gray-200"
            >
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <p className="mb-4 whitespace-pre-wrap text-gray-800">
          {renderMentions(post.content)}
        </p>
      )}

      {post.assets && post.assets.length > 0 && (
        <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {post.assets.map((asset) => {
            const typedAsset = asset as ResolvedPostAsset;
            const resolvedAsset = typedAsset.asset ?? typedAsset;

            const filePath = resolvedAsset.filePath;
            const fileType = resolvedAsset.fileType;
            const fileName = resolvedAsset.fileName;

            const isImage = fileType?.startsWith('image/');
            const isVideo = fileType?.startsWith('video/');

            if (isImage && filePath) {
              return (
                <img
                  key={asset.id}
                  src={filePath}
                  alt={fileName || 'Post image'}
                  className="max-h-80 w-full rounded-lg object-cover"
                />
              );
            }

            if (isVideo && filePath) {
              return (
                <video
                  key={asset.id}
                  controls
                  className="max-h-80 w-full rounded-lg"
                >
                  <source src={filePath} type={fileType} />
                  Your browser does not support the video tag.
                </video>
              );
            }

            return (
              <div
                key={asset.id}
                className="rounded-lg border border-gray-200 p-3 text-sm text-gray-600"
              >
                {fileName || 'Attachment'}
              </div>
            );
          })}
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2 border-t border-gray-100 pt-3">
        <button
          type="button"
          onClick={() => onLike?.(post.id)}
          className="rounded-md bg-gray-100 px-3 py-2 text-sm font-medium hover:bg-gray-200"
        >
          Like ({likeCount})
        </button>

        <button
          type="button"
          onClick={() => setShowComments((prev) => !prev)}
          className="rounded-md bg-gray-100 px-3 py-2 text-sm font-medium hover:bg-gray-200"
        >
          Comment ({commentCount})
        </button>

        <button
          type="button"
          onClick={() => void handleShare()}
          className="rounded-md bg-gray-100 px-3 py-2 text-sm font-medium hover:bg-gray-200"
        >
          {shareStatus || 'Share'}
        </button>

        {isOwnPost && !isEditing && (
          <>
            <button
              type="button"
              onClick={() => setIsEditing(true)}
              className="rounded-md bg-blue-100 px-3 py-2 text-sm font-medium text-blue-700 hover:bg-blue-200"
            >
              Edit
            </button>

            <button
              type="button"
              onClick={() => onDelete?.(post.id)}
              className="rounded-md bg-red-100 px-3 py-2 text-sm font-medium text-red-700 hover:bg-red-200"
            >
              Delete
            </button>
          </>
        )}
      </div>

      {showComments ? (
        <CommentsSection
          postId={post.id}
          currentProfileId={currentProfileId}
          postOwnerProfileId={post.profileId}
          highlightedCommentId={
            initialShowComments ? highlightedCommentId : undefined
          }
        />
      ) : null}
    </article>
  );
}
