'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { TextField } from '@/components/ui/field';
import { useSession } from '@/hooks/use-session';
import { ApiError, login, register } from '@/lib/api';

type AuthMode = 'login' | 'register';

interface AuthFormProps {
  mode: AuthMode;
  nextPath: string;
}

interface AuthValues {
  email: string;
  password: string;
  confirmPassword: string;
}

interface AuthErrors {
  email?: string;
  password?: string;
  confirmPassword?: string;
  form?: string;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_PASSWORD_BYTES = 72;

function validateAuthValues(values: AuthValues, mode: AuthMode): AuthErrors {
  const errors: AuthErrors = {};
  if (!EMAIL_PATTERN.test(values.email.trim())) {
    errors.email = 'Enter an email address such as name@example.com.';
  }
  if (mode === 'register') {
    if (values.password.length < 8) {
      errors.password = 'Use at least 8 characters.';
    } else if (new TextEncoder().encode(values.password).length > MAX_PASSWORD_BYTES) {
      errors.password = 'Use at most 72 bytes.';
    }
    if (values.confirmPassword !== values.password) {
      errors.confirmPassword = 'Passwords do not match.';
    }
  } else if (!values.password) {
    errors.password = 'Enter your password.';
  }
  return errors;
}

function describeAuthError(error: unknown): AuthErrors {
  if (!(error instanceof ApiError)) {
    return { form: 'Something went wrong. Try again.' };
  }
  if (error.code === 'EMAIL_TAKEN') {
    return { email: 'An account with this email already exists. Sign in instead.' };
  }
  if (error.code === 'INVALID_CREDENTIALS') {
    return { form: 'That email and password do not match an account.' };
  }
  if (error.status === 429) {
    return { form: 'Too many attempts. Wait a few minutes before trying again.' };
  }
  return { form: error.message };
}

export function AuthForm({ mode, nextPath }: AuthFormProps) {
  const router = useRouter();
  const { startSession, notice, dismissNotice } = useSession();
  const [values, setValues] = useState<AuthValues>({ email: '', password: '', confirmPassword: '' });
  const [errors, setErrors] = useState<AuthErrors>({});
  const [pending, setPending] = useState(false);
  const isRegister = mode === 'register';

  function updateField(field: keyof AuthValues, value: string) {
    setValues((current) => ({ ...current, [field]: value }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;

    const validation = validateAuthValues(values, mode);
    setErrors(validation);
    if (Object.keys(validation).length > 0) return;

    setPending(true);
    dismissNotice();
    try {
      const email = values.email.trim();
      const auth = isRegister
        ? await register(email, values.password)
        : await login(email, values.password);
      startSession(auth);
      router.replace(nextPath);
    } catch (error) {
      setErrors(describeAuthError(error));
      setPending(false);
    }
  }

  const otherModeHref = isRegister
    ? `/login?next=${encodeURIComponent(nextPath)}`
    : `/register?next=${encodeURIComponent(nextPath)}`;

  return (
    <section aria-labelledby="auth-heading" className="w-full max-w-md">
      <h1 id="auth-heading" className="font-display text-4xl leading-tight">
        {isRegister ? 'Create your account' : 'Sign in'}
      </h1>

      <div className="mt-6 flex flex-col gap-4">
        {notice ? <Alert tone="info">{notice}</Alert> : null}
        {errors.form ? (
          <Alert tone="error" title="We could not continue">
            {errors.form}
          </Alert>
        ) : null}
      </div>

      <form noValidate onSubmit={handleSubmit} aria-busy={pending} className="mt-8 flex flex-col gap-5">
        <TextField
          label="Email"
          name="email"
          type="email"
          autoComplete="email"
          inputMode="email"
          value={values.email}
          onChange={(event) => updateField('email', event.target.value)}
          error={errors.email}
        />
        <TextField
          label="Password"
          name="password"
          type="password"
          autoComplete={isRegister ? 'new-password' : 'current-password'}
          value={values.password}
          onChange={(event) => updateField('password', event.target.value)}
          error={errors.password}
          hint={isRegister ? 'At least 8 characters.' : undefined}
        />
        {isRegister ? (
          <TextField
            label="Confirm password"
            name="confirmPassword"
            type="password"
            autoComplete="new-password"
            value={values.confirmPassword}
            onChange={(event) => updateField('confirmPassword', event.target.value)}
            error={errors.confirmPassword}
          />
        ) : null}

        <Button type="submit" size="lg" disabled={pending} className="mt-2">
          {pending ? (isRegister ? 'Creating account...' : 'Signing in...') : isRegister ? 'Create account' : 'Sign in'}
        </Button>
      </form>

      <p className="mt-6 text-sm text-muted">
        {isRegister ? 'Already have an account?' : 'New to OFFSCRIPT?'}{' '}
        <Link href={otherModeHref} className="font-semibold text-cobalt underline underline-offset-4">
          {isRegister ? 'Sign in' : 'Create an account'}
        </Link>
      </p>
    </section>
  );
}
