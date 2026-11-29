import Link from "next/link";

const capabilities = [
  {
    number: "01",
    title: "Find the right evidence",
    description: "Search across years, entities, and document types without retracing old folder paths.",
    icon: "⌕",
    className: "feature-card-search",
  },
  {
    number: "02",
    title: "Answers with receipts",
    description: "Make every answer easier to verify with clear links back to its source material.",
    icon: "↗",
    className: "feature-card-citation",
  },
  {
    number: "03",
    title: "See the gaps sooner",
    description: "Bring missing documents and open requests into view before they become fire drills.",
    icon: "◌",
    className: "feature-card-gaps",
  },
];

const steps = [
  { number: "01", title: "Bring it together", description: "Organize supporting documents by entity, tax year, and case." },
  { number: "02", title: "Find it in context", description: "Search in plain language and get to relevant evidence faster." },
  { number: "03", title: "Review with confidence", description: "Trace answers back to source documents and prepare your response." },
];

function ProductPreview() {
  return (
    <div className="product-preview" aria-label="Illustration of the TaxVault evidence workspace">
      <div className="preview-glow" />
      <div className="preview-window">
        <div className="preview-topbar">
          <div className="preview-brand">
            <span className="preview-brand-icon">T</span>
            <span>TaxVault</span>
          </div>
          <div className="preview-topbar-right">
            <span className="preview-status"><span /> Demo workspace</span>
            <span className="preview-avatar">AM</span>
          </div>
        </div>
        <div className="preview-content">
          <div className="preview-sidebar">
            <span className="sidebar-mark active">⌂</span>
            <span className="sidebar-mark">▤</span>
            <span className="sidebar-mark">⌕</span>
            <span className="sidebar-mark">◷</span>
            <span className="sidebar-bottom">?</span>
          </div>
          <div className="preview-workspace">
            <div className="preview-heading">
              <div>
                <span className="preview-kicker">GOOD MORNING, ALEX</span>
                <h2>Your evidence, in focus.</h2>
                <p>Here&apos;s what&apos;s happening across your workspace.</p>
              </div>
              <span className="preview-date">FY 2025 <span>⌄</span></span>
            </div>
            <div className="preview-metrics">
              <div className="metric-card">
                <span className="metric-label">Documents organized</span>
                <strong>2,481</strong>
                <span className="metric-change">↗ 12% this quarter</span>
              </div>
              <div className="metric-card">
                <span className="metric-label">Open requests</span>
                <strong>08</strong>
                <span className="metric-change metric-neutral">Across 3 active cases</span>
              </div>
            </div>
            <div className="preview-search">
              <span>⌕</span>
              <span>Search your evidence...</span>
              <kbd>⌘ K</kbd>
            </div>
            <div className="preview-documents">
              <div className="preview-doc-heading">
                <span>Recently accessed</span>
                <span>View all <b>→</b></span>
              </div>
              <div className="document-row">
                <span className="document-icon document-icon-blue">PDF</span>
                <span className="document-name">Transfer pricing study<small>US Entity · FY 2024</small></span>
                <span className="document-tag">Study</span>
                <span className="document-time">2h ago</span>
              </div>
              <div className="document-row">
                <span className="document-icon document-icon-green">XLS</span>
                <span className="document-name">Intercompany services<small>Global · FY 2024</small></span>
                <span className="document-tag">Working paper</span>
                <span className="document-time">Yesterday</span>
              </div>
              <div className="document-row">
                <span className="document-icon document-icon-violet">DOC</span>
                <span className="document-name">Audit response draft<small>UK Entity · FY 2023</small></span>
                <span className="document-tag">Correspondence</span>
                <span className="document-time">May 21</span>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="preview-float-card">
        <span className="float-check">✓</span>
        <span><strong>Source verified</strong><small>Every answer links back</small></span>
      </div>
    </div>
  );
}

