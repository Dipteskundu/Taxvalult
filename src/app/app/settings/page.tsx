'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { X } from 'lucide-react';
import { Badge, Button, Card } from '@/components/ui/primitives';
import { useAuth } from '@/hooks/use-auth';
import { motion } from 'framer-motion';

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
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="w-full max-w-lg p-0 sm:p-6"
    >
      <h1 className="mb-6 text-xl font-bold">Notification preferences</h1>
      <p className="mt-1 mb-8 text-sm text-muted">Toggle reminders for upcoming tax deadlines.</p>

      {preferences.map((pref) => (
        <Card key={pref.type} className="glass hover-lift mb-4 p-4 sm:p-6">
          <div
            className="flex items-center justify-between gap-3 btn-press"
            onClick={() => handleToggle(pref.type)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                handleToggle(pref.type);
              }
            }}
          >
            <span className="font-medium">{pref.type.replace('deadline_', ' ')} reminders</span>
            <Badge tone={pref.enabled ? 'accent' : 'danger'}>
              {pref.enabled ? 'On' : 'Off'}
            </Badge>
          </div>
        </Card>
      ))}

      <div className="mt-6">
        <Button
          onClick={() => router.push('/app')}
          className="btn-press w-full sm:w-auto"
        >
          <X size={16} className="mr-2" /> Back to dashboard
        </Button>
      </div>
    </motion.div>
  );
}
