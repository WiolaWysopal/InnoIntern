'use client';

import { useEffect, useState } from 'react';
import ProtectedRoute from '../../components/layout/protected-route';
import { useAuth } from '../../hooks/use-auth';
import { getUserById, UserDetailsResponse } from '../../lib/profile-api';
import { ProfileItem } from '../../types/profile';
import ProfileHeader from '../../components/profile/ProfileHeader';
import {
  deletePost,
  getPosts,
  likePost,
  updatePost,
} from '../../lib/posts-api';
import PostList from '../../components/posts/PostList';
import { PostItem } from '../../types/post';
import { getFollowers, getFollowing } from '../../lib/follows-api';
import Link from 'next/link';
import { APP_ROUTES } from '../../constants/routes';

export default function ProfilePage() {
  const { user, token } = useAuth();

  const [profileData, setProfileData] = useState<UserDetailsResponse | null>(
    null
  );
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [posts, setPosts] = useState<PostItem[]>([]);
  const [followersCount, setFollowersCount] = useState(0);
  const [followingCount, setFollowingCount] = useState(0);

  useEffect(() => {
    async function fetchProfile() {
      if (!user?.id || !token) {
        setIsLoading(false);
        return;
      }

      try {
        setError('');

        const data = await getUserById(user.id, token);
        setProfileData(data);

        const allPosts = await getPosts(token, false);
        const currentProfileId = data.profiles?.[0]?.id;

        if (currentProfileId) {
          const [followers, following] = await Promise.all([
            getFollowers(currentProfileId, token),
            getFollowing(currentProfileId, token),
          ]);

          setFollowersCount(followers.length);
          setFollowingCount(following.length);
        }

        const rawProfile = data.profiles?.[0];

        const myPosts = currentProfileId
          ? allPosts
              .filter((post) => post.profileId === currentProfileId)
              .map((post) => ({
                ...post,
                profile: post.profile ?? {
                  id: rawProfile?.id ?? post.profileId,
                  username: rawProfile?.username,
                  displayName: rawProfile?.displayName,
                  avatarUrl: rawProfile?.avatarUrl ?? null,
                },
              }))
          : [];

        setPosts(myPosts);
      } catch {
        setError('Failed to load contributor profile.');
      } finally {
        setIsLoading(false);
      }
    }

    fetchProfile();
  }, [user?.id, token]);

  const rawProfile = profileData?.profiles?.[0];

  const profile: ProfileItem | null = rawProfile
    ? {
        id: rawProfile.id,
        username: rawProfile.username,
        displayName: rawProfile.displayName,
        birthday: rawProfile.birthday,
        bio: rawProfile.bio,
        avatarUrl: rawProfile.avatarUrl,
        isPublic: rawProfile.isPublic,
        deleted: rawProfile.deleted,
      }
    : null;

  const handleEdit = async (postId: string, content: string) => {
    if (!token) return;

    try {
      setError('');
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
      setError('Failed to update archive entry.');
      throw err;
    }
  };

  const handleDelete = async (postId: string) => {
    if (!token) return;

    try {
      await deletePost(postId, token);
      setPosts((prev) => prev.filter((post) => post.id !== postId));
    } catch (err) {
      console.error(err);
      setError('Failed to delete archive entry.');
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
      setError('Failed to appreciate archive entry.');
    }
  };

  return (
    <ProtectedRoute>
      <main className="page-center">
        <div className="form-card">
          <h1 className="page-title">Contributor profile</h1>

          {isLoading ? <p>Loading profile...</p> : null}
          {error ? <p className="error-text">{error}</p> : null}

          {!isLoading && !error && profileData ? (
            profile ? (
              <ProfileHeader
                profile={profile}
                stats={{
                  postsCount: posts.length,
                  followersCount,
                  followingCount,
                }}
              />
            ) : (
              <p>No profile found.</p>
            )
          ) : null}

          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            <Link
              href={APP_ROUTES.profileEdit}
              className="rounded-full bg-gray-900 px-4 py-2 text-center text-sm font-semibold text-white hover:bg-gray-800"
            >
              Edit contributor profile
            </Link>

            <Link
              href={APP_ROUTES.profileFollowers}
              className="rounded-full bg-gray-100 px-4 py-2 text-center text-sm font-semibold text-gray-700 hover:bg-gray-200"
            >
              Followers
            </Link>

            <Link
              href={APP_ROUTES.profileFollowing}
              className="rounded-full bg-gray-100 px-4 py-2 text-center text-sm font-semibold text-gray-700 hover:bg-gray-200"
            >
              Following
            </Link>

            <Link
              href={APP_ROUTES.profileRequests}
              className="rounded-full bg-blue-50 px-4 py-2 text-center text-sm font-semibold text-blue-700 hover:bg-blue-100"
            >
              Contribution requests
            </Link>
          </div>

          <div className="mt-6">
            <h2 className="mb-4 text-xl font-bold">My archive entries</h2>

            <PostList
              posts={posts}
              currentProfileId={profile?.id}
              onLike={handleLike}
              onDelete={handleDelete}
              onEdit={handleEdit}
            />
          </div>
        </div>
      </main>
    </ProtectedRoute>
  );
}
