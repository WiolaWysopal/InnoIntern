'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '../../hooks/use-auth';
import Button from '../ui/button';
import { APP_ROUTES } from '../../constants/routes';
import { getNotifications } from '../../lib/notifications-api';
import { getUserById } from '../../lib/profile-api';
import { resolveAssetUrl } from '../../utils/resolve-asset-url';

export default function Navbar() {
  const { isAuthenticated, logout, token, user } = useAuth();
  const [unreadNotificationsCount, setUnreadNotificationsCount] = useState(0);

  const [displayName, setDisplayName] = useState('');
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);

  useEffect(() => {
    async function fetchCurrentProfile() {
      if (!isAuthenticated || !token || !user?.id) {
        setDisplayName('');
        setAvatarUrl(null);
        return;
      }

      try {
        const data = await getUserById(user.id, token);
        const profile = data.profiles?.[0];

        setDisplayName(profile?.displayName || profile?.username || '');
        setAvatarUrl(profile?.avatarUrl ?? null);
      } catch (err) {
        console.error(err);
      }
    }

    fetchCurrentProfile();
  }, [isAuthenticated, token, user?.id]);

  useEffect(() => {
    async function fetchUnreadNotifications() {
      if (!isAuthenticated || !token) {
        setUnreadNotificationsCount(0);
        return;
      }

      try {
        const unreadNotifications = await getNotifications(token, false);
        setUnreadNotificationsCount(unreadNotifications.length);
      } catch (err) {
        console.error(err);
      }
    }

    fetchUnreadNotifications();

    window.addEventListener('notifications-updated', fetchUnreadNotifications);

    return () => {
      window.removeEventListener(
        'notifications-updated',
        fetchUnreadNotifications
      );
    };
  }, [isAuthenticated, token]);

  const avatarSrc = resolveAssetUrl(avatarUrl);

  return (
    <nav className="sticky top-0 z-50 border-b border-gray-200 bg-white/90 px-6 py-4 shadow-sm backdrop-blur">
      <div className="mx-auto flex max-w-5xl items-center justify-between">
        <Link
          href={APP_ROUTES.home}
          className="text-lg font-bold text-gray-900"
        >
          Client App
        </Link>

        <div className="flex items-center gap-4">
          {!isAuthenticated ? (
            <>
              <Link
                href={APP_ROUTES.login}
                className="text-sm font-semibold text-gray-600 hover:text-gray-900"
              >
                Login
              </Link>

              <Link
                href={APP_ROUTES.signup}
                className="rounded-full bg-gray-900 px-4 py-2 text-sm font-semibold text-white hover:bg-gray-800"
              >
                Sign up
              </Link>
            </>
          ) : (
            <>
              <Link
                href={APP_ROUTES.dashboard}
                className="text-sm font-semibold text-gray-600 hover:text-gray-900"
              >
                Dashboard
              </Link>

              <Link
                href={APP_ROUTES.feed}
                className="text-sm font-semibold text-gray-600 hover:text-gray-900"
              >
                Feed
              </Link>

              <Link
                href={APP_ROUTES.profile}
                className="text-sm font-semibold text-gray-600 hover:text-gray-900"
              >
                Profile
              </Link>

              <Link
                href={APP_ROUTES.notifications}
                className={
                  unreadNotificationsCount > 0
                    ? 'relative rounded-full bg-blue-50 px-3 py-1.5 text-sm font-bold text-blue-700 hover:bg-blue-100'
                    : 'text-sm font-semibold text-gray-600 hover:text-gray-900'
                }
              >
                Notifications
                {unreadNotificationsCount > 0 ? (
                  <span className="ml-2 rounded-full bg-blue-600 px-2 py-0.5 text-xs font-bold text-white">
                    {unreadNotificationsCount}
                  </span>
                ) : null}
              </Link>

              <Link
                href={APP_ROUTES.findPeople}
                className="text-sm font-semibold text-gray-600 hover:text-gray-900"
              >
                Find people
              </Link>

              <Link
                href={APP_ROUTES.profile}
                className="flex items-center gap-2 rounded-full bg-gray-50 px-2 py-1 hover:bg-gray-100"
              >
                {avatarSrc ? (
                  <img
                    src={avatarSrc}
                    alt="Profile avatar"
                    className="h-8 w-8 rounded-full object-cover"
                  />
                ) : (
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gray-200 text-xs font-bold text-gray-600">
                    {displayName ? displayName.charAt(0).toUpperCase() : 'U'}
                  </div>
                )}

                <span className="text-sm font-semibold text-gray-700">
                  {displayName || 'Profile'}
                </span>
              </Link>

              <Button type="button" variant="secondary" onClick={logout}>
                Logout
              </Button>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
