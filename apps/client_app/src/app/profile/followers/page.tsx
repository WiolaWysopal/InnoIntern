'use client';

import { useEffect, useState } from 'react';
import ProtectedRoute from '../../../components/layout/protected-route';
import { useAuth } from '../../../hooks/use-auth';
import { getUserById } from '../../../lib/profile-api';
import { getFollowers } from '../../../lib/follows-api';
import ProfileConnectionsList from '../../../components/profile/ProfileConnectionsList';

interface FollowerProfile {
  id: string;
  username: string;
  displayName: string;
}

interface FollowerItem {
  id: string;
  followerProfileId: string;
  followedProfileId: string;
  accepted?: boolean;
  createdAt?: string;
  updatedAt?: string;
  followerProfile?: FollowerProfile;
}

export default function FollowersPage() {
  const { user, token } = useAuth();

  const [followers, setFollowers] = useState<FollowerProfile[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function fetchFollowers() {
      if (!user?.id || !token) {
        setIsLoading(false);
        return;
      }

      try {
        setError('');

        const userData = await getUserById(user.id, token);
        const profileId = userData.profiles?.[0]?.id;

        if (!profileId) {
          setFollowers([]);
          return;
        }

        const response = await getFollowers(profileId, token);

        const mappedFollowers = (response as FollowerItem[])
          .map((item) => item.followerProfile)
          .filter(
            (
              profile
            ): profile is {
              id: string;
              username: string;
              displayName: string;
            } => Boolean(profile)
          );

        setFollowers(mappedFollowers);
      } catch (err) {
        console.error(err);
        setError('Failed to load followers.');
      } finally {
        setIsLoading(false);
      }
    }

    fetchFollowers();
  }, [user?.id, token]);

  return (
    <ProtectedRoute>
      <main className="page-center">
        <div className="form-card">
          <h1 className="page-title">Followers</h1>

          {isLoading ? <p>Loading followers...</p> : null}
          {error ? <p className="error-text">{error}</p> : null}

          {!isLoading && !error ? (
            <ProfileConnectionsList
              title="My followers"
              items={followers}
              emptyMessage="You do not have any followers yet."
            />
          ) : null}
        </div>
      </main>
    </ProtectedRoute>
  );
}
