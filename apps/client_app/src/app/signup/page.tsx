import Link from 'next/link';
import SignupForm from '../../components/forms/signup-form';

export default function SignupPage() {
  return (
    <main className="page-center">
      <SignupForm />
      <p className="page-text">
        Already have an account? <Link href="/login">Login</Link>
      </p>
    </main>
  );
}
