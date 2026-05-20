'use client';

import Link from 'next/link';
import { useAuth } from '../hooks/use-auth';
import { APP_ROUTES } from '../constants/routes';
import Image from 'next/image';

export default function HomePage() {
  const { isAuthenticated } = useAuth();

  return (
    <section className="min-h-[calc(100vh-80px)] bg-stone-50 px-6 py-20">
      <div className="mx-auto max-w-5xl">
        <p className="mb-4 text-sm font-semibold uppercase tracking-[0.3em] text-amber-700">
          Collaborative Musical Archive
        </p>

        <div className="flex flex-wrap items-center gap-6">
          <h1 className="text-5xl font-bold tracking-tight text-stone-950 md:text-7xl">
            delusse.me
          </h1>

          <Image
            src="/icon.png"
            alt="Delusse.me logo"
            width={90}
            height={90}
            priority
            className="rounded-2xl"
          />
        </div>

        <p className="mt-6 max-w-2xl text-lg leading-8 text-stone-700">
          A digital archive for collecting, organizing, and discussing knowledge
          about Charles DeLusse, his compositions, and related musical sources.
        </p>

        <div className="mt-10 flex flex-wrap gap-4">
          <Link
            href={isAuthenticated ? APP_ROUTES.feed : APP_ROUTES.login}
            className="rounded-full bg-stone-950 px-6 py-3 text-sm font-semibold text-white transition hover:bg-stone-800"
          >
            Explore archive
          </Link>

          <Link
            href={isAuthenticated ? APP_ROUTES.dashboard : APP_ROUTES.signup}
            className="rounded-full border border-stone-300 bg-white px-6 py-3 text-sm font-semibold text-stone-900 transition hover:bg-stone-100"
          >
            Join as contributor
          </Link>
        </div>

        <div className="mt-20 grid gap-6 md:grid-cols-3">
          <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-stone-950">Preserve</h2>
            <p className="mt-3 text-sm leading-6 text-stone-600">
              Collect notes, source references, scans, and historical context in
              one organized space.
            </p>
          </div>

          <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-stone-950">Discuss</h2>
            <p className="mt-3 text-sm leading-6 text-stone-600">
              Comment on findings, verify details, and collaborate with other
              contributors.
            </p>
          </div>

          <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-stone-950">Discover</h2>
            <p className="mt-3 text-sm leading-6 text-stone-600">
              Browse recent archive entries, musical discoveries, and research
              updates.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
