import Link from 'next/link';
import LoginForm from '../../components/forms/login-form';

export default function LoginPage() {
  return (
    <main className="page-center">
      <LoginForm />
      <p className="page-text">
        Don&apos;t have an account? <Link href="/signup">Sign up</Link>
      </p>
    </main>
  );
}
