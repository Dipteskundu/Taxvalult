'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Badge, Button, Card, EmptyState } from '@/components/ui/primitives';
import { useAuth } from '@/hooks/use-auth';
import { motion } from 'framer-motion';

interface Notification {
  id: string;
  type: 'deadline_14d' | 'deadline_7d' | 'deadline_1d' | 'system';
  title: string;
  message: string;
  status: 'sent' | 'read' | 'failed';
  createdAt: string;
}

export default function NotificationsPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [filter, setFilter] = useState<'all' | 'unread' | 'read'>('all');

  useEffect(() => {
    if (!user) return;
    const load = async () => {
      try {
        const res = await fetch('/api/v1/notifications', { credentials: 'include' });
        const data = (await res.json()) as Notification[];
        setNotifications(data);
      } catch {
        // ignore
      }
    };
    load();
  }, [user]);

  const statusLabel = (s: string) => {
    if (s === 'sent') return 'Sent';
    if (s === 'read') return 'Read';
    return 'Failed';
  };

  const displayed = filter === 'all'
    ? notifications
    : notifications.filter((n) => n.status === (filter === 'unread' ? 'sent' : 'read'));

  if (!user) {
    return <p className="text-muted">Sign in to view notifications</p>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="w-full max-w-2xl p-0 sm:p-6"
    >
      <h1 className="mb-4 text-xl font-bold">Notifications</h1>

      <div className="mb-4 flex flex-wrap gap-2">
        <Button
          onClick={() => setFilter('all')}
          className={filter === 'all' ? 'border-b border-accent text-accent' : 'border-b'}
        >
          All
        </Button>
        <Button
          onClick={() => setFilter('unread')}
          className={filter === 'unread' ? 'border-b border-accent text-accent' : 'border-b'}
        >
          Unread {notifications.filter((n) => n.status === 'sent').length}
        </Button>
        <Button
          onClick={() => setFilter('read')}
          className={filter === 'read' ? 'border-b border-accent text-accent' : 'border-b'}
        >
          Read {notifications.filter((n) => n.status !== 'sent').length}
        </Button>
      </div>

      {displayed.length === 0
        ? <EmptyState
            title="No notifications"
            description={filter === 'unread' ? 'No unread notifications' : 'No read notifications'}
          />
        : (
          <Card className="glass hover-lift p-3 sm:p-4">
            <div className="space-y-3 lg:hidden">
              {displayed.map((n) => (
                <article key={n.id} className="rounded-lg border border-border bg-background p-3">
                  <div className="flex items-start justify-between gap-3">
                    <Link
                      href={`/app/notifications/${n.id}/read`}
                      className="min-w-0 break-words text-sm font-medium text-ink hover:text-accent"
                    >
                      {n.title}
                    </Link>
                    <Badge
                      tone={n.status === 'sent' ? 'accent' : n.status === 'read' ? 'success' : 'danger'}
                    >
                      {statusLabel(n.status)}
                    </Badge>
                  </div>
                  <p className="mt-2 text-xs capitalize text-muted">
                    {n.type.replace('deadline_', ' ').replace('_', ' ')}
                  </p>
                  <p className="mt-1 break-words text-sm text-ink">{n.message}</p>
                  <time className="mt-2 block text-xs text-muted">
                    {new Date(n.createdAt).toLocaleDateString()}
                  </time>
                </article>
              ))}
            </div>
            <div className="hidden overflow-x-auto lg:block">
              <table className="w-full border border-border">
                <thead>
                  <tr className="border-b border-border bg-surface/50">
                    <th className="text-left py-2 text-sm font-medium text-muted">Type</th>
                    <th className="text-left py-2 text-sm font-medium text-muted">Title</th>
                    <th className="text-left py-2 text-sm font-medium text-muted">Status</th>
                    <th className="text-right py-2 text-sm font-medium text-muted">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {displayed.map((n) => (
                    <tr key={n.id} className="transition-colors duration-150 hover:bg-surface/60">
                      <td className="py-2 text-sm">
                        {n.type.replace('deadline_', ' ').replace('_', ' ')}
                      </td>
                      <td className="py-2 text-sm">
                        <Link
                          href={`/app/notifications/${n.id}/read`}
                          className="text-ink hover:text-accent transition-colors"
                        >
                          {n.title}
                        </Link>
                      </td>
                      <td className="py-2 text-sm">
                        <Badge
                          tone={n.status === 'sent' ? 'accent' : n.status === 'read' ? 'success' : 'danger'}
                        >
                          {statusLabel(n.status)}
                        </Badge>
                      </td>
                      <td className="py-2 text-sm text-muted">
                        {new Date(n.createdAt).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        )}

      <div className="mt-6">
        <Button
          onClick={() => router.push('/app')}
          className="btn-press w-full sm:w-auto"
        >
          Back to dashboard
        </Button>
      </div>
    </motion.div>
  );
}
