'use client';

import { Suspense, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { CheckCircle2, XCircle, Loader2 } from 'lucide-react';
import { Button, Alert } from '@/components/ui/primitives';
import { api, ApiError } from '@/lib/api-client';
import { motion } from 'framer-motion';

type State = 'working' | 'done' | 'failed' | 'missing';

export default function VerifyEmailPage() {
  return (
    <Suspense
      fallback={
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="rounded-xl border border-border bg-surface p-8 sm:p-12 text-center glass"
        >
          <Loader2 size={28} className="mx-auto animate-spin text-accent" aria-hidden="true" />
          <p className="mt-4 text-sm text-muted">Verifying your email…</p>
        </motion.div>
      }
    >
      <VerifyEmailToken />
    </Suspense>
  );
}

function VerifyEmailToken() {
  const searchParams = useSearchParams();
  const token = searchParams.get('token') ?? '';
  const [state, setState] = useState<State>(token ? 'working' : 'missing');
  const [message, setMessage] = useState('');
  const attempted = useRef(false);

  useEffect(() => {
    if (!token || attempted.current) return;
    attempted.current = true;

    (async () => {
      try {
        await api.post('/auth/verify-email', { token });
        setState('done');
      } catch (err) {
        if (err instanceof ApiError && err.status === 400) {
          setMessage('This verification link is invalid or has expired.');
        } else if (err instanceof ApiError && err.code === 'network_error') {
          setMessage('Could not reach the server. Check your connection and try again.');
        } else {
          setMessage('Verification failed. Please try again.');
        }
        setState('failed');
      }
    })();
  }, [token]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-xl border border-border bg-surface p-8 sm:p-12 text-center glass hover-lift"
    >
      {state === 'working' && (
        <>
          <Loader2 size={28} className="mx-auto animate-spin text-accent" aria-hidden="true" />
          <h1 className="mt-4 text-subheading font-semibold text-ink">Verifying your email…</h1>
          <p className="mt-2 text-sm text-muted">This only takes a moment.</p>
        </>
      )}

      {state === 'done' && (
        <>
          <div className="mx-auto flex size-11 items-center justify-center rounded-full bg-success/10">
            <CheckCircle2 size={22} className="text-success" aria-hidden="true" />
          </div>
          <h1 className="mt-4 text-subheading font-semibold text-ink">Email verified</h1>
          <p className="mt-2 text-sm text-muted">Your email address is confirmed. You’re all set.</p>
          <Link href="/app" className="mt-6 inline-block">
            <Button>Continue to TaxVault</Button>
          </Link>
        </>
      )}

      {state === 'failed' && (
        <>
          <div className="mx-auto flex size-11 items-center justify-center rounded-full bg-danger/10">
            <XCircle size={22} className="text-danger" aria-hidden="true" />
          </div>
          <h1 className="mt-4 text-subheading font-semibold text-ink">Verification failed</h1>
          <div className="mt-3">
            <Alert tone="error">{message}</Alert>
          </div>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link href="/login">
              <Button variant="secondary">Go to sign in</Button>
            </Link>
            <Link href="/contact">
              <Button variant="ghost">Contact support</Button>
            </Link>
          </div>
        </>
      )}

      {state === 'missing' && (
        <>
          <h1 className="text-subheading font-semibold text-ink">Missing verification token</h1>
          <p className="mt-2 text-sm text-muted">
            Open the link from your verification email, or request a new one after signing in.
          </p>
          <Link href="/login" className="mt-6 inline-block">
            <Button>Go to sign in</Button>
          </Link>
        </>
      )}
    </motion.div>
  );
}
