import type { Metadata } from 'next';
import Link from 'next/link';
import { SearchX } from 'lucide-react';
import { Button } from '@/components/ui/primitives';

export const metadata: Metadata = {
  title: 'Page not found',
  description: 'The page you are looking for does not exist.',
  robots: { index: false, follow: false },
};

/** 404 page (SRS FR-WEB-16). */
export default function NotFound() {
  return (
    <div className="container-page flex min-h-[60vh] flex-col items-center justify-center py-20 text-center">
      <div className="inline-flex size-14 items-center justify-center rounded-full bg-surface">
        <SearchX size={26} className="text-muted" aria-hidden="true" />
      </div>
      <p className="mt-6 font-mono text-sm font-medium text-accent">404</p>
      <h1 className="mt-2 text-section font-semibold text-ink">Page not found</h1>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-muted">
        The page you are looking for may have moved or never existed. Try the homepage, browse the
        features, or search your vault once you sign in.
      </p>
      <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
        <Link href="/">
          <Button>Back to homepage</Button>
        </Link>
        <Link href="/contact">
          <Button variant="secondary">Report a broken link</Button>
        </Link>
      </div>
    </div>
  );
}
