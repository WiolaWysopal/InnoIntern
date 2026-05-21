'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import ProtectedRoute from '../../components/layout/protected-route';
import { useAuth } from '../../hooks/use-auth';
import {
  getUserById,
  getUsers,
  UserDetailsResponse,
} from '../../lib/profile-api';
import {
  followProfile,
  getFollowing,
  unfollowProfile,
  FollowItem,
} from '../../lib/follows-api';
import { APP_ROUTES } from '../../constants/routes';
import { resolveAssetUrl } from '../../utils/resolve-asset-url';

export default function FindPeoplePage() {
  const { user, token } = useAuth();

  const [users, setUsers] = useState<UserDetailsResponse[]>([]);
  const [currentProfileId, setCurrentProfileId] = useState('');
  const [following, setFollowing] = useState<FollowItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);

  useEffect(() => {
    async function fetchData() {
      if (!user?.id || !token) {
        setLoading(false);
        return;
      }

      try {
        setError('');
        setLoading(true);

        const currentUser = await getUserById(user.id, token);
        const profileId = currentUser.profiles?.[0]?.id ?? '';

        setCurrentProfileId(profileId);

        const [allUsers, followingData] = await Promise.all([
          getUsers(token),
          profileId ? getFollowing(profileId, token) : Promise.resolve([]),
        ]);

        setUsers(allUsers);
        setFollowing(followingData);
      } catch (err) {
        console.error(err);
        setError('Failed to load contributors.');
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, [user?.id, token]);

  const profiles = useMemo(() => {
    return users
      .flatMap((item) => item.profiles ?? [])
      .filter((profile) => profile.id !== currentProfileId)
      .filter((profile) => !profile.deleted);
  }, [users, currentProfileId]);

  const getFollow = (profileId: string) => {
    return following.find((item) => item.followedProfileId === profileId);
  };

  const handleFollowToggle = async (profileId: string) => {
    if (!token) return;

    const existingFollow = getFollow(profileId);

    try {
      setActionLoadingId(profileId);

      if (existingFollow) {
        await unfollowProfile(profileId, token);
        setFollowing((prev) =>
          prev.filter((item) => item.followedProfileId !== profileId)
        );
        return;
      }

      const newFollow = await followProfile(profileId, token);
      setFollowing((prev) => [newFollow, ...prev]);
    } catch (err) {
      console.error(err);
      setError('Failed to update contributor follow status.');
    } finally {
      setActionLoadingId(null);
    }
  };

  return (
    <ProtectedRoute>
      <main className="min-h-[calc(100vh-88px)] bg-[#faf7f0] px-4 py-4">
        <div className="mx-auto max-w-3xl">
          <div className="mb-6 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-gray-100">
            <h1 className="text-3xl font-bold text-gray-900">Contributors</h1>
            <p className="mt-2 text-sm text-gray-600">
              Discover contributors and follow their archive activity.
            </p>
          </div>

          {loading ? (
            <div className="rounded-2xl bg-white p-5 text-sm text-gray-500 shadow-sm">
              Loading contributors...
            </div>
          ) : null}

          {error ? (
            <div className="mb-4 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              {error}
            </div>
          ) : null}

          {!loading && profiles.length === 0 ? (
            <div className="rounded-2xl bg-white p-5 text-sm text-gray-500 shadow-sm">
              No contributors found.
            </div>
          ) : null}

          <div className="space-y-3">
            {profiles.map((profile) => {
              const existingFollow = getFollow(profile.id);
              const isPending = existingFollow?.accepted === false;
              const isFollowing = existingFollow?.accepted === true;
              const isActionLoading = actionLoadingId === profile.id;
              const avatarSrc = resolveAssetUrl(profile.avatarUrl);

              return (
                <div
                  key={profile.id}
                  className="flex items-center justify-between gap-4 rounded-2xl border border-gray-200 bg-white p-4 shadow-sm"
                >
                  <Link
                    href={APP_ROUTES.profileById(profile.id)}
                    className="flex min-w-0 items-center gap-3"
                  >
                    {avatarSrc ? (
                      <img
                        src={avatarSrc}
                        alt={`${
                          profile.displayName || profile.username
                        } avatar`}
                        className="h-12 w-12 rounded-full object-cover ring-2 ring-gray-200"
                      />
                    ) : (
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-gray-100 text-sm font-bold text-gray-500 ring-2 ring-gray-200">
                        {(profile.displayName || profile.username)
                          .charAt(0)
                          .toUpperCase()}
                      </div>
                    )}

                    <div className="min-w-0">
                      <p className="truncate font-bold text-gray-900">
                        {profile.displayName || profile.username}
                      </p>
                      <p className="truncate text-sm text-gray-500">
                        @{profile.username}
                      </p>
                      <p className="mt-1 text-xs text-gray-400">
                        {profile.isPublic
                          ? 'Public profile'
                          : 'Private profile'}
                      </p>
                    </div>
                  </Link>

                  <button
                    type="button"
                    onClick={() => handleFollowToggle(profile.id)}
                    disabled={isActionLoading}
                    className={
                      existingFollow
                        ? 'rounded-full bg-gray-100 px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-200 disabled:opacity-60'
                        : 'rounded-full bg-gray-900 px-4 py-2 text-sm font-semibold text-white hover:bg-gray-800 disabled:opacity-60'
                    }
                  >
                    {isActionLoading
                      ? 'Loading...'
                      : isPending
                      ? 'Request sent'
                      : isFollowing
                      ? 'Unfollow'
                      : 'Follow contributor'}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </main>
    </ProtectedRoute>
  );
}
