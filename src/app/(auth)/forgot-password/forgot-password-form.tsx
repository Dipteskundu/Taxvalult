'use client';

import { useState } from 'react';
import Link from 'next/link';
import { CheckCircle2 } from 'lucide-react';
import { Button, Field, Input, Alert } from '@/components/ui/primitives';
import { api, ApiError } from '@/lib/api-client';
import { motion } from 'framer-motion';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Enter a valid email address.');
      return;
    }
    setSubmitting(true);
    try {
      await api.post('/auth/forgot-password', { email: email.trim() });
      setSent(true);
    } catch (err) {
      if (err instanceof ApiError && err.status === 429) {
        setError('Too many attempts. Please wait a few minutes and try again.');
      } else if (err instanceof ApiError && err.code === 'network_error') {
        setError('Could not reach the server. Check your connection and try again.');
      } else {
        setSent(true);
      }
      setSubmitting(false);
    }
  }

  if (sent) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-xl border border-border bg-surface p-8 sm:p-12 text-center glass"
      >
        <div className="mx-auto flex size-11 items-center justify-center rounded-full bg-success/10">
          <CheckCircle2 size={22} className="text-success" aria-hidden="true" />
        </div>
        <h1 className="mt-4 text-subheading font-semibold text-ink">Check your inbox</h1>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          If an account exists for <span className="font-medium text-ink">{email}</span>, a reset
          link is on its way. The link expires in 1 hour.
        </p>
        <p className="mt-3 text-xs text-muted">
          In this development environment, links are printed to the API server console instead of
          being emailed.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/login">
            <Button variant="secondary">Back to sign in</Button>
          </Link>
          <Button variant="ghost" onClick={() => setSent(false)}>
            Try another email
          </Button>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-xl border border-border bg-surface p-8 sm:p-12 glass hover-lift"
    >
      <h1 className="text-subheading font-semibold text-ink">Reset your password</h1>
      <p className="mt-1.5 text-sm text-muted">
        Enter your email and we will send you a reset link.
      </p>

      <form onSubmit={onSubmit} noValidate className="mt-6 space-y-4">
        {error && <Alert tone="error">{error}</Alert>}
        <Field id="forgot-email" label="Email">
          <Input
            id="forgot-email"
            name="email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@company.com"
            required
          />
        </Field>
        <Button type="submit" className="w-full" loading={submitting}>
          Send reset link
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-muted">
        Remembered it?{' '}
        <Link href="/login" className="font-medium text-accent underline-offset-4 hover:underline">
          Sign in
        </Link>
      </p>
    </motion.div>
  );
}
