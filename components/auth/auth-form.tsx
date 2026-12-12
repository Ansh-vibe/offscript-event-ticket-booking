'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { Logo } from '@/components/layout/logo';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { TextField } from '@/components/ui/field';
import { useSession } from '@/hooks/use-session';
import { ArrowRightIcon } from '@/components/ui/icons';
import { ApiError, login, register } from '@/lib/api';
import { AUTH_VISUAL } from '@/lib/event-visuals';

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
    <section
      aria-labelledby="auth-heading"
      className="animate-rise card-shadow relative w-full max-w-[30rem] overflow-hidden rounded-[2rem] border border-line bg-white"
    >
      <div className="relative h-44 overflow-hidden bg-plum sm:h-52">
        <Image src={AUTH_VISUAL.src} alt={AUTH_VISUAL.alt} fill priority sizes="480px" className="object-cover" />
        <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-plum/85 via-violet-dark/25 to-transparent" />
        <div className="absolute bottom-5 left-6 right-6 flex items-end justify-between gap-4 text-white">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-lilac">Live the moment</p>
            <p className="mt-1 text-xl font-bold">Your next event is waiting.</p>
          </div>
          <span aria-hidden="true" className="hidden rounded-full border border-white/25 bg-white/15 px-3 py-1.5 text-xs font-bold backdrop-blur sm:inline-flex">
            OFFSCRIPT
          </span>
        </div>
      </div>

      <div className="px-6 py-7 sm:px-9 sm:py-9">
        <div className="flex justify-center">
          <Logo />
        </div>
        <h1 id="auth-heading" className="mt-6 text-center text-3xl font-extrabold leading-tight">
          {isRegister ? 'Create Account' : 'Welcome Back'}
        </h1>
        <p className="mt-2 text-center text-sm leading-relaxed text-muted">
          {isRegister ? 'Join OFFSCRIPT today and book your first event.' : 'Sign in to continue your journey.'}
        </p>

        <div className="mt-6 flex flex-col gap-4">
          {notice ? <Alert tone="info">{notice}</Alert> : null}
          {errors.form ? (
            <Alert tone="error" title="We could not continue">
              {errors.form}
            </Alert>
          ) : null}
        </div>

        <form noValidate onSubmit={handleSubmit} aria-busy={pending} className="mt-7 flex flex-col gap-5">
          <TextField
            label="Email"
            name="email"
            type="email"
            autoComplete="email"
            inputMode="email"
            placeholder="Email address"
            value={values.email}
            onChange={(event) => updateField('email', event.target.value)}
            error={errors.email}
          />
          <TextField
            label="Password"
            name="password"
            type="password"
            autoComplete={isRegister ? 'new-password' : 'current-password'}
            placeholder="Password"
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
              placeholder="Confirm password"
              value={values.confirmPassword}
              onChange={(event) => updateField('confirmPassword', event.target.value)}
              error={errors.confirmPassword}
            />
          ) : null}

          <Button type="submit" size="lg" disabled={pending} className="mt-2 w-full">
            {pending ? (isRegister ? 'Creating account...' : 'Signing in...') : isRegister ? 'Create account' : 'Sign in'}
            {!pending ? <ArrowRightIcon className="h-5 w-5" /> : null}
          </Button>
        </form>

        <p className="mt-7 text-center text-sm text-muted">
          {isRegister ? 'Already have an account?' : "Don't have an account?"}{' '}
          <Link href={otherModeHref} className="font-bold text-violet underline-offset-4 hover:underline">
            {isRegister ? 'Sign in' : 'Sign Up'}
          </Link>
        </p>
        {isRegister ? (
          <p className="mt-3 text-center text-xs leading-relaxed text-muted">
            Accounts are created as attendee accounts. Organiser access is granted separately.
          </p>
        ) : null}
      </div>
    </section>
  );
}
