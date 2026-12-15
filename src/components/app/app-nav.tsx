'use client';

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

export function AppNav({ collapsed = false }: { collapsed?: boolean }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [sidebarMenuOpen, setSidebarMenuOpen] = useState(false);
  const mobileMenuRef = useRef<HTMLDivElement>(null);
  const sidebarMenuRef = useRef<HTMLDivElement>(null);
  const mobileMenuButtonRef = useRef<HTMLButtonElement>(null);
  const sidebarMenuButtonRef = useRef<HTMLButtonElement>(null);

  const isAdmin = user ? ADMIN_ROLES.includes(user.role) : false;
  const visibleItems = navItems.filter((item) => !item.adminOnly || isAdmin);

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

  const [prevPathname, setPrevPathname] = useState(pathname);
  if (prevPathname !== pathname) {
    setPrevPathname(pathname);
    setDrawerOpen(false);
    setMobileMenuOpen(false);
    setSidebarMenuOpen(false);
  }

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onClick = (e: MouseEvent) => {
      if (mobileMenuRef.current && !mobileMenuRef.current.contains(e.target as Node)) {
        setMobileMenuOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileMenuOpen(false);
        mobileMenuButtonRef.current?.focus();
      }
    };
    document.addEventListener('mousedown', onClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onClick);
      document.removeEventListener('keydown', onKey);
    };
  }, [mobileMenuOpen]);

  useEffect(() => {
    if (!sidebarMenuOpen) return;
    const onClick = (e: MouseEvent) => {
      if (sidebarMenuRef.current && !sidebarMenuRef.current.contains(e.target as Node)) {
        setSidebarMenuOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSidebarMenuOpen(false);
        sidebarMenuButtonRef.current?.focus();
      }
    };
    document.addEventListener('mousedown', onClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onClick);
      document.removeEventListener('keydown', onKey);
    };
  }, [sidebarMenuOpen]);

  async function onLogout() {
    await logout();
    router.replace('/login');
  }

  const isActive = (href: string) =>
    href === '/app' ? pathname === '/app' : pathname.startsWith(href);

  // Desktop sidebar navigation collapses to icons while the brand stays in its header.
  const condensedNav = (
    <nav aria-label="Application" className="flex flex-1 flex-col gap-1 px-1 py-4">
      {visibleItems.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          aria-current={isActive(item.href) ? 'page' : undefined}
          className={`flex flex-col items-center justify-center gap-1.5 rounded-xl px-1 py-2 transition-colors duration-200 ${
            isActive(item.href)
              ? 'bg-accent/10 text-accent border border-accent/20'
              : 'text-muted hover:bg-surface hover:text-ink'
          }`}
          aria-label={item.label}
        >
          <item.icon size={16} aria-hidden="true" />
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
          key={item.href}
          href={item.href}
          aria-current={isActive(item.href) ? 'page' : undefined}
          className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors duration-200 ${
            isActive(item.href)
              ? 'bg-accent/10 text-accent border border-accent/20'
              : 'text-muted hover:bg-surface hover:text-ink'
          }`}
        >
          <item.icon size={17} aria-hidden="true" />
          <span className="flex-1">{item.label}</span>
        </Link>
      ))}
    </nav>
  );

  const condensedProfile = (
    <div className="border-t border-border p-2 flex items-center justify-center">
      <Link
        href="/app/profile"
        className={`inline-flex size-10 items-center justify-center rounded-lg transition-colors duration-200 ${
          isActive('/app/profile')
            ? 'bg-accent/10 text-accent border border-accent/20'
            : 'text-muted hover:bg-surface hover:text-ink'
        }`}
        aria-label="Profile"
      >
        <UserRound size={17} aria-hidden="true" />
      </Link>
    </div>
  );

  const expandedProfile = (
    <Link
      href="/app/profile"
      className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors duration-200 ${
        isActive('/app/profile')
          ? 'bg-accent/10 text-accent border border-accent/20'
          : 'text-muted hover:bg-surface hover:text-ink'
      }`}
    >
      <UserRound size={17} aria-hidden="true" />
      Profile
    </Link>
  );

  // Mobile drawer — always full content
  const drawerSidebar = (
    <>
      {condensedNav}
      <div className="border-t border-border p-3">{expandedProfile}</div>
    </>
  );

  // Desktop aside — nav and profile controls adapt to the collapsed width.
  const desktopSidebar = (
    <>
      {collapsed ? condensedNav : expandedNav}
      <div className="border-t border-border p-3">
        {collapsed ? condensedProfile : expandedProfile}
      </div>
    </>
  );

  return (
    <>
      <div className="sticky top-0 z-50 flex h-16 items-center justify-between gap-3 border-b border-border bg-surface/90 px-3 backdrop-blur-xl sm:px-4 lg:hidden">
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
          ref={mobileMenuRef}
          buttonRef={mobileMenuButtonRef}
          open={mobileMenuOpen}
          setOpen={setMobileMenuOpen}
          onLogout={onLogout}
          compact
        />
      </div>

      {drawerOpen && (
        <div
          id="app-drawer"
          className="relative z-50 max-h-[calc(100dvh-4rem)] overflow-y-auto border-b border-border bg-surface/90 backdrop-blur-xl lg:hidden"
        >
          {drawerSidebar}
        </div>
      )}

      <aside
        className={`sticky top-0 hidden h-screen shrink-0 flex-col border-r border-border bg-surface/90 backdrop-blur-xl lg:flex transition-all duration-300 ${
          collapsed ? 'w-16' : 'w-60'
        }`}
      >
        <div
          className={`flex h-16 shrink-0 items-center border-b border-border ${
            collapsed ? 'justify-center px-2' : 'px-5'
          }`}
        >
          <Logo
            href="/app"
            size={26}
            className={collapsed ? '[&>span>span]:hidden' : ''}
          />
        </div>
        {desktopSidebar}
        <div className="mt-auto border-t border-border p-3">
          <UserMenu
            ref={sidebarMenuRef}
            buttonRef={sidebarMenuButtonRef}
            open={sidebarMenuOpen}
            setOpen={setSidebarMenuOpen}
            onLogout={onLogout}
            collapsed={collapsed}
          />
        </div>
      </aside>
    </>
  );
}

