import type { PostItem } from '@/types/post';
import PostCard from './PostCard';

interface PostListProps {
  posts: PostItem[];
  currentProfileId?: string;
  onLike?: (postId: string) => void;
  onDelete?: (postId: string) => void;
}

export default function PostList({
  posts,
  currentProfileId,
  onLike,
  onDelete,
}: PostListProps) {
  if (!posts.length) {
    return (
      <div className="rounded-xl border border-dashed border-gray-300 bg-white p-8 text-center text-gray-500">
        No posts found.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {posts.map((post) => (
        <PostCard
          key={post.id}
          post={post}
          onLike={onLike}
          onDelete={onDelete}
          isOwnPost={post.profileId === currentProfileId}
        />
      ))}
    </div>
  );
}
