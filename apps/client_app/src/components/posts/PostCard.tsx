'use client';

import { useEffect, useState } from 'react';
import { PostItem } from '../../types/post';
import { ResolvedPostAsset } from '../../types/resolved-post-asset';
import CommentsSection from '../comments/CommentsSection';
import { renderMentions } from '../../utils/render-mentions';
import { resolveAssetUrl } from '../../utils/resolve-asset-url';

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
      setLocalError('Archive entry content is required.');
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
      setLocalError('Failed to update archive entry.');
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
      className={`rounded-2xl border bg-white p-5 shadow-sm transition hover:shadow-md ${
        isHighlighted
          ? 'border-blue-400 ring-4 ring-blue-100'
          : 'border-gray-200'
      }`}
    >
      <div className="mb-4 flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-bold text-gray-900">
            {post.profile?.displayName ??
              post.profile?.username ??
              post.profileId?.slice(0, 6) ??
              'User'}
          </p>
          <p className="mt-0.5 text-xs text-gray-500">
            {new Date(post.createdAt).toLocaleString()}
          </p>
        </div>

        {post.isArchived && (
          <span className="rounded-full bg-yellow-100 px-3 py-1 text-xs font-semibold text-yellow-800">
            In archive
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
        <p className="mb-4 whitespace-pre-wrap text-sm leading-relaxed text-gray-800">
          {renderMentions(post.content)}
        </p>
      )}

      {post.assets && post.assets.length > 0 && (
        <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {post.assets.map((asset) => {
            const typedAsset = asset as ResolvedPostAsset;
            const resolvedAsset = typedAsset.asset ?? typedAsset;

            const filePath = resolveAssetUrl(resolvedAsset.filePath);
            const fileType = resolvedAsset.fileType;
            const fileName = resolvedAsset.fileName;

            const isImage = fileType?.startsWith('image/');
            const isVideo = fileType?.startsWith('video/');

            if (isImage && filePath) {
              return (
                <div
                  key={asset.id}
                  className="overflow-hidden rounded-xl border border-gray-200 bg-gray-50"
                >
                  <img
                    src={filePath}
                    alt={fileName || 'Post image'}
                    className="max-h-80 w-full object-cover"
                  />

                  <div className="flex items-center justify-between gap-3 p-3">
                    <p className="truncate text-sm text-gray-600">
                      {fileName || 'Image'}
                    </p>

                    <a
                      href={filePath}
                      download={fileName}
                      target="_blank"
                      rel="noreferrer"
                      className="rounded-full bg-gray-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-gray-800"
                    >
                      Download
                    </a>
                  </div>
                </div>
              );
            }

            if (isVideo && filePath) {
              return (
                <div
                  key={asset.id}
                  className="overflow-hidden rounded-xl border border-gray-200 bg-gray-50"
                >
                  <video controls className="max-h-80 w-full">
                    <source src={filePath} type={fileType} />
                    Your browser does not support the video tag.
                  </video>

                  <div className="flex items-center justify-between gap-3 p-3">
                    <p className="truncate text-sm text-gray-600">
                      {fileName || 'Video'}
                    </p>

                    <a
                      href={filePath}
                      download={fileName}
                      target="_blank"
                      rel="noreferrer"
                      className="rounded-full bg-gray-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-gray-800"
                    >
                      Download
                    </a>
                  </div>
                </div>
              );
            }

            return (
              <div
                key={asset.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-gray-200 bg-gray-50 p-3 text-sm"
              >
                <span className="truncate text-gray-700">
                  {fileName || 'Attachment'}
                </span>

                {filePath ? (
                  <a
                    href={filePath}
                    download={fileName}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-full bg-gray-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-gray-800"
                  >
                    Download
                  </a>
                ) : null}
              </div>
            );
          })}
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2 border-t border-gray-100 pt-4">
        <button
          type="button"
          onClick={() => onLike?.(post.id)}
          className="rounded-full bg-gray-100 px-4 py-2 text-sm font-semibold text-gray-700 transition hover:bg-gray-200"
        >
          Appreciate ({likeCount})
        </button>

        <button
          type="button"
          onClick={() => setShowComments((prev) => !prev)}
          className="rounded-full bg-gray-100 px-4 py-2 text-sm font-semibold text-gray-700 transition hover:bg-gray-200"
        >
          Discuss ({commentCount})
        </button>

        <button
          type="button"
          onClick={() => void handleShare()}
          className="rounded-full bg-gray-100 px-4 py-2 text-sm font-semibold text-gray-700 transition hover:bg-gray-200"
        >
          {shareStatus || 'Copy link'}
        </button>

        {isOwnPost && !isEditing && (
          <>
            <button
              type="button"
              onClick={() => setIsEditing(true)}
              className="rounded-full bg-blue-50 px-4 py-2 text-sm font-semibold text-blue-700 transition hover:bg-blue-100"
            >
              Edit
            </button>

            <button
              type="button"
              onClick={() => onDelete?.(post.id)}
              className="rounded-full bg-red-50 px-4 py-2 text-sm font-semibold text-red-700 transition hover:bg-red-100"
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
