'use client';

import { FormEvent, useState } from 'react';
import { useRouter } from 'next/navigation';
import Input from '../ui/input';
import Button from '../ui/button';
import FormError from '../ui/form-error';
import { useAuth } from '../../hooks/use-auth';
import { getGoogleOAuthUrl } from '../../lib/auth-api';

export default function SignupForm() {
  const router = useRouter();
  const { signup } = useAuth();

  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [birthday, setBirthday] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [formError, setFormError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<{
    email?: string;
    username?: string;
    birthday?: string;
    password?: string;
    confirmPassword?: string;
  }>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  function validate() {
    const errors: {
      email?: string;
      username?: string;
      birthday?: string;
      password?: string;
      confirmPassword?: string;
    } = {};

    if (!email.trim()) {
      errors.email = 'Email is required.';
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      errors.email = 'Enter a valid email address.';
    }

    if (!username.trim()) {
      errors.username = 'Username is required.';
    }

    if (!birthday.trim()) {
      errors.birthday = 'Birthday is required.';
    }

    if (!password.trim()) {
      errors.password = 'Password is required.';
    } else if (password.length < 6) {
      errors.password = 'Password must be at least 6 characters long.';
    }

    if (!confirmPassword.trim()) {
      errors.confirmPassword = 'Confirm your password.';
    } else if (password !== confirmPassword) {
      errors.confirmPassword = 'Passwords do not match.';
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setFormError('');

    if (!validate()) return;

    try {
      setIsSubmitting(true);

      await signup(
        email,
        password,
        confirmPassword,
        username,
        birthday,
        displayName || undefined
      );

      router.push('/dashboard');
    } catch (err) {
      const message =
        err instanceof Error && err.message
          ? err.message
          : 'Registration failed. Check your data and try again.';

      setFormError(message);
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleGoogleSignup() {
    window.location.href = getGoogleOAuthUrl();
  }

  return (
    <form className="form-card" onSubmit={handleSubmit}>
      <h1 className="page-title">Sign up</h1>

      <Input
        label="Email"
        type="email"
        name="email"
        placeholder="Enter your email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        error={fieldErrors.email}
      />

      <Input
        label="Username"
        type="text"
        name="username"
        placeholder="Choose a username"
        value={username}
        onChange={(e) => setUsername(e.target.value)}
        error={fieldErrors.username}
      />

      <Input
        label="Display name"
        type="text"
        name="displayName"
        placeholder="Enter display name (optional)"
        value={displayName}
        onChange={(e) => setDisplayName(e.target.value)}
      />

      <Input
        label="Birthday"
        type="date"
        name="birthday"
        value={birthday}
        onChange={(e) => setBirthday(e.target.value)}
        error={fieldErrors.birthday}
      />

      <Input
        label="Password"
        type="password"
        name="password"
        placeholder="Create a password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        error={fieldErrors.password}
      />

      <Input
        label="Confirm password"
        type="password"
        name="confirmPassword"
        placeholder="Repeat your password"
        value={confirmPassword}
        onChange={(e) => setConfirmPassword(e.target.value)}
        error={fieldErrors.confirmPassword}
      />

      <FormError message={formError} />

      <Button type="submit" disabled={isSubmitting}>
        {isSubmitting ? 'Creating account...' : 'Sign up'}
      </Button>

      <Button type="button" variant="secondary" onClick={handleGoogleSignup}>
        Continue with Google
      </Button>
    </form>
  );
}
