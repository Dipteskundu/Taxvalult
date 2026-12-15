'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Users,
  ShieldCheck,
  Activity,
  FolderOpen,
  CalendarClock,
  FileText,
  AlertTriangle,
  ArrowRight,
  Upload,
  Sparkles,
} from 'lucide-react';
import { PageHeader } from '@/components/app/page-header';
import { Badge, Skeleton, Alert, Button } from '@/components/ui/primitives';
import { useAuth } from '@/hooks/use-auth';
import { api, ApiError } from '@/lib/api-client';
import type { DashboardSummary } from '@/types';
import { motion } from 'framer-motion';

interface StatTile {
  key: keyof DashboardSummary['counts'];
  label: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
  href?: string;
}

const tiles: StatTile[] = [
  { key: 'openCases', label: 'Open cases', icon: FolderOpen, href: '/app/cases' },
  { key: 'upcomingDeadlines', label: 'Upcoming deadlines', icon: CalendarClock, href: '/app/cases' },
  { key: 'documents', label: 'Documents', icon: FileText, href: '/app/documents' },
  { key: 'processingFailures', label: 'Processing failures', icon: AlertTriangle, href: '/app/documents?status=failed' },
  { key: 'teamMembers', label: 'Team members', icon: Users },
  { key: 'activeMembers', label: 'Active members', icon: ShieldCheck },
  { key: 'auditEvents', label: 'Audit events', icon: Activity },
];

function formatAction(action: string): string {
  return action
    .split('.')
    .map((part) => part.replace(/_/g, ' '))
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' — ');
}

export default function DashboardPage() {
  const { user } = useAuth();
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const data = await api.get<DashboardSummary>('/dashboard/summary');
        if (!cancelled) setSummary(data);
      } catch (err) {
        if (cancelled) return;
        if (err instanceof ApiError) {
          setError(
            err.status === 503
              ? 'The server database is not configured yet. Add DATABASE_URL to server/.env and restart to see live counts.'
              : err.message,
          );
        } else {
          setError('Could not load the dashboard summary.');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const isAdmin = user?.role === 'org_admin' || user?.role === 'system_admin';

  return (
    <>
      <PageHeader
        title={`Welcome${user ? `, ${user.name.split(' ')[0]}` : ''}`}
        description={
          user
            ? `${user.tenantName} · ${user.emailVerified ? 'Email verified' : 'Email not verified yet'}`
            : undefined
        }
        actions={
          <Link href="/app/documents">
            <Button size="sm" className="btn-press">
              <Upload size={15} aria-hidden="true" />
              Upload evidence
            </Button>
          </Link>
        }
      />

      {error && (
        <div className="mb-6">
          <Alert tone="warning">{error}</Alert>
        </div>
      )}

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="mt-6 grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
      >
        {loading
          ? Array.from({ length: 7 }).map((_, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: i * 0.05 }}
                className="rounded-xl border border-border bg-background p-6 glass"
              >
                <Skeleton className="h-4 w-24" />
                <Skeleton className="mt-3 h-7 w-14" />
              </motion.div>
            ))
          : tiles.map((tile, i) => {
              const value = summary?.counts[tile.key] ?? 0;
              const content = (
                <>
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm text-muted">{tile.label}</p>
                    <tile.icon size={16} className="text-muted" aria-hidden="true" />
                  </div>
                  <div className="mt-2.5 flex items-baseline gap-2">
                    <span className="text-2xl font-semibold text-ink">{value}</span>
                    {tile.key === 'processingFailures' && value > 0 && (
                      <Badge tone="danger">Needs attention</Badge>
                    )}
                  </div>
                </>
              );
              return tile.href ? (
                <motion.div
                  key={tile.key}
                  whileHover={{ y: -6 }}
                  className="rounded-xl border border-border bg-background p-6 hover-lift glass transition-all duration-200"
                >
                  {content}
                </motion.div>
              ) : (
                <motion.div
                  key={tile.key}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: i * 0.05 }}
                  className="rounded-xl border border-border bg-background p-6 glass"
                >
                  {content}
                </motion.div>
              );
            })}
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="mt-8 grid min-w-0 grid-cols-1 gap-4 md:grid-cols-3"
      >
        {[
          {
            href: '/app/cases',
            icon: FolderOpen,
            title: 'New case',
            body: 'Group evidence under a tax type, year and authority.',
            phase: null,
          },
          {
            href: '/app/documents',
            icon: Upload,
            title: 'Upload documents',
            body: 'PDF, DOCX, XLSX, CSV, PNG and JPG up to 50 MB.',
            phase: null,
          },
          {
            href: '/app/ask',
            icon: Sparkles,
            title: 'Ask a question',
            body: 'Get an answer with citations to document and page.',
            phase: null,
          },
        ].map((action) => (
          <motion.div
            key={action.href}
            whileHover={{ y: -6 }}
            className="rounded-xl border border-border bg-background p-6 hover-lift glass transition-all duration-200"
          >
            <div className="flex items-start justify-between">
              <action.icon size={20} className="text-accent" aria-hidden="true" />
              {action.phase && <Badge>Phase {action.phase}</Badge>}
            </div>
            <h2 className="mt-3 text-sm font-semibold text-ink">{action.title}</h2>
            <p className="mt-1 text-sm text-muted">{action.body}</p>
            <span className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-accent">
              Open <ArrowRight size={13} aria-hidden="true" />
            </span>
          </motion.div>
        ))}
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="mt-8 rounded-xl border border-border bg-background glass"
      >
        <div className="flex items-center justify-between border-b border-border px-4 py-4 sm:px-6">
          <h2 className="text-sm font-semibold text-ink">Recent activity</h2>
          {isAdmin && (
            <Link
              href="/app/audit-log"
              className="text-xs font-medium text-accent underline-offset-4 hover:underline"
            >
              View audit log
            </Link>
          )}
        </div>
        <div className="divide-y divide-border">
          {loading && (
            <div className="space-y-3 px-4 py-5 sm:px-6">
              <Skeleton className="h-4 w-2/3" />
              <Skeleton className="h-4 w-1/2" />
              <Skeleton className="h-4 w-3/5" />
            </div>
          )}

          {!loading && summary && summary.recentActivity.length === 0 && (
            <div className="px-4 py-10 text-center sm:px-6">
              <p className="text-sm font-medium text-ink">No activity yet</p>
              <p className="mt-1 text-sm text-muted">
                Sign-ins, uploads and exports will appear here as your team uses TaxVault.
              </p>
            </div>
          )}

          {!loading &&
            summary?.recentActivity.map((event, i) => (
              <motion.div
                key={event.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.05 }}
                className="flex flex-col items-start gap-2 px-4 py-3.5 sm:flex-row sm:items-center sm:gap-4 sm:px-6"
              >
                <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-surface">
                  <Activity size={14} className="text-muted" aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm text-ink">{formatAction(event.action)}</p>
                  <p className="truncate text-xs text-muted">
                    {event.actor}
                    {event.entityType ? ` · ${event.entityType}` : ''}
                  </p>
                </div>
                <time className="self-end text-xs text-muted sm:shrink-0 sm:self-auto">
                  {new Date(event.createdAt).toLocaleString(undefined, {
                    month: 'short',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </time>
              </motion.div>
            ))}
        </div>
      </motion.div>

      <p className="mt-8 text-xs leading-relaxed text-muted">
        TaxVault does not give legal or tax advice. This demonstration uses synthetic data only.
      </p>
    </>
  );
}
