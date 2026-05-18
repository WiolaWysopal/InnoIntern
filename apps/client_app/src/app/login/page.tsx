import Link from 'next/link';
import LoginForm from '../../components/forms/login-form';

export default function LoginPage() {
  return (
    <main className="page-center">
      <div className="mb-6 text-center">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-amber-700">
          delusse.me
        </p>

        <h1 className="mt-2 text-3xl font-bold text-stone-950">Welcome back</h1>

        <p className="mt-2 text-sm text-stone-600">
          Access your archive workspace and collaborations.
        </p>
      </div>

      <LoginForm />

      <p className="page-text">
        Not a contributor yet? <Link href="/signup">Join the archive</Link>
      </p>
    </main>
  );
}
