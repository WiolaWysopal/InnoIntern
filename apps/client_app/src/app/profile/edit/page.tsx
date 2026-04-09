'use client';

import { useEffect, useState } from 'react';
import ProtectedRoute from '../../../components/layout/protected-route';
import { useAuth } from '../../../hooks/use-auth';
import { getUserById, updateUserProfile } from '../../../lib/profile-api';

export default function EditProfilePage() {
  const { user, token } = useAuth();

  const [displayName, setDisplayName] = useState('');
  const [bio, setBio] = useState('');
  const [isPublic, setIsPublic] = useState(true);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    async function fetchData() {
      if (!user?.id || !token) {
        setLoading(false);
        return;
      }

      try {
        const data = await getUserById(user.id, token);
        const profile = data.profiles?.[0];

        if (profile) {
          setDisplayName(profile.displayName ?? '');
          setBio(profile.bio ?? '');
          setIsPublic(profile.isPublic ?? true);
        }
      } catch {
        setError('Failed to load profile.');
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, [user?.id, token]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user?.id || !token) return;

    try {
      setSaving(true);
      setError('');
      setSuccess('');

      await updateUserProfile(
        user.id,
        {
          displayName,
          bio,
          isPublic,
        },
        token
      );

      setSuccess('Profile updated successfully.');
    } catch {
      setError('Failed to update profile.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <ProtectedRoute>
      <main className="page-center">
        <div className="form-card">
          <h1 className="page-title">Edit profile</h1>

          {loading && <p>Loading...</p>}
          {error && <p className="error-text">{error}</p>}
          {success && <p className="text-green-600">{success}</p>}

          {!loading && (
            <form onSubmit={handleSubmit} className="space-y-4">
              <input
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="Display name"
                className="input"
              />

              <textarea
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Bio"
                className="input"
              />

              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={isPublic}
                  onChange={(e) => setIsPublic(e.target.checked)}
                />
                Public profile
              </label>

              <button type="submit" className="btn" disabled={saving}>
                {saving ? 'Saving...' : 'Save'}
              </button>
            </form>
          )}
        </div>
      </main>
    </ProtectedRoute>
  );
}
