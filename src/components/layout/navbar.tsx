'use client';

/**
 * Public navbar (SRS FR-WEB-02): logo, Home / Features / How it works /
 * Security anchors, About, Contact, Login link, primary Get Started button.
 * Sticky on scroll, highlights the current page, collapses into a
 * keyboard-accessible hamburger menu on small screens.
 */
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X } from 'lucide-react';
import { Logo } from './logo';
import { navLinks } from '@/config/site';
import { Button } from '@/components/ui/primitives';

export function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const firstLinkRef = useRef<HTMLAnchorElement>(null);

  // Close the menu when the route changes (adjust-during-render pattern)
  const [prevPathname, setPrevPathname] = useState(pathname);
  if (prevPathname !== pathname) {
    setPrevPathname(pathname);
    setOpen(false);
  }

  // Sticky background appears after a little scroll
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Focus first link when the menu opens; Escape closes and restores focus
  useEffect(() => {
    if (open) {
      firstLinkRef.current?.focus();
      const onKey = (e: KeyboardEvent) => {
        if (e.key === 'Escape') {
          setOpen(false);
          menuButtonRef.current?.focus();
        }
      };
      document.addEventListener('keydown', onKey);
      return () => document.removeEventListener('keydown', onKey);
    }
  }, [open]);

  const isActive = (href: string) =>
    href.startsWith('/#') ? pathname === '/' && false : pathname === href;

  return (
    <header
      className={`sticky top-0 z-50 border-b transition-colors duration-150 ${
        scrolled || open ? 'border-border bg-background/95 backdrop-blur-sm' : 'border-transparent bg-background'
      }`}
    >
      <div className="container-page flex h-16 items-center justify-between gap-4">
        <Logo />

        {/* Desktop nav */}
        <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`rounded-md px-3 py-2 text-sm font-medium transition-colors duration-150 ${
                isActive(link.href)
                  ? 'text-accent'
                  : 'text-muted hover:bg-surface hover:text-ink'
              }`}
              aria-current={isActive(link.href) ? 'page' : undefined}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-2 lg:flex">
          <Link
            href="/login"
            className="rounded-md px-3.5 py-2 text-sm font-medium text-muted transition-colors duration-150 hover:bg-surface hover:text-ink"
          >
            Login
          </Link>
          <Link href="/register">
            <Button size="sm">Get Started</Button>
          </Link>
        </div>

        {/* Hamburger (keyboard accessible: button, Escape to close) */}
        <button
          ref={menuButtonRef}
          type="button"
          className="inline-flex size-10 items-center justify-center rounded-md border border-border text-ink lg:hidden"
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? 'Close menu' : 'Open menu'}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {/* Mobile menu */}
      {open && (
        <nav
          id="mobile-menu"
          aria-label="Mobile"
          className="border-t border-border bg-background lg:hidden"
        >
          <div className="container-page flex flex-col gap-1 py-4">
            {navLinks.map((link, i) => (
              <Link
                key={link.href}
                ref={i === 0 ? firstLinkRef : undefined}
                href={link.href}
                className="rounded-md px-3 py-2.5 text-sm font-medium text-ink transition-colors duration-150 hover:bg-surface"
              >
                {link.label}
              </Link>
            ))}
            <hr className="my-2 border-border" />
            <Link
              href="/login"
              className="rounded-md px-3 py-2.5 text-sm font-medium text-ink transition-colors duration-150 hover:bg-surface"
            >
              Login
            </Link>
            <Link href="/register" className="mt-1">
              <Button className="w-full">Get Started</Button>
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
}
