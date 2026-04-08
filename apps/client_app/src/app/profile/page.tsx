'use client';

import { useEffect, useState } from 'react';
import ProtectedRoute from '../../components/layout/protected-route';
import { useAuth } from '../../hooks/use-auth';
import { getUserById, UserDetailsResponse } from '../../lib/profile-api';
import { ProfileItem } from '../../types/profile';
import ProfileHeader from '../../components/profile/ProfileHeader';

export default function ProfilePage() {
  const { user, token } = useAuth();

  const [profileData, setProfileData] = useState<UserDetailsResponse | null>(
    null
  );
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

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
                  postsCount: 0,
                  followersCount: 0,
                  followingCount: 0,
                }}
              />
            ) : (
              <p>No profile found.</p>
            )
          ) : null}
        </div>
      </main>
    </ProtectedRoute>
  );
}
