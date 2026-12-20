'use client';

import { useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { AppNav } from '@/components/app/app-nav';
import { AppTopBar, type AppToolbarState } from '@/components/app/app-topbar';
import { useAuth } from '@/hooks/use-auth';
import { getInitialTheme, toggleTheme, type Theme } from '@/lib/theme';

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const { status } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [search, setSearch] = useState('');
  const [unread, setUnread] = useState(0);
  const [theme, setTheme] = useState<Theme>('light');
  const toggleSidebar = () => setSidebarCollapsed((v) => !v);
  const toggleAppTheme = () => {
    const next = toggleTheme(theme);
    setTheme(next);
  };

  useEffect(() => {
    const initial = getInitialTheme();
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setTheme(initial);
  }, []);

  useEffect(() => {
    if (status === 'anonymous') {
      const next = encodeURIComponent(pathname);
      router.replace(`/login?next=${next}`);
    }
  }, [status, pathname, router]);

  const toolbar: AppToolbarState = {
    search,
    onSearchChange: setSearch,
    unread,
    onUnreadChange: setUnread,
    theme,
    onToggleTheme: toggleAppTheme,
  };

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
      <AppNav collapsed={sidebarCollapsed} toolbar={toolbar} />
      <div className="flex-1 flex flex-col min-w-0">
        <AppTopBar collapsed={sidebarCollapsed} onToggleSidebar={toggleSidebar} toolbar={toolbar} />
        <main id="main" className="min-w-0 flex-1">
          <div className="mx-auto max-w-6xl px-3 py-5 sm:px-6 sm:py-6 lg:px-10 lg:py-8">{children}</div>
        </main>
      </div>
    </div>
  );
}
