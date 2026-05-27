import { PostItem } from '../../types/post';
import PostCard from './PostCard';

interface PostListProps {
  posts: PostItem[];
  currentProfileId?: string;
  onLike?: (postId: string) => void;
  onDelete?: (postId: string) => void;
  onEdit?: (postId: string, content: string) => Promise<void>;
  highlightedPostId?: string;
  highlightedCommentId?: string;
}

export default function PostList({
  posts,
  currentProfileId,
  onLike,
  onDelete,
  onEdit,
  highlightedPostId,
  highlightedCommentId,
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
          onEdit={onEdit}
          isOwnPost={post.profileId === currentProfileId}
          isHighlighted={post.id === highlightedPostId}
          initialShowComments={
            post.id === highlightedPostId && Boolean(highlightedCommentId)
          }
          highlightedCommentId={highlightedCommentId}
          currentProfileId={currentProfileId}
        />
      ))}
    </div>
  );
}
