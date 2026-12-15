'use client';

import { useEffect, useState } from 'react';
import { Moon, Sun } from 'lucide-react';
import { getInitialTheme, setTheme, toggleTheme, type Theme } from '@/lib/theme';

/**
 * Theme toggle button — sun/moon icon, persists to localStorage,
 * toggles `data-theme` + `.dark` class on <html>.
 */
export function ThemeToggle({ className }: { className?: string }) {
  const [theme, setThemeState] = useState<Theme>('light');

  useEffect(() => {
    const initial = getInitialTheme();
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setThemeState(initial);
    setTheme(initial);
  }, []);

  const handleToggle = () => {
    const next = toggleTheme(theme);
    setThemeState(next);
  };

  return (
    <button
      type="button"
      className={`theme-toggle rounded-full border border-border bg-surface text-ink ${className ?? ''}`}
      onClick={handleToggle}
      aria-label={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
    >
      {theme === 'light' ? (
        <Moon size={16} className="text-accent" aria-hidden="true" />
      ) : (
        <Sun size={16} className="text-accent" aria-hidden="true" />
      )}
    </button>
  );
}
