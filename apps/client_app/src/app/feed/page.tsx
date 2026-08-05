'use client';

import { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { useAuth } from '../../context/auth-context';
import { PostItem } from '../../types/post';
import {
  createPost,
  deletePost,
  getFeed,
  getPostById,
  likePost,
  updatePost,
} from '../../lib/posts-api';
import CreatePostForm from '../../components/posts/CreatePostForm';
import PostList from '../../components/posts/PostList';
import { getUserById } from '../../lib/profile-api';
import { searchPosts } from '../../lib/posts-api';
import PostSearch from '../../components/posts/PostSearch';
import PostFilters from '../../components/posts/PostFilters';
import { FeedFilterBy } from '../../../../../libs/shared/dto/src/enums/filter-by';
import { FeedSortBy } from '../../../../../libs/shared/dto/src/enums/sort-by';

function FeedPageContent() {
  const searchParams = useSearchParams();
  const targetPostId = searchParams.get('postId');
  const targetCommentId = searchParams.get('commentId');

  const { token, isLoading: authLoading, isAuthenticated, user } = useAuth();
  const [currentProfileId, setCurrentProfileId] = useState<string | undefined>(
    undefined
  );

  const [posts, setPosts] = useState<PostItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<FeedSortBy>(FeedSortBy.NEWEST);
  const [filterBy, setFilterBy] = useState<FeedFilterBy>(FeedFilterBy.ALL);

  const visiblePosts = [...posts]
    .filter((post) => {
      if (filterBy === FeedFilterBy.MINE) {
        return post.profileId === currentProfileId;
      }

      return true;
    })
    .sort((a, b) => {
      const first = new Date(a.createdAt).getTime();
      const second = new Date(b.createdAt).getTime();

      return sortBy === FeedSortBy.NEWEST ? second - first : first - second;
    });

  const handleEdit = async (postId: string, content: string) => {
    if (!token) return;

    try {
      setError(null);

      const updatedPost = await updatePost(
        postId,
        {
          content,
        },
        token
      );

      setPosts((prev) =>
        prev.map((post) => (post.id === postId ? updatedPost : post))
      );
    } catch (err) {
      console.error(err);
      setError('Failed to update post.');
      throw err;
    }
  };

  const fetchFeed = async (accessToken: string) => {
    try {
      setLoading(true);
      setError(null);

      const response = await getFeed({
        page: 1,
        limit: 10,
        token: accessToken,
      });

      let nextPosts = response.items;

      if (targetPostId) {
        try {
          const targetPost = await getPostById(targetPostId, accessToken);

          const alreadyExists = nextPosts.some(
            (post) => post.id === targetPost.id
          );

          if (!alreadyExists) {
            nextPosts = [targetPost, ...nextPosts];
          }
        } catch (err) {
          console.error(err);
        }
      }

      setPosts(nextPosts);
    } catch (err) {
      console.error(err);
      setError('Failed to load archive entries.');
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
  }, [token, authLoading, targetPostId]);

  useEffect(() => {
    const fetchCurrentProfile = async () => {
      if (!user?.id || !token) return;

      try {
        const userDetails = await getUserById(user.id, token);
        const firstProfileId = userDetails.profiles?.[0]?.id;
        setCurrentProfileId(firstProfileId);
      } catch (err) {
        console.error(err);
      }
    };

    fetchCurrentProfile();
  }, [user, token]);

  useEffect(() => {
    if (!targetPostId || loading) return;

    const element = document.getElementById(`post-${targetPostId}`);

    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [targetPostId, loading, posts]);

  const handleCreatePost = async (content: string, assetIds?: string[]) => {
    if (!token) return;

    try {
      setError(null);

      const newPost = await createPost(
        {
          content,
          assetIds,
        },
        token
      );

      setPosts((prev) => [newPost, ...prev]);
    } catch (err) {
      console.error(err);
      setError('Failed to create archive entry.');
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

  const handleSearch = async (query: string) => {
    if (!token) return;

    try {
      setLoading(true);
      setError(null);
      setSearchQuery(query);

      const response = await searchPosts({
        q: query,
        page: 1,
        limit: 10,
        token,
      });

      setPosts(response.items);
    } catch (err) {
      console.error(err);
      setError('Failed to search posts.');
    } finally {
      setLoading(false);
    }
  };

  const handleClearSearch = () => {
    setSearchQuery(null);
    if (token) fetchFeed(token);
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
          Please log in to access the archive.
        </div>
      </main>
    );
  }
  return (
    <main className="min-h-screen bg-[#faf7f0]">
      <div className="mx-auto max-w-4xl px-4 py-8">
        <div className="mb-6 rounded-3xl border border-stone-200 bg-white p-6 shadow-sm">
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-amber-700">
            Digital Archive
          </p>

          <h1 className="mt-3 text-4xl font-bold tracking-tight text-stone-950">
            Archive Feed
          </h1>

          <p className="mt-3 max-w-2xl text-sm leading-6 text-stone-600">
            Browse recent notes, source references, musical discoveries, and
            discussions contributed to the Charles DeLusse archive.
          </p>

          {searchQuery && (
            <p className="mt-3 text-sm font-medium text-amber-800">
              Showing archive results for: "{searchQuery}"
            </p>
          )}
        </div>

        <div className="space-y-4">
          <PostSearch onSearch={handleSearch} onClear={handleClearSearch} />

          <PostFilters
            sortBy={sortBy}
            filterBy={filterBy}
            onSortChange={setSortBy}
            onFilterChange={setFilterBy}
          />

          <CreatePostForm onSubmit={handleCreatePost} />

          {loading && (
            <div className="rounded-2xl border border-stone-200 bg-white p-6 text-stone-500 shadow-sm">
              Loading archive entries...
            </div>
          )}

          {error && (
            <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              {error}
            </div>
          )}

          {!loading && !error && (
            <PostList
              posts={visiblePosts}
              currentProfileId={currentProfileId}
              onLike={handleLike}
              onDelete={handleDelete}
              onEdit={handleEdit}
              highlightedPostId={targetPostId ?? undefined}
              highlightedCommentId={targetCommentId ?? undefined}
            />
          )}
        </div>
      </div>
    </main>
  );
}

export default function FeedPage() {
  return (
    <Suspense
      fallback={
        <main className="mx-auto max-w-3xl p-6">
          <div className="rounded-xl border border-gray-200 bg-white p-6 text-gray-500">
            Loading archive...
          </div>
        </main>
      }
    >
      <FeedPageContent />
    </Suspense>
  );
}
