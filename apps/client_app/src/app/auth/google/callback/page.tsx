'use client';

import { Suspense, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';

const ACCESS_TOKEN_KEY = 'auth_token';
const REFRESH_TOKEN_KEY = 'refresh_token_id';

function GoogleCallbackContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    const accessToken = searchParams.get('accessToken');
    const refreshTokenId = searchParams.get('refreshTokenId');

    if (!accessToken || !refreshTokenId) {
      router.push('/login');
      return;
    }

    localStorage.setItem(ACCESS_TOKEN_KEY, accessToken);
    localStorage.setItem(REFRESH_TOKEN_KEY, refreshTokenId);

    window.location.replace('/dashboard');
  }, [router, searchParams]);

  return (
    <main className="page-center">
      <div className="form-card">
        <h1 className="page-title">Signing in...</h1>
        <p className="page-text">Please wait.</p>
      </div>
    </main>
  );
}

export default function GoogleCallbackPage() {
  return (
    <Suspense
      fallback={
        <main className="page-center">
          <div className="form-card">
            <h1 className="page-title">Signing in...</h1>
            <p className="page-text">Please wait.</p>
          </div>
        </main>
      }
    >
      <GoogleCallbackContent />
    </Suspense>
  );
}
