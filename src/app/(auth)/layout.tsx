import Link from 'next/link';
import { Logo } from '@/components/layout/logo';

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <header className="border-b border-border bg-surface">
        <div className="container-page flex h-16 items-center justify-between">
          <Logo />
          <Link
            href="/"
            className="text-sm font-medium text-muted transition-colors duration-150 hover:text-ink"
          >
            ← Back to site
          </Link>
        </div>
      </header>

      <main id="main" className="flex flex-1 items-center justify-center px-4 py-12">
        <div className="w-full max-w-md">{children}</div>
      </main>

      <footer className="border-t border-border bg-surface">
        <div className="container-page py-5 text-center text-xs leading-relaxed text-muted">
          TaxVault is a document retrieval and organisation aid, not a source of legal or tax
          advice. This demonstration uses synthetic data only.
        </div>
      </footer>
    </div>
  );
}
