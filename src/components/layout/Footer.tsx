import Link from "next/link";

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="shell">
        <div className="footer-main">
          <div className="footer-brand-block">
            <Link href="/" className="brand footer-brand" aria-label="TaxVault home">
              <span className="brand-mark" aria-hidden="true">
                <svg viewBox="0 0 32 32" fill="none">
                  <path d="M7 5.5h18A1.5 1.5 0 0 1 26.5 7v18a1.5 1.5 0 0 1-1.5 1.5H7A1.5 1.5 0 0 1 5.5 25V7A1.5 1.5 0 0 1 7 5.5Z" />
                  <path d="M11 10.5h10M11 16h10M11 21.5h6" />
                  <circle cx="23" cy="21.5" r="2" />
                </svg>
              </span>
              <span className="brand-name">taxvault<span>.</span></span>
            </Link>
            <p>Evidence, organized for the moments that matter.</p>
          </div>
          <div className="footer-links">
            <div>
              <span className="footer-label">Explore</span>
              <Link href="/#platform">Platform</Link>
              <Link href="/#how-it-works">How it works</Link>
              <Link href="/#security">Security</Link>
            </div>
            <div>
              <span className="footer-label">Company</span>
              <Link href="/about">About TaxVault</Link>
              <a href="mailto:hello@taxvault.example">Contact</a>
              <a href="mailto:hello@taxvault.example?subject=TaxVault%20demo">Request a demo</a>
            </div>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} TaxVault. Built for confident teams.</span>
          <span>Illustrative interface and synthetic data. TaxVault does not provide legal or tax advice.</span>
        </div>
      </div>
    </footer>
  );
}
