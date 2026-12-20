'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { ChevronDown, LayoutDashboard, LogOut, Menu, User, X } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Logo } from './logo';
import { navLinks } from '@/config/site';
import { Button } from '@/components/ui/primitives';
import { ThemeToggle } from '@/components/ui/theme-toggle';
import { useAuth } from '@/hooks/use-auth';

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const prefersReducedMotion = useReducedMotion();
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const firstLinkRef = useRef<HTMLAnchorElement>(null);
  const mobileMenuRef = useRef<HTMLDivElement>(null);
  const profileTriggerRef = useRef<HTMLButtonElement>(null);
  const profileMenuRef = useRef<HTMLDivElement>(null);
  const [prevPathname, setPrevPathname] = useState(pathname);

  if (prevPathname !== pathname) {
    setPrevPathname(pathname);
    setMobileOpen(false);
    setProfileOpen(false);
  }

  const initials = user
    ? user.name
        .split(' ')
        .map((part) => part[0])
        .join('')
        .toUpperCase()
        .slice(0, 2)
    : '';

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;

    const menu = mobileMenuRef.current;
    if (!menu) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const getFocusableElements = () =>
      Array.from(
        menu.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), input:not([disabled])'),
      );
    firstLinkRef.current?.focus();

    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMobileOpen(false);
        menuButtonRef.current?.focus();
        return;
      }

      if (event.key !== 'Tab') return;

      const focusable = getFocusableElements();
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (!first || !last) {
        event.preventDefault();
        return;
      }

      if (!menu.contains(document.activeElement)) {
        event.preventDefault();
        (event.shiftKey ? last : first).focus();
      } else if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    const onResize = () => {
      if (window.matchMedia('(min-width: 64rem)').matches) {
        setMobileOpen(false);
      }
    };

    document.addEventListener('keydown', onKey);
    window.addEventListener('resize', onResize);
    return () => {
      document.removeEventListener('keydown', onKey);
      window.removeEventListener('resize', onResize);
      document.body.style.overflow = previousOverflow;
    };
  }, [mobileOpen]);

  useEffect(() => {
    if (!profileOpen) return;

    const onPointerDown = (event: MouseEvent) => {
      if (profileMenuRef.current && !profileMenuRef.current.contains(event.target as Node)) {
        setProfileOpen(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setProfileOpen(false);
        profileTriggerRef.current?.focus();
      }
    };

    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [profileOpen]);

  const isActive = (href: string) => !href.startsWith('/#') && pathname === href;

  const handleLogout = async () => {
    await logout();
    router.replace('/login');
  };

  return (
    <>
      <header
        className={`sticky top-0 z-50 border-b transition-all duration-200 ${
          scrolled || mobileOpen || profileOpen
            ? 'border-border/80 bg-background/90 shadow-sm backdrop-blur-xl'
            : 'border-transparent bg-background'
        }`}
      >
        <div className="container-page grid h-[4.75rem] grid-cols-[1fr_auto_1fr] items-center gap-3 sm:gap-5">
          <Logo size={36} className="shrink-0" />

          <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`rounded-xl px-4 py-2 text-sm font-medium transition-colors duration-150 ${
                  isActive(link.href)
                    ? 'bg-accent-light text-accent'
                    : 'text-muted hover:bg-surface hover:text-ink'
                }`}
                aria-current={isActive(link.href) ? 'page' : undefined}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="col-start-3 flex min-w-0 items-center justify-self-end">
            {user ? (
              <>
                <div className="hidden lg:block">
                  <ThemeToggle />
                </div>
                <div ref={profileMenuRef} className="relative hidden min-w-0 lg:block">
                  <button
                    ref={profileTriggerRef}
                    id="public-profile-trigger"
                    type="button"
                    aria-expanded={profileOpen}
                    aria-haspopup="menu"
                    aria-controls="public-profile-menu"
                    aria-label={`User menu for ${user.name}`}
                    onClick={() => setProfileOpen((value) => !value)}
                    className="group inline-flex max-w-[15rem] items-center gap-2 rounded-full border border-border bg-surface px-2 py-1.5 shadow-sm transition duration-200 hover:border-accent/40 hover:bg-surface/80"
                  >
                    <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-accent text-xs font-semibold text-white shadow-sm">
                      {initials}
                    </span>
                    <span className="hidden min-w-0 max-w-32 truncate text-sm font-medium text-ink sm:block">
                      {user.name}
                    </span>
                    <ChevronDown
                      size={15}
                      className={`mr-1 shrink-0 text-muted transition-transform duration-200 group-hover:text-accent ${
                        profileOpen ? 'rotate-180' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>

                  <AnimatePresence>
                    {profileOpen && (
                      <motion.div
                        id="public-profile-menu"
                        role="menu"
                        aria-labelledby="public-profile-trigger"
                        className="glass absolute right-0 top-full z-[60] mt-3 w-72 max-w-[calc(100vw-2rem)] overflow-hidden rounded-2xl border border-border bg-background/95 shadow-xl backdrop-blur-xl"
                        initial={{ opacity: 0, y: -8, scale: 0.98 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -8, scale: 0.98 }}
                        transition={{ duration: prefersReducedMotion ? 0 : 0.18, ease: 'easeOut' }}
                      >
                        <div className="border-b border-border/70 px-4 py-4">
                          <div className="flex min-w-0 items-center gap-3">
                            <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-accent text-sm font-semibold text-white">
                              {initials}
                            </span>
                            <div className="min-w-0">
                              <p className="truncate text-sm font-semibold text-ink">{user.name}</p>
                              <p className="truncate text-xs text-muted">{user.email}</p>
                            </div>
                          </div>
                          <p className="mt-3 truncate text-xs text-muted">{user.tenantName}</p>
                        </div>
                        <nav className="space-y-1 p-2" aria-label="Account">
                          <Link
                            href="/app"
                            role="menuitem"
                            className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-ink transition-colors hover:bg-accent-light hover:text-accent"
                            onClick={() => setProfileOpen(false)}
                          >
                            <LayoutDashboard size={16} className="shrink-0 text-muted" aria-hidden="true" />
                            Dashboard
                          </Link>
                          <Link
                            href="/app/profile"
                            role="menuitem"
                            className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-ink transition-colors hover:bg-accent-light hover:text-accent"
                            onClick={() => setProfileOpen(false)}
                          >
                            <User size={16} className="shrink-0 text-muted" aria-hidden="true" />
                            Profile
                          </Link>
                          <button
                            type="button"
                            role="menuitem"
                            onClick={handleLogout}
                            className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-danger transition-colors hover:bg-danger/10"
                          >
                            <LogOut size={16} className="shrink-0" aria-hidden="true" />
                            Sign out
                          </button>
                        </nav>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </>
            ) : (
              <div className="hidden items-center gap-2 lg:flex">
                <Link
                  href="/login"
                  className="rounded-xl px-3.5 py-2 text-sm font-medium text-muted transition-colors duration-150 hover:bg-surface hover:text-ink"
                >
                  Login
                </Link>
                <Link href="/register">
                  <Button size="sm">Get Started</Button>
                </Link>
                <ThemeToggle />
              </div>
            )}

            <button
              ref={menuButtonRef}
              type="button"
              className="inline-flex size-10 items-center justify-center rounded-xl border border-border bg-surface text-ink shadow-sm transition-colors hover:border-accent/40 hover:text-accent lg:hidden"
              aria-expanded={mobileOpen}
              aria-controls="mobile-menu"
              aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
              onClick={() => setMobileOpen((value) => !value)}
            >
              {mobileOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {mobileOpen && (
          <motion.button
            key="public-menu-backdrop"
            type="button"
            className="fixed inset-0 z-40 bg-slate-950/35 backdrop-blur-[2px] lg:hidden"
            aria-hidden="true"
            tabIndex={-1}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.18, ease: 'easeOut' }}
            onClick={() => {
              setMobileOpen(false);
              menuButtonRef.current?.focus();
            }}
          />
        )}

        {mobileOpen && (
          <motion.div
            ref={mobileMenuRef}
            id="mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Site navigation"
            className="fixed inset-x-3 top-[4.75rem] z-50 max-h-[calc(100dvh-5.5rem)] overflow-y-auto rounded-2xl border border-border bg-background/95 shadow-2xl backdrop-blur-xl lg:hidden"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.18, ease: 'easeOut' }}
          >
            <nav aria-label="Mobile" className="flex flex-col gap-1 px-4 py-4">
              {navLinks.map((link, index) => (
                <Link
                  key={link.href}
                  ref={index === 0 ? firstLinkRef : undefined}
                  href={link.href}
                  aria-current={isActive(link.href) ? 'page' : undefined}
                  className={`rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                    isActive(link.href) ? 'bg-accent-light text-accent' : 'text-ink hover:bg-surface'
                  }`}
                  onClick={() => setMobileOpen(false)}
                >
                  {link.label}
                </Link>
              ))}

              <hr className="my-2 border-border" />

              {user ? (
                <>
                  <div className="mb-2 flex min-w-0 items-center gap-3 rounded-xl border border-border/70 bg-surface/70 p-3">
                    <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-accent text-sm font-semibold text-white">
                      {initials}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-ink">{user.name}</p>
                      <p className="truncate text-xs text-muted">{user.email}</p>
                    </div>
                  </div>
                  <Link
                    href="/app"
                    className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-ink transition-colors hover:bg-surface hover:text-accent"
                    onClick={() => setMobileOpen(false)}
                  >
                    <LayoutDashboard size={16} className="shrink-0 text-muted" aria-hidden="true" />
                    Dashboard
                  </Link>
                  <Link
                    href="/app/profile"
                    className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-ink transition-colors hover:bg-surface hover:text-accent"
                    onClick={() => setMobileOpen(false)}
                  >
                    <User size={16} className="shrink-0 text-muted" aria-hidden="true" />
                    Profile
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-danger transition-colors hover:bg-danger/10"
                  >
                    <LogOut size={16} className="shrink-0" aria-hidden="true" />
                    Sign out
                  </button>
                </>
              ) : (
                <>
                  <Link
                    href="/login"
                    className="rounded-xl px-3 py-2.5 text-sm font-medium text-ink transition-colors hover:bg-surface"
                    onClick={() => setMobileOpen(false)}
                  >
                    Login
                  </Link>
                  <Link href="/register" onClick={() => setMobileOpen(false)}>
                    <Button className="w-full">Get Started</Button>
                  </Link>
                </>
              )}

              <div className="mt-2 border-t border-border pt-3">
                <ThemeToggle />
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
