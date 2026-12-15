'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { MailCheck, LogOut, KeyRound, ShieldCheck } from 'lucide-react';
import { PageHeader } from '@/components/app/page-header';
import { Badge, Button, Alert, Card } from '@/components/ui/primitives';
import { useAuth } from '@/hooks/use-auth';
import { api, ApiError } from '@/lib/api-client';
import { motion } from 'framer-motion';

const roleLabels: Record<string, string> = {
  system_admin: 'System admin',
  org_admin: 'Org admin',
  tax_manager: 'Tax manager',
  tax_analyst: 'Tax analyst',
  external_auditor: 'External auditor',
};

export default function ProfilePage() {
  const { user, logout } = useAuth();
  const router = useRouter();
  const [notice, setNotice] = useState<string | null>(null);
  const [sending, setSending] = useState(false);

  if (!user) return null;

  async function resendVerification() {
    setSending(true);
    setNotice(null);
    try {
      await api.post('/auth/resend-verification');
      setNotice(
        'Verification email sent. In development, the link is printed to the API server console.',
      );
    } catch (err) {
      if (err instanceof ApiError) {
        setNotice(
          err.status === 503
            ? 'The database is not configured yet, so no email could be sent.'
            : err.message,
        );
      } else {
        setNotice('Could not send the email. Please try again.');
      }
    } finally {
      setSending(false);
    }
  }

  async function onLogout() {
    await logout();
    router.replace('/login');
  }

  const initials = user.name
    .split(' ')
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  return (
    <>
      <PageHeader title="Profile" description="Your account details and session settings." />

      {notice && (
        <div className="mb-5">
          <Alert tone="info" className="glass">{notice}</Alert>
        </div>
      )}

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="grid min-w-0 grid-cols-1 gap-6 lg:grid-cols-[1.4fr_1fr] lg:items-start"
      >
        <Card className="min-w-0 glass hover-lift p-6">
          <div className="flex items-center gap-4">
            <span className="inline-flex size-14 items-center justify-center rounded-full bg-accent/10 text-lg font-semibold text-accent">
              {initials}
            </span>
            <div className="min-w-0">
              <h2 className="truncate text-base font-semibold text-ink">{user.name}</h2>
              <p className="truncate text-sm text-muted">{user.email}</p>
              <div className="mt-1.5 flex flex-wrap gap-2">
                <Badge tone="accent">{roleLabels[user.role] ?? user.role}</Badge>
                {user.emailVerified ? (
                  <Badge tone="success">Email verified</Badge>
                ) : (
                  <Badge tone="warning">Email unverified</Badge>
                )}
              </div>
            </div>
          </div>

          <dl className="mt-6 divide-y divide-border border-t border-border text-sm">
            <div className="flex items-center justify-between gap-4 py-3.5">
              <dt className="text-muted">Workspace</dt>
              <dd className="min-w-0 break-words text-right font-medium text-ink">{user.tenantName}</dd>
            </div>
            <div className="flex items-center justify-between gap-4 py-3.5">
              <dt className="text-muted">Member since</dt>
              <dd className="text-right font-medium text-ink">
                {new Date(user.createdAt).toLocaleDateString(undefined, {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                })}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-4 py-3.5">
              <dt className="text-muted">User ID</dt>
              <dd className="max-w-56 truncate font-mono text-xs text-muted" title={user.id}>
                {user.id}
              </dd>
            </div>
          </dl>

          <div className="mt-5 flex flex-wrap gap-3">
            {!user.emailVerified && (
              <Button size="sm" onClick={resendVerification} loading={sending} className="btn-press">
                <MailCheck size={15} aria-hidden="true" />
                Resend verification email
              </Button>
            )}
            <Button variant="secondary" size="sm" onClick={onLogout} className="btn-press">
              <LogOut size={15} aria-hidden="true" />
              Sign out
            </Button>
          </div>
        </Card>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="min-w-0 space-y-4"
        >
          <Card className="glass hover-lift bg-surface p-6">
            <div className="flex items-start gap-3">
              <ShieldCheck size={18} className="mt-0.5 shrink-0 text-accent" aria-hidden="true" />
              <div>
                <h3 className="text-sm font-semibold text-ink">How your session works</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted">
                  Your access token lives only in memory and expires after 15 minutes. A secure,
                  httpOnly cookie silently refreshes it so you stay signed in without exposing
                  tokens to scripts.
                </p>
              </div>
            </div>
          </Card>

          <Card className="glass hover-lift p-6">
            <div className="flex items-start gap-3">
              <KeyRound size={18} className="mt-0.5 shrink-0 text-muted" aria-hidden="true" />
              <div>
                <h3 className="text-sm font-semibold text-ink">Change password</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted">
                  Password changes and two-factor authentication arrive in Phase 2. Until then,
                  use “Forgot password” on the sign-in page to set a new one.
                </p>
                <Link
                  href="/forgot-password"
                  className="mt-2.5 inline-block text-sm font-medium text-accent underline-offset-4 hover:underline"
                >
                  Reset password
                </Link>
              </div>
            </div>
          </Card>
        </motion.div>
      </motion.div>

      <p className="mt-8 text-xs leading-relaxed text-muted">
        TaxVault does not give legal or tax advice. This demonstration uses synthetic data only.
      </p>
    </>
  );
}