const UserMenu = forwardRef<
  HTMLDivElement,
  {
    buttonRef: React.RefObject<HTMLButtonElement | null>;
    open: boolean;
    setOpen: (open: boolean) => void;
    onLogout: () => void;
    collapsed?: boolean;
    compact?: boolean;
  }
>(function UserMenu({ buttonRef, open, setOpen, onLogout, collapsed = false, compact = false }, ref) {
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
        className={`flex items-center rounded-xl text-left transition-colors duration-150 hover:bg-surface ${
          collapsed || compact
            ? 'size-10 justify-center sm:h-auto sm:w-auto sm:justify-start sm:gap-2.5 sm:px-2.5 sm:py-2'
            : 'w-full gap-2.5 px-2.5 py-2'
        }`}
        aria-label={collapsed || compact ? `${user.name}, open account menu` : undefined}
        aria-expanded={open}
        aria-haspopup="menu"
        onClick={() => setOpen(!open)}
      >
        <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-accent/10 text-xs font-semibold text-accent">
          {initials}
        </span>
        {!collapsed && (
          <>
            <span className={`min-w-0 flex-1 ${compact ? 'hidden sm:block' : ''}`}>
              <span className="block truncate text-sm font-medium text-ink">{user.name}</span>
              <span className="block truncate text-xs text-muted">{roleLabels[user.role]}</span>
            </span>
            <ChevronDown
              size={14}
              className={`shrink-0 text-muted ${compact ? 'hidden sm:block' : ''}`}
              aria-hidden="true"
            />
          </>
        )}
      </button>

      {open && (
        <div
          role="menu"
          className={`absolute z-50 overflow-hidden rounded-xl border border-border bg-white text-left shadow-[0_8px_24px_-8px_rgba(10,10,10,0.18)] dark:bg-slate-900 ${
            collapsed
              ? 'bottom-0 left-full ml-2 w-64'
              : 'right-0 top-full mt-2 w-64 lg:bottom-full lg:left-0 lg:right-auto lg:top-auto lg:mb-2 lg:mt-0 lg:w-full'
          }`}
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
            className="flex items-center gap-2.5 px-3 py-2.5 text-sm text-ink transition-colors duration-150 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <UserRound size={15} aria-hidden="true" />
            Profile settings
          </Link>
          <button
            type="button"
            role="menuitem"
            onClick={onLogout}
            className="flex w-full items-center gap-2.5 border-t border-border px-3 py-2.5 text-left text-sm text-danger transition-colors duration-150 hover:bg-slate-100 dark:hover:bg-slate-800"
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
