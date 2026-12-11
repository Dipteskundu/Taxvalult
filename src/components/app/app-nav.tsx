'use client';

/**
 * Signed-in navigation (SRS FR-WEB-03): role-based left sidebar with
 * Dashboard, Cases, Documents, Ask, Gap analysis, Notices; org admins also
 * get People and Audit log. Includes a user menu with profile and sign out.
 * Collapses into a hamburger drawer on small screens.
 */
import { forwardRef, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  Bell,
  FolderOpen,
  FileText,
  Sparkles,
  ListChecks,
  Mail,
  Users,
  ScrollText,
  UserRound,
  LogOut,
  Menu,
  X,
  ChevronDown,
} from 'lucide-react';
import { Logo } from '@/components/layout/logo';
import { Badge } from '@/components/ui/primitives';
import { useAuth } from '@/hooks/use-auth';
import type { UserRole } from '@/types';

interface NavItem {
  href: string;
  label: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
  adminOnly?: boolean;
  phase2?: boolean;
}

const navItems: NavItem[] = [
  { href: '/app', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/app/cases', label: 'Cases', icon: FolderOpen },
  { href: '/app/documents', label: 'Documents', icon: FileText },
  { href: '/app/ask', label: 'Ask', icon: Sparkles },
  { href: '/app/gap-analysis', label: 'Gap analysis', icon: ListChecks },
  { href: '/app/notices', label: 'Notices', icon: Mail },
  { href: '/app/admin/users', label: 'People', icon: Users, adminOnly: true },
  { href: '/app/audit-log', label: 'Audit log', icon: ScrollText, adminOnly: true },
];

const ADMIN_ROLES: UserRole[] = ['system_admin', 'org_admin'];

const roleLabels: Record<UserRole, string> = {
  system_admin: 'System admin',
  org_admin: 'Org admin',
  tax_manager: 'Tax manager',
  tax_analyst: 'Tax analyst',
  external_auditor: 'External auditor',
};

export function AppNav() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  const isAdmin = user ? ADMIN_ROLES.includes(user.role) : false;
  const visibleItems = navItems.filter((item) => !item.adminOnly || isAdmin);

  // Browser-tab titles for the signed-in area (client pages cannot export
  // metadata; /app is noindexed so this is UX, not SEO).
  useEffect(() => {
    const titles: Record<string, string> = {
      '/app': 'Dashboard',
      '/app/cases': 'Cases',
      '/app/documents': 'Documents',
      '/app/ask': 'Ask',
      '/app/gap-analysis': 'Gap analysis',
      '/app/notices': 'Notices',
      '/app/admin/users': 'People',
      '/app/audit-log': 'Audit log',
      '/app/profile': 'Profile',
    };
    const match =
      Object.keys(titles)
        .sort((a, b) => b.length - a.length)
        .find((key) => (key === '/app' ? pathname === '/app' : pathname.startsWith(key))) ??
      '/app';
    document.title = `${titles[match]} | TaxVault`;
  }, [pathname]);

  // Close drawer/menu on route change (adjust-during-render pattern)
  const [prevPathname, setPrevPathname] = useState(pathname);
  if (prevPathname !== pathname) {
    setPrevPathname(pathname);
    setDrawerOpen(false);
    setMenuOpen(false);
  }

  // Close the user menu on outside click / Escape
  useEffect(() => {
    if (!menuOpen) return;
    const onClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenuOpen(false);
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

  async function onLogout() {
    await logout();
    router.replace('/login');
  }

  const isActive = (href: string) =>
    href === '/app' ? pathname === '/app' : pathname.startsWith(href);

  const nav = (
    <nav aria-label="Application" className="flex flex-1 flex-col gap-1 px-3 py-4">
      {visibleItems.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          aria-current={isActive(item.href) ? 'page' : undefined}
          className={`flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium transition-colors duration-150 ${
            isActive(item.href)
              ? 'bg-accent/10 text-accent'
              : 'text-muted hover:bg-surface hover:text-ink'
          }`}
        >
          <item.icon size={17} aria-hidden="true" />
          <span className="flex-1">{item.label}</span>
        </Link>
      ))}
    </nav>
  );

  const sidebarInner = (
    <>
      <div className="flex h-16 items-center border-b border-border px-4">
        <Logo href="/app" size={26} />        <NotificationBell />
      </div>
      {nav}
      <div className="border-t border-border p-3">
        <Link
          href="/app/profile"
          className={`flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium transition-colors duration-150 ${
            isActive('/app/profile')
              ? 'bg-accent/10 text-accent'
              : 'text-muted hover:bg-surface hover:text-ink'
          }`}
        >
          <UserRound size={17} aria-hidden="true" />
          Profile
        </Link>
      </div>
    </>
  );

  return (
    <>
      {/* Top bar (mobile) */}
      <div className="sticky top-0 z-40 flex h-16 items-center justify-between gap-3 border-b border-border bg-background px-4 lg:hidden">
        <button
          type="button"
          className="inline-flex size-10 items-center justify-center rounded-md border border-border"
          aria-expanded={drawerOpen}
          aria-controls="app-drawer"
          aria-label={drawerOpen ? 'Close navigation' : 'Open navigation'}
          onClick={() => setDrawerOpen((v) => !v)}
        >
          {drawerOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
        <Logo href="/app" size={26} />        <NotificationBell />
        <UserMenu
          ref={menuRef}
          buttonRef={menuButtonRef}
          open={menuOpen}
          setOpen={setMenuOpen}
          onLogout={onLogout}
        />
      </div>

      {/* Mobile drawer */}
      {drawerOpen && (
        <div id="app-drawer" className="border-b border-border bg-background lg:hidden">
          {sidebarInner}
        </div>
      )}

      {/* Desktop sidebar */}
      <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col border-r border-border bg-background lg:flex">
        {sidebarInner}
        <div className="mt-auto border-t border-border p-3">
          <UserMenu
            ref={menuRef}
            buttonRef={menuButtonRef}
            open={menuOpen}
            setOpen={setMenuOpen}
            onLogout={onLogout}
          />
        </div>
      </aside>
    </>
  );
}

/** User menu: avatar button → name, role, profile link, sign out. */
const UserMenu = forwardRef<
  HTMLDivElement,
  {
    buttonRef: React.RefObject<HTMLButtonElement | null>;
    open: boolean;
    setOpen: (open: boolean) => void;
    onLogout: () => void;
  }
>(function UserMenu({ buttonRef, open, setOpen, onLogout }, ref) {
  const { user } = useAuth();
  if (!user) return null;

  const initials = user.name
    .split(' ')
    .map((part) => part[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  return (
    <div ref={ref} className="relative">
      <button
        ref={buttonRef}
        type="button"
        className="flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-left transition-colors duration-150 hover:bg-surface"
        aria-expanded={open}
        aria-haspopup="menu"
        onClick={() => setOpen(!open)}
      >
        <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-accent/10 text-xs font-semibold text-accent">
          {initials}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-medium text-ink">{user.name}</span>
          <span className="block truncate text-xs text-muted">{roleLabels[user.role]}</span>
        </span>
        <ChevronDown size={14} className="shrink-0 text-muted" aria-hidden="true" />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute bottom-full left-0 mb-1 w-full overflow-hidden rounded-md border border-border bg-background shadow-[0_8px_24px_-8px_rgba(10,10,10,0.18)] lg:top-full lg:mb-0 lg:mt-1"
        >
          <div className="border-b border-border px-3 py-2.5">
            <p className="truncate text-sm font-medium text-ink">{user.name}</p>
            <p className="truncate text-xs text-muted">{user.email}</p>
            <div className="mt-1.5">
              <Badge tone="accent">{roleLabels[user.role]}</Badge>
            </div>
          </div>
          <Link
            href="/app/profile"
            role="menuitem"
            className="flex items-center gap-2.5 px-3 py-2.5 text-sm text-ink transition-colors duration-150 hover:bg-surface"
          >
            <UserRound size={15} aria-hidden="true" />
            Profile settings
          </Link>
          <button
            type="button"
            role="menuitem"
            onClick={onLogout}
            className="flex w-full items-center gap-2.5 border-t border-border px-3 py-2.5 text-left text-sm text-danger transition-colors duration-150 hover:bg-surface"
          >
            <LogOut size={15} aria-hidden="true" />
            Sign out
          </button>
        </div>
      )}
    </div>
  );
});


/** Notification bell with unread count (FR-NOTIF-01). */
function NotificationBell() {
  const { user } = useAuth();
  if (!user) return null;
  const [unread, setUnread] = useState(0);
  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch('/api/v1/notifications', {
          headers: {},
          credentials: 'include',
        });
        const data = await res.json();
        setUnread(data.filter((n: any) => n.status === 'sent').length);
      } catch {
        // ignore
      }
    };
    load();
  }, [user]);
  return (
    <button
      className="relative inline-flex size-10 items-center justify-center rounded-md border border-border"
      aria-label={unread > 0 ? 'Notifications, ' + unread + ' unread' : 'Notifications'}
    >
      <Bell size={20} aria-hidden="true" />
      {unread > 0 && (
        <span className="absolute -top-1 -right-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-danger px-1.5 text-[10px] font-semibold text-white">
          {unread > 9 ? '9+' : unread}
        </span>
      )}
    </button>
  );
}

export default AppNav;
