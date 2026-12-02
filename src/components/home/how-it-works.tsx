/**
 * How it works in four steps (SRS FR-WEB-05, order 4).
 */
const steps = [
  {
    n: '01',
    title: 'Upload evidence',
    body: 'Drag in PDFs, DOCX, XLSX or scans. TaxVault extracts the text (OCR for scans), tags metadata and indexes it.',
  },
  {
    n: '02',
    title: 'Organise by case',
    body: 'Group documents under cases with tax type, year, authority and deadline so everything is scoped.',
  },
  {
    n: '03',
    title: 'Ask anything',
    body: 'Search by keyword or ask a question in natural language. Answers cite document and page so you can verify.',
  },
  {
    n: '04',
    title: 'Respond with confidence',
    body: 'See gaps against your checklist, export the evidence pack and answer the notice before the deadline.',
  },
];

export function HowItWorks() {
  return (
    <section
      id="how-it-works"
      className="border-b border-border bg-surface py-20"
      aria-labelledby="how-heading"
    >
      <div className="container-page">
        <p className="overline">How it works</p>
        <h2 id="how-heading" className="mt-3 max-w-2xl text-section font-semibold text-ink">
          From upload to audit response in four steps.
        </h2>

        <ol className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((step) => (
            <li key={step.n} className="relative rounded-lg border border-border bg-background p-5">
              <span className="font-mono text-sm font-medium text-accent">{step.n}</span>
              <h3 className="mt-3 text-base font-semibold text-ink">{step.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{step.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
