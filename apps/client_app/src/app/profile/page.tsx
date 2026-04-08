'use client';

import { useEffect, useState } from 'react';
import ProtectedRoute from '../../components/layout/protected-route';
import { useAuth } from '../../hooks/use-auth';
import { getUserById, UserDetailsResponse } from '../../lib/profile-api';
import { ProfileItem } from '../../types/profile';
import ProfileHeader from '../../components/profile/ProfileHeader';
import { getPosts } from '../../lib/posts-api';
import PostList from '../../components/posts/PostList';
import { PostItem } from '../../types/post';

export default function ProfilePage() {
  const { user, token } = useAuth();

  const [profileData, setProfileData] = useState<UserDetailsResponse | null>(
    null
  );
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [posts, setPosts] = useState<PostItem[]>([]);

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
        setError('Failed to load profile data.');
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

  return (
    <ProtectedRoute>
      <main className="page-center">
        <div className="form-card">
          <h1 className="page-title">Profile</h1>

          {isLoading ? <p>Loading profile...</p> : null}
          {error ? <p className="error-text">{error}</p> : null}

          {!isLoading && !error && profileData ? (
            profile ? (
              <ProfileHeader
                profile={profile}
                stats={{
                  postsCount: posts.length,
                  followersCount: 0,
                  followingCount: 0,
                }}
              />
            ) : (
              <p>No profile found.</p>
            )
          ) : null}
          <div className="mt-6">
            <h2 className="mb-4 text-xl font-bold">My posts</h2>

            <PostList posts={posts} currentProfileId={profile?.id} />
          </div>
        </div>
      </main>
    </ProtectedRoute>
  );
}
