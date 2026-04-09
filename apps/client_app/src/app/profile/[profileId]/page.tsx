'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import ProtectedRoute from '../../../components/layout/protected-route';
import { useAuth } from '../../../hooks/use-auth';
import { getPosts } from '../../../lib/posts-api';
import {
  getFollowers,
  getFollowing,
  FollowItem,
} from '../../../lib/follows-api';
import PostList from '../../../components/posts/PostList';
import FollowButton from '../../../components/profile/FollowButton';
import { PostItem } from '../../../types/post';
import { UserResponse } from 'apps/client_app/src/interfaces/user-response';

export default function PublicProfilePage() {
  const { token, user } = useAuth();
  const params = useParams();

  const profileId = params.profileId as string;

  const [posts, setPosts] = useState<PostItem[]>([]);
  const [followers, setFollowers] = useState<FollowItem[]>([]);
  const [following, setFollowing] = useState<FollowItem[]>([]);
  const [isFollowing, setIsFollowing] = useState(false);
  const [myProfileId, setMyProfileId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      if (!token || !profileId || !user?.id) {
        return;
      }

      try {
        const me: UserResponse = await fetch(
          `${process.env.NEXT_PUBLIC_CORE_API_URL}/users/${user.id}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        ).then((res) => res.json());

        const resolvedMyProfileId = me.profiles?.[0]?.id ?? null;
        setMyProfileId(resolvedMyProfileId);

        const [followersRes, followingRes] = await Promise.all([
          getFollowers(profileId, token),
          getFollowing(profileId, token),
        ]);

        setFollowers(followersRes);
        setFollowing(followingRes);

        const isFollowingNow = followersRes.some(
          (f) => f.followerProfileId === resolvedMyProfileId
        );
        setIsFollowing(isFollowingNow);

        const allPosts = await getPosts(token, false);
        const userPosts = allPosts.filter(
          (post) => post.profileId === profileId
        );

        setPosts(userPosts);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, [profileId, token, user?.id]);

  return (
    <ProtectedRoute>
      <main className="page-center">
        <div className="form-card">
          <h1 className="page-title">User profile</h1>

          {loading && <p>Loading...</p>}

          {!loading && (
            <>
              {myProfileId !== profileId && token && (
                <FollowButton
                  profileId={profileId}
                  token={token}
                  isFollowingInitial={isFollowing}
                />
              )}

              <div className="mt-4">
                <p>Posts: {posts.length}</p>
                <p>Followers: {followers.length}</p>
                <p>Following: {following.length}</p>
              </div>

              <div className="mt-6">
                <h2 className="mb-4 text-xl font-bold">Posts</h2>
                <PostList posts={posts} currentProfileId={profileId} />
              </div>
            </>
          )}
        </div>
      </main>
    </ProtectedRoute>
  );
}
