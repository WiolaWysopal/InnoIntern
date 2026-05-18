import Link from 'next/link';
import SignupForm from '../../components/forms/signup-form';

export default function SignupPage() {
  return (
    <main className="page-center">
      <div className="mb-6 text-center">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-amber-700">
          delusse.me
        </p>

        <h1 className="mt-2 text-3xl font-bold text-stone-950">
          Join the archive
        </h1>

        <p className="mt-2 text-sm text-stone-600">
          Create your contributor profile and start preserving discoveries.
        </p>
      </div>

      <SignupForm />

      <p className="page-text">
        Already a contributor? <Link href="/login">Login</Link>
      </p>
    </main>
  );
}
