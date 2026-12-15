'use client';

import { Quote, ShieldQuestion, FileSearch, CheckCircle2 } from 'lucide-react';
import { motion } from 'framer-motion';

const principles = [
  {
    icon: FileSearch,
    title: 'Only from your documents',
    body: 'The model answers strictly from passages retrieved from your vault — never from general knowledge.',
  },
  {
    icon: Quote,
    title: 'Every claim cited',
    body: 'Each statement carries a citation with the document name and page, so verification takes one click.',
  },
  {
    icon: ShieldQuestion,
    title: 'Declines when unsure',
    body: 'If the evidence is missing or weak, TaxVault says so instead of guessing. No evidence, no answer.',
  },
  {
    icon: CheckCircle2,
    title: 'Human stays in control',
    body: 'AI output is a suggestion. You confirm notice extractions, checklists and every exported response.',
  },
];

export function AiCitations() {
  return (
    <section className="border-b border-border py-20" aria-labelledby="ai-heading">
      <div className="container-page grid gap-12 lg:grid-cols-2 lg:items-start">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <p className="overline">AI you can verify</p>
          <h2 id="ai-heading" className="mt-3 text-section font-semibold text-ink">
            Answers that show their work.
          </h2>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-muted">
            Retrieval-augmented generation (RAG) grounds every answer in your own evidence. The
            interface makes the sources visible, because in an audit an unsourced answer is worth
            nothing.
          </p>

          <div className="mt-8 rounded-xl border border-border bg-surface p-5 glass">
            <div className="flex items-start gap-3">
              <span className="mt-0.5 inline-flex size-7 shrink-0 items-center justify-center rounded-full bg-accent/10 font-mono text-xs font-semibold text-accent">
                Q
              </span>
              <div>
                <p className="text-sm font-medium text-ink">
                  Did we withhold tax on the consultancy payments in Q3?
                </p>
                <p className="mt-3 text-sm leading-relaxed text-muted">
                  Yes — withholding of 5% was applied to three consultancy invoices in Q3 FY2024
                  <span className="mx-1 rounded bg-accent/10 px-1 font-mono text-xs text-accent">
                    [1]
                  </span>
                  , and the corresponding challans were deposited in September
                  <span className="mx-1 rounded bg-accent/10 px-1 font-mono text-xs text-accent">
                    [2]
                  </span>
                  .
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <span className="rounded-full border border-border bg-background px-2.5 py-1 font-mono text-xs text-muted">
                    [1] WHT_Certificates_Q3.pdf · p.2
                  </span>
                  <span className="rounded-full border border-border bg-background px-2.5 py-1 font-mono text-xs text-muted">
                    [2] Challan_September_2024.pdf · p.1
                  </span>
                </div>
              </div>
            </div>
          </div>

          <p className="mt-4 text-xs text-muted">
            Synthetic example. TaxVault does not give legal or tax advice; every AI screen shows
            this disclaimer.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="grid gap-4"
        >
          {principles.map((item, i) => (
            <motion.div
              key={item.title}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 + i * 0.08 }}
              whileHover={{ y: -4 }}
              className="flex gap-4 rounded-xl border border-border bg-background p-6 hover-lift glass"
            >
              <item.icon size={20} className="mt-0.5 shrink-0 text-accent" aria-hidden="true" />
              <div>
                <h3 className="text-sm font-semibold text-ink">{item.title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-muted">{item.body}</p>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
