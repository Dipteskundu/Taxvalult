'use client';

import { Suspense, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Eye, EyeOff } from 'lucide-react';
import { Button, Field, Input, Alert, Skeleton } from '@/components/ui/primitives';
import { api, ApiError, setAccessToken } from '@/lib/api-client';
import type { SessionResponse } from '@/types';
import { motion } from 'framer-motion';

export default function AcceptInvitePage() {
  return (
    <Suspense
      fallback={
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="rounded-xl border border-border bg-surface p-8 sm:p-12 glass"
        >
          <Skeleton className="h-5 w-24" />
          <Skeleton className="mt-3 h-7 w-52" />
          <Skeleton className="mt-6 h-11 w-full" />
          <Skeleton className="mt-4 h-11 w-full" />
        </motion.div>
      }
    >
      <AcceptInviteForm />
    </Suspense>
  );
}

function AcceptInviteForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get('token') ?? '';

  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (name.trim().length < 2) {
      setError('Please enter your name.');
      return;
    }
    if (password.length < 10 || !/[a-zA-Z]/.test(password) || !/[0-9]/.test(password)) {
      setError('Password must be at least 10 characters and contain a letter and a number.');
      return;
    }

    setSubmitting(true);
    try {
      const data = await api.post<SessionResponse>('/auth/accept-invite', {
        token,
        name: name.trim(),
        password,
      });
      setAccessToken(data.accessToken);
      router.replace('/app');
      router.refresh();
    } catch (err) {
      if (err instanceof ApiError) {
        setError(
          err.status === 400
            ? 'This invitation is invalid or has expired. Ask an admin to send a new one.'
            : err.status === 409
              ? 'This invitation has already been used. Sign in instead.'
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
        <h1 className="text-subheading font-semibold text-ink">Missing invitation token</h1>
        <p className="mt-2 text-sm text-muted">
          This page needs an invitation link. Ask your organisation admin to invite you again.
        </p>
        <Link href="/login" className="mt-5 inline-block">
          <Button>Go to sign in</Button>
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
      <p className="overline">Invitation</p>
      <h1 className="mt-2 text-subheading font-semibold text-ink">Join your workspace</h1>
      <p className="mt-1.5 text-sm text-muted">
        Set your name and password to accept the invitation.
      </p>

      <form onSubmit={onSubmit} noValidate className="mt-6 space-y-4">
        {error && <Alert tone="error">{error}</Alert>}

        <Field id="invite-name" label="Your name">
          <Input
            id="invite-name"
            autoComplete="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Farah Karim"
            required
          />
        </Field>

        <Field
          id="invite-password"
          label="Password"
          hint="At least 10 characters, with a letter and a number."
        >
          <div className="relative">
            <Input
              id="invite-password"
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

        <Button type="submit" className="w-full" loading={submitting}>
          Accept invitation
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-muted">
        Already joined?{' '}
        <Link href="/login" className="font-medium text-accent underline-offset-4 hover:underline">
          Sign in
        </Link>
      </p>
    </motion.div>
  );
}
