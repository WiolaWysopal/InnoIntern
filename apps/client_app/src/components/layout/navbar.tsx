'use client';

import Link from 'next/link';
import { useAuth } from '../../hooks/use-auth';
import Button from '../ui/button';
import { APP_ROUTES } from '../../constants/routes';

export default function Navbar() {
  const { isAuthenticated, logout } = useAuth();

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
                className="text-sm font-semibold text-gray-600 hover:text-gray-900"
              >
                Notifications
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
