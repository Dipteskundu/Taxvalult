import Link from 'next/link';
import { Mail } from 'lucide-react';
import { Logo } from './logo';
import { footerColumns, site } from '@/config/site';

/** Brand glyphs drawn inline — lucide v1 no longer ships brand icons. */
function GitHubIcon() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true">
      <path d="M12 2C6.48 2 2 6.58 2 12.23c0 4.51 2.87 8.34 6.84 9.69.5.09.68-.22.68-.49 0-.24-.01-.87-.01-1.71-2.78.62-3.37-1.37-3.37-1.37-.45-1.19-1.11-1.51-1.11-1.51-.91-.64.07-.62.07-.62 1 .07 1.53 1.06 1.53 1.06.89 1.56 2.34 1.11 2.91.85.09-.66.35-1.11.63-1.37-2.22-.26-4.55-1.14-4.55-5.05 0-1.12.39-2.03 1.03-2.75-.1-.26-.45-1.3.1-2.71 0 0 .84-.28 2.75 1.05A9.3 9.3 0 0 1 12 6.93c.85 0 1.71.12 2.51.34 1.91-1.33 2.75-1.05 2.75-1.05.55 1.41.2 2.45.1 2.71.64.72 1.03 1.63 1.03 2.75 0 3.92-2.34 4.78-4.57 5.04.36.32.68.94.68 1.9 0 1.37-.01 2.47-.01 2.81 0 .27.18.59.69.49A10.24 10.24 0 0 0 22 12.23C22 6.58 17.52 2 12 2z" />
    </svg>
  );
}

function LinkedInIcon() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true">
      <path d="M4.98 3.5a2.5 2.5 0 1 1-.02 5 2.5 2.5 0 0 1 .02-5zM3 9h4v12H3zM9 9h3.83v1.64h.05c.53-1 1.84-2.06 3.79-2.06 4.05 0 4.8 2.67 4.8 6.14V21h-4v-5.4c0-1.29-.02-2.95-1.8-2.95-1.8 0-2.08 1.4-2.08 2.85V21H9z" />
    </svg>
  );
}

/**
 * Shared footer (SRS FR-WEB-04): logo and tagline; Product / Company / Legal
 * link columns; contact email; social placeholders; dynamic copyright year;
 * the standing note that TaxVault is not legal or tax advice and that the
 * demo uses synthetic data.
 */
export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-border bg-surface">
      <div className="container-page py-14">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-5">
          {/* Brand */}
          <div className="lg:col-span-2">
            <Logo href="/" />
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-muted">{site.tagline}</p>
            <a
              href={`mailto:${site.email}`}
              className="mt-4 inline-flex items-center gap-1.5 text-sm text-muted transition-colors duration-150 hover:text-accent"
            >
              <Mail size={15} aria-hidden="true" />
              {site.email}
            </a>
            <div className="mt-4 flex items-center gap-2">
              <a
                href="#"
                aria-label="TaxVault on GitHub (placeholder)"
                className="inline-flex size-9 items-center justify-center rounded-md border border-border bg-background text-muted transition-colors duration-150 hover:text-ink"
              >
                <GitHubIcon />
              </a>
              <a
                href="#"
                aria-label="TaxVault on LinkedIn (placeholder)"
                className="inline-flex size-9 items-center justify-center rounded-md border border-border bg-background text-muted transition-colors duration-150 hover:text-ink"
              >
                <LinkedInIcon />
              </a>
            </div>
          </div>

          {/* Link columns */}
          {footerColumns.map((column) => (
            <nav key={column.title} aria-label={column.title}>
              <h3 className="text-sm font-semibold text-ink">{column.title}</h3>
              <ul className="mt-3 space-y-2.5">
                {column.links.map((link) => (
                  <li key={link.href + link.label}>
                    <Link
                      href={link.href}
                      className="text-sm text-muted transition-colors duration-150 hover:text-accent"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        {/* Standing notices (SRS 2.7) */}
        <div className="mt-12 space-y-1.5 border-t border-border pt-8 text-xs leading-relaxed text-muted">
          <p>
            © {year} TaxVault. All rights reserved.
          </p>
          <p>
            TaxVault is a document retrieval and organisation aid, not a source of legal or tax
            advice. This demonstration uses synthetic (fictional) data only.
          </p>
        </div>
      </div>
    </footer>
  );
}
