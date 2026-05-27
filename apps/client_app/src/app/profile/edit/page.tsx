'use client';

import { useEffect, useState } from 'react';
import ProtectedRoute from '../../../components/layout/protected-route';
import { useAuth } from '../../../hooks/use-auth';
import { getUserById, updateUserProfile } from '../../../lib/profile-api';
import { uploadAssets } from '../../../lib/assets-api';
import { resolveAssetUrl } from '../../../utils/resolve-asset-url';
import { useRouter } from 'next/navigation';
import { deleteUserAccount } from '../../../lib/profile-api';

export default function EditProfilePage() {
  const router = useRouter();
  const { user, token, logout } = useAuth();

  const [displayName, setDisplayName] = useState('');
  const [bio, setBio] = useState('');
  const [isPublic, setIsPublic] = useState(true);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);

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
          setAvatarUrl(profile.avatarUrl ?? null);
        }
      } catch {
        setError('Failed to load profile.');
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, [user?.id, token]);

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];

    if (!file || !token) return;

    try {
      setUploadingAvatar(true);
      setError('');

      const response = await uploadAssets([file], token);
      const uploadedAvatar = response.items[0];

      setAvatarUrl(uploadedAvatar.url ?? uploadedAvatar.filePath);
    } catch (err) {
      console.error(err);
      setError('Failed to upload avatar.');
    } finally {
      setUploadingAvatar(false);
    }
  };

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
          avatarUrl,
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

  const handleDeleteAccount = async () => {
    if (!user?.id || !token) return;

    const confirmed = window.confirm(
      'Are you sure you want to delete your account? This action cannot be undone.'
    );

    if (!confirmed) return;

    try {
      setSaving(true);
      setError('');

      await deleteUserAccount(user.id, token);

      logout();
      router.push('/signup');
    } catch (err) {
      console.error(err);
      setError('Failed to delete account.');
    } finally {
      setSaving(false);
    }
  };

  const avatarSrc = resolveAssetUrl(avatarUrl);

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
              <div className="space-y-3">
                <div className="flex items-center gap-4">
                  {avatarSrc ? (
                    <img
                      src={avatarSrc}
                      alt="Profile avatar"
                      className="h-20 w-20 rounded-full object-cover ring-2 ring-gray-200"
                    />
                  ) : (
                    <div className="flex h-20 w-20 items-center justify-center rounded-full bg-gray-100 text-sm font-semibold text-gray-500">
                      No avatar
                    </div>
                  )}

                  <div>
                    <label className="block text-sm font-semibold text-gray-700">
                      Profile avatar
                    </label>

                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleAvatarChange}
                      className="mt-2 block w-full text-sm text-gray-600 file:mr-4 file:rounded-full file:border-0 file:bg-gray-900 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-white hover:file:bg-gray-800"
                    />

                    {uploadingAvatar ? (
                      <p className="mt-2 text-sm text-gray-500">
                        Uploading avatar...
                      </p>
                    ) : null}
                  </div>
                </div>
              </div>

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
        <div className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-4">
          <h2 className="text-sm font-bold text-red-700">Danger zone</h2>
          <p className="mt-1 text-sm text-red-600">
            Delete your account and all related profile data.
          </p>

          <button
            type="button"
            onClick={handleDeleteAccount}
            disabled={saving}
            className="mt-3 rounded-full bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60"
          >
            Remove account
          </button>
        </div>
      </main>
    </ProtectedRoute>
  );
}
