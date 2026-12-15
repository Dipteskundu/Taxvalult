'use client';

import { Suspense, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Eye, EyeOff, CheckCircle2 } from 'lucide-react';
import { Button, Field, Input, Alert, Skeleton } from '@/components/ui/primitives';
import { api, ApiError } from '@/lib/api-client';
import { motion } from 'framer-motion';

export default function ResetPasswordPage() {
  return (
    <Suspense
      fallback={
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="rounded-xl border border-border bg-surface p-8 sm:p-12 text-center glass"
        >
          <Skeleton className="mx-auto h-8 w-32" />
          <Skeleton className="mt-4 h-11 w-full" />
          <Skeleton className="mt-4 h-11 w-full" />
        </motion.div>
      }
    >
      <ResetPasswordForm />
    </Suspense>
  );
}

function ResetPasswordForm() {
  const searchParams = useSearchParams();
  const token = searchParams.get('token') ?? '';

  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [show, setShow] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (password.length < 10) {
      setError('Password must be at least 10 characters.');
      return;
    }
    if (!/[a-zA-Z]/.test(password) || !/[0-9]/.test(password)) {
      setError('Password must contain a letter and a number.');
      return;
    }
    if (password !== confirm) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      await api.post('/auth/reset-password', { token, password });
      setDone(true);
    } catch (err) {
      if (err instanceof ApiError) {
        setError(
          err.status === 400
            ? 'This reset link is invalid or has expired. Request a new one.'
            : err.status === 429
              ? 'Too many attempts. Please wait a few minutes and try again.'
              : err.message,
        );
      } else {
        setError('Something went wrong. Please try again.');
      }
      setSubmitting(false);
    }
  }

  if (!token) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-xl border border-border bg-surface p-8 sm:p-12 glass"
      >
        <h1 className="text-subheading font-semibold text-ink">Missing reset token</h1>
        <p className="mt-2 text-sm text-muted">
          This page needs a reset link. Request a new one from the sign-in page.
        </p>
        <Link href="/forgot-password" className="mt-5 inline-block">
          <Button>Request a reset link</Button>
        </Link>
      </motion.div>
    );
  }

  if (done) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-xl border border-border bg-surface p-8 sm:p-12 text-center glass"
      >
        <div className="mx-auto flex size-11 items-center justify-center rounded-full bg-success/10">
          <CheckCircle2 size={22} className="text-success" aria-hidden="true" />
        </div>
        <h1 className="mt-4 text-subheading font-semibold text-ink">Password updated</h1>
        <p className="mt-2 text-sm text-muted">You can sign in with your new password now.</p>
        <Link href="/login" className="mt-6 inline-block">
          <Button>Sign in</Button>
        </Link>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-xl border border-border bg-surface p-8 sm:p-12 glass hover-lift"
    >
      <h1 className="text-subheading font-semibold text-ink">Choose a new password</h1>
      <p className="mt-1.5 text-sm text-muted">
        Your other sessions will be signed out after the change.
      </p>

      <form onSubmit={onSubmit} noValidate className="mt-6 space-y-4">
        {error && <Alert tone="error">{error}</Alert>}

        <Field
          id="reset-password"
          label="New password"
          hint="At least 10 characters, with a letter and a number."
        >
          <div className="relative">
            <Input
              id="reset-password"
              type={show ? 'text' : 'password'}
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••••"
              className="pr-11"
              required
            />
            <button
              type="button"
              onClick={() => setShow((v) => !v)}
              aria-label={show ? 'Hide password' : 'Show password'}
              className="absolute right-1 top-1/2 inline-flex size-9 -translate-y-1/2 items-center justify-center rounded-md text-muted transition-colors duration-150 hover:text-ink"
            >
              {show ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
        </Field>

        <Field id="reset-confirm" label="Confirm new password">
          <Input
            id="reset-confirm"
            type={show ? 'text' : 'password'}
            autoComplete="new-password"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            placeholder="••••••••••"
            required
          />
        </Field>

        <Button type="submit" className="w-full" loading={submitting}>
          Update password
        </Button>
      </form>
    </motion.div>
  );
}
