'use client';

import { useEffect, useState } from 'react';
import { createPost, deletePost, getFeed, likePost } from '@/lib/posts-api';
import type { PostItem } from '@/types/post';
import PostList from '@/components/posts/PostList';
import CreatePostForm from '@/components/posts/CreatePostForm';
import { useAuth } from '@/context/auth-context';

export default function FeedPage() {
  const { token, isLoading: authLoading, isAuthenticated } = useAuth();

  const [posts, setPosts] = useState<PostItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchFeed = async (accessToken: string) => {
    try {
      setLoading(true);
      setError(null);

      const response = await getFeed({
        page: 1,
        limit: 10,
        token: accessToken,
      });

      setPosts(response.items);
    } catch (err) {
      console.error(err);
      setError('Failed to load feed.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (authLoading) return;

    if (!token) {
      setLoading(false);
      return;
    }

    fetchFeed(token);
  }, [token, authLoading]);

  const handleCreatePost = async (content: string) => {
    if (!token) return;

    try {
      setError(null);

      const newPost = await createPost(
        {
          content,
        },
        token
      );

      setPosts((prev) => [newPost, ...prev]);
    } catch (err) {
      console.error(err);
      setError('Failed to create post.');
      throw err;
    }
  };

  const handleLike = async (postId: string) => {
    if (!token) return;

    try {
      await likePost(postId, token);

      setPosts((prev) =>
        prev.map((post) =>
          post.id === postId
            ? {
                ...post,
                _count: {
                  ...post._count,
                  likes: (post._count?.likes ?? post.likes?.length ?? 0) + 1,
                },
              }
            : post
        )
      );
    } catch (err) {
      console.error(err);
      setError('Failed to like post.');
    }
  };

  const handleDelete = async (postId: string) => {
    if (!token) return;

    try {
      await deletePost(postId, token);
      setPosts((prev) => prev.filter((post) => post.id !== postId));
    } catch (err) {
      console.error(err);
      setError('Failed to delete post.');
    }
  };

  if (authLoading) {
    return (
      <main className="mx-auto max-w-3xl p-6">
        <div className="rounded-xl border border-gray-200 bg-white p-6 text-gray-500">
          Loading session...
        </div>
      </main>
    );
  }

  if (!isAuthenticated || !token) {
    return (
      <main className="mx-auto max-w-3xl p-6">
        <div className="rounded-xl border border-yellow-200 bg-yellow-50 p-4 text-yellow-800">
          Missing access token. Please log in first.
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-3xl p-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Feed</h1>
        <p className="mt-2 text-gray-600">
          Latest posts from you and followed profiles.
        </p>
      </div>

      <CreatePostForm onSubmit={handleCreatePost} />

      {loading && (
        <div className="rounded-xl border border-gray-200 bg-white p-6 text-gray-500">
          Loading feed...
        </div>
      )}

      {error && (
        <div className="mb-4 rounded-xl border border-red-200 bg-red-50 p-4 text-red-700">
          {error}
        </div>
      )}

      {!loading && !error && (
        <PostList posts={posts} onLike={handleLike} onDelete={handleDelete} />
      )}
    </main>
  );
}
