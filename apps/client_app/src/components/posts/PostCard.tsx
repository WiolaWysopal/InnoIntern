'use client';

import type { PostItem } from '@/types/post';

interface PostCardProps {
  post: PostItem;
  onLike?: (postId: string) => void;
  onDelete?: (postId: string) => void;
  isOwnPost?: boolean;
}

export default function PostCard({
  post,
  onLike,
  onDelete,
  isOwnPost = false,
}: PostCardProps) {
  const likeCount = post._count?.likes ?? post.likes?.length ?? 0;
  const commentCount = post._count?.comments ?? 0;

  return (
    <article className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
      <div className="mb-3 flex items-center justify-between">
        <div>
          <p className="font-semibold text-gray-900">
            {post.profile?.displayName ||
              post.profile?.username ||
              'Unknown user'}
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

      <p className="mb-4 whitespace-pre-wrap text-gray-800">{post.content}</p>

      {post.assets && post.assets.length > 0 && (
        <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {post.assets.map((asset) => {
            const isImage = asset.fileType?.startsWith('image/');
            const isVideo = asset.fileType?.startsWith('video/');

            if (isImage && asset.filePath) {
              return (
                <img
                  key={asset.id}
                  src={asset.filePath}
                  alt={asset.fileName || 'Post image'}
                  className="max-h-80 w-full rounded-lg object-cover"
                />
              );
            }

            if (isVideo && asset.filePath) {
              return (
                <video
                  key={asset.id}
                  controls
                  className="max-h-80 w-full rounded-lg"
                >
                  <source src={asset.filePath} type={asset.fileType} />
                  Your browser does not support the video tag.
                </video>
              );
            }

            return (
              <div
                key={asset.id}
                className="rounded-lg border border-gray-200 p-3 text-sm text-gray-600"
              >
                {asset.fileName || 'Attachment'}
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
          className="rounded-md bg-gray-100 px-3 py-2 text-sm font-medium hover:bg-gray-200"
        >
          Comment ({commentCount})
        </button>

        <button
          type="button"
          className="rounded-md bg-gray-100 px-3 py-2 text-sm font-medium hover:bg-gray-200"
        >
          Share
        </button>

        {isOwnPost && (
          <button
            type="button"
            onClick={() => onDelete?.(post.id)}
            className="ml-auto rounded-md bg-red-100 px-3 py-2 text-sm font-medium text-red-700 hover:bg-red-200"
          >
            Delete
          </button>
        )}
      </div>
    </article>
  );
}
