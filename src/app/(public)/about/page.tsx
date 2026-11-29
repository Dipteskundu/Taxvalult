import Link from "next/link";

const principles = [
  {
    number: "01",
    title: "Clarity over complexity",
    description: "Tax work is nuanced enough. The tools around it should make the next step easier to see.",
  },
  {
    number: "02",
    title: "Evidence over guesswork",
    description: "Useful answers start with dependable sources and the context to review them.",
  },
  {
    number: "03",
    title: "People stay in control",
    description: "Technology should support the judgment of tax professionals, never replace it.",
  },
];

export default function About() {
  return (
    <>
      <section className="about-hero">
        <div className="shell about-hero-inner">
          <span className="eyebrow"><span className="eyebrow-dot" /> THE THINKING BEHIND TAXVAULT</span>
          <h1>Built for the details<br />that <span>deserve to be found.</span></h1>
          <p>TaxVault is creating a more thoughtful way for tax teams to organize evidence, preserve context, and approach every request with confidence.</p>
          <div className="about-hero-meta"><span>OUR MISSION</span><span className="about-meta-line" /><span>MAKE TAX EVIDENCE WORK BETTER</span></div>
        </div>
      </section>

      <section className="about-story">
        <div className="shell about-story-grid">
          <div className="about-story-lead">
            <span className="eyebrow"><span className="eyebrow-dot" /> WHY WE EXIST</span>
            <h2>Good work shouldn&apos;t disappear into a folder.</h2>
          </div>
          <div className="about-story-copy">
            <p>When an audit question arrives, the answer may already exist—in an old working paper, an email thread, or a document saved under a name only one person remembers.</p>
            <p>TaxVault is built around a simple idea: bring evidence and its context closer together. Make it easier for teams to find what they need, understand where it came from, and keep moving with confidence.</p>
            <div className="about-quote">
              <span aria-hidden="true">“</span>
              <p>Less time reconstructing the past. More time doing the work in front of you.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="principles-section">
        <div className="shell">
          <div className="section-heading">
            <span className="eyebrow"><span className="eyebrow-dot" /> WHAT GUIDES THE WORK</span>
            <h2>Thoughtful by <span>design.</span></h2>
            <p>These principles shape how we think about useful technology for tax teams.</p>
          </div>
          <div className="principles-grid">
            {principles.map((principle) => (
              <article className="principle-card" key={principle.number}>
                <span className="principle-number">{principle.number}</span>
                <div className="principle-mark" aria-hidden="true">{principle.number === "01" ? "⌁" : principle.number === "02" ? "◈" : "◎"}</div>
                <h3>{principle.title}</h3>
                <p>{principle.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="about-cta">
        <div className="shell">
          <div className="about-cta-card">
            <div>
              <span className="eyebrow eyebrow-light"><span className="eyebrow-dot" /> THE NEXT CHAPTER</span>
              <h2>Let&apos;s make evidence<br />easier to work with.</h2>
            </div>
            <a className="button button-light" href="mailto:hello@taxvault.example">
              Get in touch <span aria-hidden="true">↗</span>
            </a>
          </div>
          <Link className="about-home-link" href="/"><span aria-hidden="true">←</span> Back to the platform</Link>
        </div>
      </section>
    </>
  );
}
