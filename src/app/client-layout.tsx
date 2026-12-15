'use client';

import { useEffect } from 'react';
import { AuthProvider } from '@/hooks/use-auth';
import { ToastProvider } from '@/components/ui/primitives';

/**
 * Sets the persisted theme on <html> before React hydrates, preventing
 * a flash of the wrong theme on first paint.
 */
function ThemeInitializer() {
  useEffect(() => {
    const stored = localStorage.getItem('taxvault:theme');
    const isDark =
      stored === 'dark' ||
      (!stored && window.matchMedia('(prefers-color-scheme: dark)').matches);
    if (isDark) {
      document.documentElement.classList.add('dark');
      document.documentElement.setAttribute('data-theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      document.documentElement.setAttribute('data-theme', 'light');
    }
  }, []);
  return null;
}

export default function ClientLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <ThemeInitializer />
      <ToastProvider>
        <AuthProvider>{children}</AuthProvider>
      </ToastProvider>
    </>
  );
}
