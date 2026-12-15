'use client';

import { useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { AppNav } from '@/components/app/app-nav';
import { AppTopBar } from '@/components/app/app-topbar';
import { useAuth } from '@/hooks/use-auth';

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const { status } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const toggleSidebar = () => setSidebarCollapsed((v) => !v);

  useEffect(() => {
    if (status === 'anonymous') {
      const next = encodeURIComponent(pathname);
      router.replace(`/login?next=${next}`);
    }
  }, [status, pathname, router]);

  if (status === 'loading') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-surface">
        <div className="flex flex-col items-center gap-3">
          <Loader2 size={26} className="animate-spin text-accent" aria-hidden="true" />
          <p className="text-sm text-muted">Restoring your session…</p>
        </div>
      </div>
    );
  }

  if (status === 'anonymous') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-surface">
        <p className="text-sm text-muted">Redirecting to sign in…</p>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-background lg:flex-row">
      <AppNav collapsed={sidebarCollapsed} />
      <div className="flex-1 flex flex-col min-w-0">
        <AppTopBar collapsed={sidebarCollapsed} onToggleSidebar={toggleSidebar} />
        <main id="main" className="min-w-0 flex-1">
          <div className="mx-auto max-w-6xl px-3 py-5 sm:px-6 sm:py-6 lg:px-10 lg:py-8">{children}</div>
        </main>
      </div>
    </div>
  );
}
