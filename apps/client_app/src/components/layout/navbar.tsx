'use client';

import { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { useAuth } from '../../hooks/use-auth';
import Button from '../ui/button';
import { APP_ROUTES } from '../../constants/routes';
import { getNotifications } from '../../lib/notifications-api';
import { getUserById } from '../../lib/profile-api';
import { resolveAssetUrl } from '../../utils/resolve-asset-url';
import Image from 'next/image';
import { connectChatSocket } from '../../lib/chat-socket';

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

  const fetchUnreadNotifications = useCallback(async () => {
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
  }, [isAuthenticated, token]);

  useEffect(() => {
    fetchUnreadNotifications();

    window.addEventListener('notifications-updated', fetchUnreadNotifications);

    return () => {
      window.removeEventListener(
        'notifications-updated',
        fetchUnreadNotifications
      );
    };
  }, [fetchUnreadNotifications]);

  useEffect(() => {
    if (!token) return;

    const socket = connectChatSocket(token);

    socket.on('notification:new', fetchUnreadNotifications);

    return () => {
      socket.off('notification:new', fetchUnreadNotifications);
    };
  }, [token, fetchUnreadNotifications]);

  const avatarSrc = resolveAssetUrl(avatarUrl);

  return (
    <nav className="sticky top-0 z-50 border-b border-stone-200 bg-stone-50/90 px-4 py-3 shadow-sm backdrop-blur">
      <div className="flex w-full flex-wrap items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-3">
          <Image
            src="/delusse_me_navbar_logo.png"
            alt="Delusse.me logo"
            width={56}
            height={56}
            priority
            className="rounded-full"
          />

          <span className="font-bold text-lg">delusse.me</span>
        </Link>

        {isAuthenticated && (
          <div className="flex items-center gap-6">
            <Link href={APP_ROUTES.dashboard} className="nav-link">
              Workspace
            </Link>
            <Link href={APP_ROUTES.feed} className="nav-link">
              Archive
            </Link>
            <Link href={APP_ROUTES.profile} className="nav-link">
              Contributor Profile
            </Link>
            <Link
              href={APP_ROUTES.notifications}
              className={
                unreadNotificationsCount > 0
                  ? 'relative rounded-full bg-amber-100 px-3 py-1.5 text-sm font-bold text-amber-800 hover:bg-amber-200'
                  : 'nav-link'
              }
            >
              Updates
              {unreadNotificationsCount > 0 ? (
                <span className="ml-2 rounded-full bg-amber-700 px-2 py-0.5 text-xs font-bold text-white">
                  {unreadNotificationsCount}
                </span>
              ) : null}
            </Link>
            <Link href={APP_ROUTES.findPeople} className="nav-link">
              Contributors
            </Link>
            <Link href={APP_ROUTES.chats} className="nav-link">
              Collaborations
            </Link>
          </div>
        )}

        <div className="flex shrink-0 flex-wrap items-center justify-end gap-3">
          {isAuthenticated ? (
            <>
              <Link
                href={APP_ROUTES.profile}
                className="flex max-w-40 shrink-0 items-center gap-2 rounded-full bg-white px-2 py-1 hover:bg-stone-100"
              >
                {avatarSrc ? (
                  <img
                    src={avatarSrc}
                    alt="avatar"
                    className="h-8 w-8 rounded-full object-cover"
                  />
                ) : (
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-stone-200 text-xs font-bold text-stone-700">
                    {displayName?.charAt(0).toUpperCase()}
                  </div>
                )}
                <span className="truncate text-sm font-semibold text-stone-700">
                  {displayName}
                </span>
              </Link>

              <div className="shrink-0">
                <Button onClick={logout}>Logout</Button>
              </div>
            </>
          ) : (
            <>
              <Link href={APP_ROUTES.login} className="nav-link">
                Login
              </Link>
              <Link
                href={APP_ROUTES.signup}
                className="rounded-full bg-stone-950 px-4 py-2 text-white"
              >
                Join archive
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
