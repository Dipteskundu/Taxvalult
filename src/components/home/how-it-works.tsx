'use client';

import { motion } from 'framer-motion';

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
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <p className="overline">How it works</p>
          <h2 id="how-heading" className="mt-3 max-w-2xl text-section font-semibold text-ink">
            From upload to audit response in four steps.
          </h2>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4"
        >
          {steps.map((step, i) => (
            <motion.div
              key={step.n}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 + i * 0.08 }}
              whileHover={{ y: -6 }}
              className="relative rounded-xl border border-border bg-background p-6 hover-lift glass"
            >
              <span className="font-mono text-sm font-medium text-accent">{step.n}</span>
              <h3 className="mt-3 text-base font-semibold text-ink">{step.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{step.body}</p>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
