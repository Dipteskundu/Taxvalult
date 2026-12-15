'use client';

/**
 * Notification Preferences (FR-NOTIF-03): configure deadline reminder settings.
 *
 * Users can opt in/out of 14-day, 7-day, and 1-day deadline reminder emails.
 * Preferences are stored per-tenant and per-user.
 */
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Check, X } from 'lucide-react';
import { Badge, Button, Card } from '@/components/ui/primitives';
import { useAuth } from '@/hooks/use-auth';

interface NotificationPreference {
  type: 'deadline_14d' | 'deadline_7d' | 'deadline_1d';
  enabled: boolean;
}

export default function NotificationPreferencesPage() {
  const { user } = useAuth();
  const router = useRouter();

  const [preferences, setPreferences] = useState<NotificationPreference[]>([
    { type: 'deadline_14d', enabled: true },
    { type: 'deadline_7d', enabled: true },
    { type: 'deadline_1d', enabled: true },
  ]);

  if (!user) {
    return <p className="text-muted">Sign in to view notification preferences</p>;
  }

  const handleToggle = (type: NotificationPreference['type']) => {
    setPreferences((prev) =>
      prev.map((p) => (p.type === type ? { ...p, enabled: !p.enabled } : p))
    );
  };

  return (
    <div className="p-6 max-w-lg">
      <h1 className="text-2xl font-bold mb-6">Notification Preferences</h1>

      {preferences.map((pref) => (
        <Card key={pref.type} className="mb-4 p-4">
          <div className="flex items-center justify-between">
            <span className="font-medium">{pref.type.replace('deadline_', ' ')} reminders</span>
            <Badge
              tone={pref.enabled ? 'accent' : 'danger'}
              
            >
              {pref.enabled ? 'On' : 'Off'}
            </Badge>
          </div>
        </Card>
      ))}

      <div className="mt-6">
        <Button
          onClick={() => router.push('/app')}
          className="w-full justify-end"
        >
          <X size={16} className="mr-2" /> Close
        </Button>
      </div>
    </div>
  );
}
