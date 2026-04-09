'use client';

import { useEffect, useState } from 'react';
import ProtectedRoute from '../../../components/layout/protected-route';
import { useAuth } from '../../../hooks/use-auth';
import { getUserById } from '../../../lib/profile-api';
import { getFollowing } from '../../../lib/follows-api';
import ProfileConnectionsList from '../../../components/profile/ProfileConnectionsList';

interface FollowedProfile {
  id: string;
  username: string;
  displayName: string;
}

interface FollowingItem {
  id: string;
  followerProfileId: string;
  followedProfileId: string;
  accepted?: boolean;
  createdAt?: string;
  updatedAt?: string;
  followedProfile?: FollowedProfile;
}

export default function FollowingPage() {
  const { user, token } = useAuth();

  const [following, setFollowing] = useState<FollowedProfile[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function fetchFollowing() {
      if (!user?.id || !token) {
        setIsLoading(false);
        return;
      }

      try {
        setError('');

        const userData = await getUserById(user.id, token);
        const profileId = userData.profiles?.[0]?.id;

        if (!profileId) {
          setFollowing([]);
          return;
        }

        const response = await getFollowing(profileId, token);

        const mappedFollowing = (response as FollowingItem[])
          .map((item) => item.followedProfile)
          .filter(
            (
              profile
            ): profile is {
              id: string;
              username: string;
              displayName: string;
            } => Boolean(profile)
          );

        setFollowing(mappedFollowing);
      } catch (err) {
        console.error(err);
        setError('Failed to load following.');
      } finally {
        setIsLoading(false);
      }
    }

    fetchFollowing();
  }, [user?.id, token]);

  return (
    <ProtectedRoute>
      <main className="page-center">
        <div className="form-card">
          <h1 className="page-title">Following</h1>

          {isLoading ? <p>Loading following...</p> : null}
          {error ? <p className="error-text">{error}</p> : null}

          {!isLoading && !error ? (
            <ProfileConnectionsList
              title="Profiles I follow"
              items={following}
              emptyMessage="You are not following anyone yet."
            />
          ) : null}
        </div>
      </main>
    </ProtectedRoute>
  );
}
