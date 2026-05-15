'use client';

import { useEffect, useState } from 'react';
import ProtectedRoute from '../../components/layout/protected-route';
import { useAuth } from '../../hooks/use-auth';
import { getUserById, UserDetailsResponse } from '../../lib/profile-api';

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

  const account = profileData?.accounts?.[0];
  const profile = profileData?.profiles?.[0];

  return (
    <ProtectedRoute>
      <main className="page-center">
        <div className="form-card">
          <h1 className="page-title">Profile</h1>

          {isLoading ? <p>Loading profile...</p> : null}
          {error ? <p className="error-text">{error}</p> : null}

          {!isLoading && !error && profileData ? (
            <div className="profile-box">
              <p>
                <strong>User ID:</strong> {profileData.id}
              </p>
              <p>
                <strong>Email:</strong> {account?.email ?? '-'}
              </p>
              <p>
                <strong>Username:</strong> {profile?.username ?? '-'}
              </p>
              <p>
                <strong>Display name:</strong> {profile?.displayName ?? '-'}
              </p>
              <p>
                <strong>Birthday:</strong> {profile?.birthday ?? '-'}
              </p>
              <p>
                <strong>Bio:</strong> {profile?.bio ?? '-'}
              </p>
              <p>
                <strong>Avatar URL:</strong> {profile?.avatarUrl ?? '-'}
              </p>
              <p>
                <strong>Public profile:</strong>{' '}
                {profile?.isPublic === undefined
                  ? '-'
                  : profile.isPublic
                  ? 'Yes'
                  : 'No'}
              </p>
            </div>
          ) : null}
        </div>
      </main>
    </ProtectedRoute>
  );
}