export default function Home() {
  return (
    <>
      <section className="hero">
        <div className="hero-orb hero-orb-one" />
        <div className="hero-orb hero-orb-two" />
        <div className="shell hero-shell">
          <div className="hero-copy">
            <div className="eyebrow eyebrow-light"><span className="eyebrow-dot" /> THE EVIDENCE WORKSPACE FOR TAX TEAMS</div>
            <h1>Audit-ready starts<br />with evidence<br /><span>in order.</span></h1>
            <p className="hero-description">
              Bring tax documents, case context, and source-backed answers together—so your team can spend less time searching and more time moving forward.
            </p>
            <div className="hero-actions">
              <a className="button button-light" href="mailto:hello@taxvault.example?subject=TaxVault%20demo">
                See TaxVault in action <span aria-hidden="true">↗</span>
              </a>
              <Link className="button button-ghost-light" href="/#how-it-works">
                Explore the platform <span aria-hidden="true">↓</span>
              </Link>
            </div>
            <div className="hero-note">
              <span className="hero-note-icon">✓</span>
              <span>Designed for complex, multi-entity tax operations</span>
            </div>
          </div>
          <ProductPreview />
          <div className="hero-bottom">
            <span>ONE CLEARER VIEW OF YOUR</span>
            <div><span>TRANSFER PRICING</span><i /> <span>DIRECT TAX</span><i /> <span>AUDIT EVIDENCE</span><i /> <span>CASE HISTORY</span></div>
          </div>
        </div>
      </section>

      <section className="intro-section" id="platform">
        <div className="shell">
          <div className="section-heading section-heading-split">
            <div>
              <span className="eyebrow"><span className="eyebrow-dot" /> A CALMER WAY TO PREPARE</span>
              <h2>Less hunting.<br /><span>More knowing.</span></h2>
            </div>
            <p>Tax evidence is too important to be scattered across drives, inboxes, and one person&apos;s memory. TaxVault gives your team a dependable place to find what matters—and understand why.</p>
          </div>
          <div className="feature-grid">
            {capabilities.map((capability) => (
              <article className={`feature-card ${capability.className}`} key={capability.number}>
                <div className="feature-card-top">
                  <span className="feature-icon">{capability.icon}</span>
                  <span className="feature-number">{capability.number}</span>
                </div>
                <h3>{capability.title}</h3>
                <p>{capability.description}</p>
                <span className="feature-arrow" aria-hidden="true">↗</span>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="workflow-section" id="how-it-works">
        <div className="shell workflow-shell">
          <div className="workflow-intro">
            <span className="eyebrow"><span className="eyebrow-dot" /> FROM SCATTERED TO SEARCHABLE</span>
            <h2>A clearer path<br />through every case.</h2>
            <p>Keep the process familiar. Make the evidence easier to work with at every step.</p>
            <Link href="/about" className="text-link">Get to know TaxVault <span aria-hidden="true">→</span></Link>
          </div>
          <div className="steps-list">
            {steps.map((step) => (
              <article className="step-card" key={step.number}>
                <span className="step-number">{step.number}</span>
                <div><h3>{step.title}</h3><p>{step.description}</p></div>
                <span className="step-arrow" aria-hidden="true">↗</span>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="trust-section" id="security">
        <div className="shell trust-grid">
          <div className="trust-copy">
            <span className="eyebrow eyebrow-light"><span className="eyebrow-dot" /> BUILT AROUND TRUST</span>
            <h2>Your evidence stays<br />yours. <span>Always.</span></h2>
            <p>Tax information calls for care at every step. TaxVault is designed around the principles teams need to work with sensitive records responsibly.</p>
            <Link href="/about" className="button button-ghost-light">Our principles <span aria-hidden="true">↗</span></Link>
          </div>
          <div className="trust-points">
            <div><span className="trust-point-icon">◈</span><span><strong>Clear boundaries</strong><small>Keep information organized around the right teams and entities.</small></span></div>
            <div><span className="trust-point-icon">⌕</span><span><strong>Traceable answers</strong><small>Make it easier to follow an answer back to its supporting evidence.</small></span></div>
            <div><span className="trust-point-icon">◎</span><span><strong>People in control</strong><small>Give tax professionals the context to review and decide with confidence.</small></span></div>
          </div>
        </div>
      </section>

      <section className="closing-section">
        <div className="shell">
          <div className="closing-card">
            <div className="closing-decoration" />
            <div className="closing-content">
              <span className="eyebrow"><span className="eyebrow-dot" /> READY WHEN YOU ARE</span>
              <h2>Make room for<br />the work that matters.</h2>
              <p>See how a more organized evidence workflow could work for your team.</p>
              <a className="button button-dark" href="mailto:hello@taxvault.example?subject=TaxVault%20demo">
                Start a conversation <span aria-hidden="true">↗</span>
              </a>
            </div>
            <div className="closing-stamp" aria-hidden="true"><span>TV</span><small>KEEP IT<br />IN CONTEXT</small></div>
          </div>
        </div>
      </section>
    </>
  );
}
