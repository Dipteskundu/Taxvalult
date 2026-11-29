import Link from "next/link";

const navigation = [
  { href: "/#platform", label: "Platform" },
  { href: "/#how-it-works", label: "How it works" },
  { href: "/#security", label: "Security" },
  { href: "/about", label: "About" },
];

function Brand() {
  return (
    <Link href="/" className="brand" aria-label="TaxVault home">
      <span className="brand-mark" aria-hidden="true">
        <svg viewBox="0 0 32 32" fill="none">
          <path d="M7 5.5h18A1.5 1.5 0 0 1 26.5 7v18a1.5 1.5 0 0 1-1.5 1.5H7A1.5 1.5 0 0 1 5.5 25V7A1.5 1.5 0 0 1 7 5.5Z" />
          <path d="M11 10.5h10M11 16h10M11 21.5h6" />
          <circle cx="23" cy="21.5" r="2" />
        </svg>
      </span>
      <span className="brand-name">taxvault<span>.</span></span>
    </Link>
  );
}

export default function Navbar() {
  return (
    <header className="site-header">
      <nav className="nav-shell" aria-label="Main navigation">
        <Brand />
        <div className="nav-links">
          {navigation.map((item) => (
            <Link key={item.href} href={item.href} className="nav-link">
              {item.label}
            </Link>
          ))}
        </div>
        <a className="button button-small button-dark nav-cta" href="mailto:hello@taxvault.example">
          Talk to our team <span aria-hidden="true">↗</span>
        </a>
        <details className="mobile-nav">
          <summary aria-label="Open navigation menu">
            <span />
            <span />
          </summary>
          <div className="mobile-nav-panel">
            {navigation.map((item) => (
              <Link key={item.href} href={item.href} className="nav-link">
                {item.label}
              </Link>
            ))}
            <a className="button button-dark" href="mailto:hello@taxvault.example">Talk to our team</a>
          </div>
        </details>
      </nav>
    </header>
  );
}
