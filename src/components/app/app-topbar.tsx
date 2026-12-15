'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ChevronLeft, ChevronRight, Search, Bell, Moon, Sun, UserRound, LogOut, ChevronDown } from 'lucide-react';
import { Input } from '@/components/ui/primitives';
import { useAuth } from '@/hooks/use-auth';
import { getInitialTheme, toggleTheme, type Theme } from '@/lib/theme';

export function AppTopBar({ collapsed = false, onToggleSidebar }: { collapsed?: boolean; onToggleSidebar: () => void }) {
  const { user, logout } = useAuth();
  const router = useRouter();
  const [theme, setThemeState] = useState<Theme>('light');
  const [menuOpen, setMenuOpen] = useState(false);
  const [unread, setUnread] = useState(0);
  const [search, setSearch] = useState('');
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const profileMenuRef = useRef<HTMLDivElement>(null);

  const sidebarIcon = collapsed ? <ChevronRight size={16} aria-hidden="true" /> : <ChevronLeft size={16} aria-hidden="true" />;

  useEffect(() => {
    const initial = getInitialTheme();
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setThemeState(initial);
  }, []);

  const handleThemeToggle = () => {
    const next = toggleTheme(theme);
    setThemeState(next);
  };

  useEffect(() => {
    if (!user) return;
    const load = async () => {
      try {
        const res = await fetch('/api/v1/notifications', { credentials: 'include' });
        const data = await res.json();
        setUnread(Array.isArray(data) ? data.filter((n: { status: string }) => n.status === 'sent').length : 0);
      } catch {
        // ignore
      }
    };
    load();
  }, [user]);

  const handleLogout = async () => {
    await logout();
    router.replace('/login');
  };

  useEffect(() => {
    if (!menuOpen) return;
    const onClick = (e: MouseEvent) => {
      if (profileMenuRef.current && !profileMenuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMenuOpen(false);
        menuButtonRef.current?.focus();
      }
    };
    document.addEventListener('mousedown', onClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onClick);
      document.removeEventListener('keydown', onKey);
    };
  }, [menuOpen]);

  const initials = user?.name
    .split(' ')
    .map((part) => part[0])
    .slice(0, 2)
    .join('')
    .toUpperCase() ?? 'TV';

  return (
    <div className="relative z-40 flex h-14 items-center justify-between gap-2 border-b border-border bg-surface/90 px-3 backdrop-blur-xl sm:px-4 lg:sticky lg:top-0 lg:z-50 lg:h-16 lg:gap-3">
      <button
        type="button"
        onClick={onToggleSidebar}
        className="hidden size-10 shrink-0 items-center justify-center rounded-md border border-border lg:inline-flex"
        aria-label="Toggle sidebar"
      >
        {sidebarIcon}
      </button>
      <div className="relative min-w-0 max-w-2xl flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" aria-hidden="true" />
          <Input
            id="topbar-search"
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search cases, documents…"
            aria-label="Search"
            className="h-10 w-full pl-9 pr-4 rounded-md border border-border text-sm focus:border-accent focus:ring-1 focus:ring-accent"
          />
      </div>

      <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
        <button
          type="button"
          className="relative inline-flex size-10 items-center justify-center rounded-md border border-border"
          aria-label={unread > 0 ? `Notifications, ${unread} unread` : 'Notifications'}
        >
          <Bell size={20} aria-hidden="true" />
          {unread > 0 && (
            <span className="absolute -top-1 -right-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-danger px-1.5 text-[10px] font-semibold text-white">
              {unread > 9 ? '9+' : unread}
            </span>
          )}
        </button>
        <button
          type="button"
          className="theme-toggle rounded-full border border-border bg-surface text-ink"
          onClick={handleThemeToggle}
          aria-label={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
        >
          {theme === 'light' ? (
            <Moon size={16} className="text-accent" aria-hidden="true" />
          ) : (
            <Sun size={16} className="text-accent" aria-hidden="true" />
          )}
        </button>
        <div ref={profileMenuRef} className="relative hidden lg:block">
          <button
            ref={menuButtonRef}
            type="button"
            aria-expanded={menuOpen}
            aria-haspopup="menu"
            aria-controls="topbar-profile-menu"
            onClick={() => setMenuOpen((v) => !v)}
            className="flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-left transition-colors duration-150 hover:bg-surface"
          >
            <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-accent/10 text-xs font-semibold text-accent">
              {initials}
            </span>
            <ChevronDown size={14} className="shrink-0 text-muted" aria-hidden="true" />
          </button>
          {menuOpen && (
            <div
              id="topbar-profile-menu"
              role="menu"
              className="absolute right-0 top-full z-50 mt-2 w-64 overflow-hidden rounded-xl border border-border bg-white text-left shadow-[0_8px_24px_-8px_rgba(10,10,10,0.18)] dark:bg-slate-900"
            >
              <div className="border-b border-border px-3 py-2.5">
                <p className="truncate text-sm font-medium text-ink">{user?.name}</p>
                <p className="truncate text-xs text-muted">{user?.email}</p>
              </div>
              <Link
                href="/app/profile"
                role="menuitem"
                className="flex items-center gap-2.5 px-3 py-2.5 text-sm text-ink transition-colors duration-150 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <UserRound size={15} aria-hidden="true" />
                Profile settings
              </Link>
              <button
                type="button"
                role="menuitem"
                onClick={handleLogout}
                className="flex w-full items-center gap-2.5 border-t border-border px-3 py-2.5 text-left text-sm text-danger transition-colors duration-150 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <LogOut size={15} aria-hidden="true" />
                Sign out
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
