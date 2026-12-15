'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Mail } from 'lucide-react';
import { Badge, Button, Card, EmptyState } from '@/components/ui/primitives';
import { useAuth } from '@/hooks/use-auth';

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
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    if (!user) return;
    const load = async () => {
      try {
        const res = await fetch('/api/v1/notifications', { credentials: 'include' });
        const data = await res.json();
        setNotifications(data);
        setUnreadCount(data.filter((n: any) => n.status === 'sent').length);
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
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Notifications</h1>

      <div className="flex gap-2 mb-4">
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
          <Card className="p-4">
            <div className="overflow-x-auto">
              <table className="w-full border border-border">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left py-2 text-sm font-medium text-muted">Type</th>
                    <th className="text-left py-2 text-sm font-medium text-muted">Title</th>
                    <th className="text-left py-2 text-sm font-medium text-muted">Status</th>
                    <th className="text-right py-2 text-sm font-medium text-muted">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {displayed.map((n) => (
                    <tr key={n.id} className="border-b border-border hover:bg-surface">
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
          onClick={() => router.push('/api/v1/notifications')}
          className="justify-end"
        >
          View API data
        </Button>
      </div>
    </div>
  );
}
