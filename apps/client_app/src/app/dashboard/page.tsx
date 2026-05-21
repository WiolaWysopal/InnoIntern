'use client';

import Link from 'next/link';
import ProtectedRoute from '../../components/layout/protected-route';
import { useAuth } from '../../hooks/use-auth';
import { DASHBOARD_LINKS } from '../../constants/dashboard-links';

export default function DashboardPage() {
  const { user } = useAuth();

  return (
    <ProtectedRoute>
      <main className="min-h-[calc(100vh-88px)] bg-[#faf7f0] px-4 py-4">
        <div className="mx-auto max-w-5xl">
          <section className="mb-6 rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
            <p className="text-sm font-semibold text-amber-700">
              Contributor workspace
            </p>

            <h1 className="mt-2 text-3xl font-bold text-stone-950">
              Workspace
            </h1>

            <p className="mt-2 text-sm text-stone-600">
              Manage your archive activity, contributions, discussions, and
              collaborations.
            </p>

            <p className="mt-4 text-xs text-stone-400">User ID: {user?.id}</p>
          </section>

          <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {DASHBOARD_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
              >
                <h2 className="text-lg font-bold text-stone-950">
                  {item.title}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-stone-600">
                  {item.description}
                </p>
              </Link>
            ))}
          </section>
        </div>
      </main>
    </ProtectedRoute>
  );
}
