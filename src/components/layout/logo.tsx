import Link from 'next/link';

/**
 * TaxVault brand mark: a minimal vault/shield glyph paired with the wordmark.
 * Rendered inline so it inherits currentColor and needs no asset pipeline
 * (SRS FR-UI-10: minimal wordmark and simple mark).
 */
export function Logo({ size = 28, href = '/', className = '' }: { size?: number; href?: string; className?: string }) {
  const mark = (
    <span className="flex items-center gap-2.5">
      <svg
        width={size}
        height={size}
        viewBox="0 0 32 32"
        fill="none"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect width="32" height="32" rx="8" fill="#2D4BDB" />
        <path
          d="M16 7.5L9 10.8V16c0 4.2 2.9 7.4 7 8.5 4.1-1.1 7-4.3 7-8.5v-5.2L16 7.5z"
          stroke="white"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        <circle cx="16" cy="15" r="2.4" stroke="white" strokeWidth="1.6" />
        <path d="M16 17.4V20" stroke="white" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
      <span className="text-lg font-bold tracking-tight text-ink">TaxVault</span>
    </span>
  );

  if (!href) return mark;
  return (
    <Link href={href} className={`inline-flex items-center transition-opacity hover:opacity-80 ${className}`}>
      {mark}
      <span className="sr-only">TaxVault home</span>
    </Link>
  );
}
