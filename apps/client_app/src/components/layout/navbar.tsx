'use client';

import Link from 'next/link';
import { useAuth } from '../../hooks/use-auth';
import Button from '../ui/button';

export default function Navbar() {
  const { isAuthenticated, logout } = useAuth();

  return (
    <nav className="navbar">
      <div className="navbar-left">
        <Link href="/" className="navbar-brand">
          Client App
        </Link>
      </div>

      <div className="navbar-right">
        {!isAuthenticated ? (
          <>
            <Link href="/login" className="navbar-link">
              Login
            </Link>
            <Link href="/signup" className="navbar-link">
              Sign up
            </Link>
          </>
        ) : (
          <>
            <Link href="/dashboard" className="navbar-link">
              Dashboard
            </Link>
            <Link href="/profile" className="navbar-link">
              Profile
            </Link>
            <div className="navbar-button">
              <Button type="button" variant="secondary" onClick={logout}>
                Logout
              </Button>
            </div>
          </>
        )}
      </div>
    </nav>
  );
}
