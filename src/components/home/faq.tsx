'use client';

import { Plus } from 'lucide-react';
import { motion } from 'framer-motion';

const faqs = [
  {
    q: 'What is TaxVault?',
    a: 'TaxVault is a multi-tenant evidence vault for tax and compliance teams. It stores audit documents in one place, lets you search them in natural language with citations, checks cases against document checklists and helps you respond to notices before the deadline.',
  },
  {
    q: 'Does TaxVault give tax or legal advice?',
    a: 'No. TaxVault retrieves and organises your documents; it does not give legal or tax advice. AI answers cite their sources so your team can verify every claim against the original evidence.',
  },
  {
    q: 'What document formats are supported?',
    a: 'Phase 1 accepts PDF, DOCX and XLSX files up to 50 MB each. Scanned PDFs are processed with OCR so their text becomes searchable. More formats arrive in later phases.',
  },
  {
    q: 'How is my data isolated?',
    a: 'Each organisation gets its own tenant. Every API request carries a tenant id and every database query is scoped to it, so your cases, documents and AI retrieval never cross tenant boundaries.',
  },
  {
    q: 'Can I invite auditors or consultants temporarily?',
    a: 'Yes. The external_auditor role is designed for time-limited, read-only access. An Org Admin can invite them by email and revoke access at any time; every action they take is recorded in the audit log.',
  },
  {
    q: 'Is there a free trial?',
    a: 'You can register a workspace and explore the product immediately with synthetic demo data — no credit card required. Paid plans for production data are planned for a later phase.',
  },
];

export function Faq() {
  return (
    <section className="border-b border-border py-20" aria-labelledby="faq-heading">
      <div className="container-page grid gap-10 lg:grid-cols-[1fr_1.4fr] lg:items-start">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <p className="overline">FAQ</p>
          <h2 id="faq-heading" className="mt-3 text-section font-semibold text-ink">
            Frequently asked questions
          </h2>
          <p className="mt-4 max-w-md text-base leading-relaxed text-muted">
            Still unsure about something?{' '}
            <a href="/contact" className="text-accent underline-offset-4 hover:underline">
              Contact us
            </a>{' '}
            and we’ll get back to you within two business days.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="divide-y divide-border rounded-xl border border-border bg-background"
        >
          {faqs.map((item) => (
            <details
              key={item.q}
              className="group glass transition-all duration-200 hover:border-accent/40"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-6 py-5 text-sm font-medium text-ink transition-colors duration-150 hover:bg-surface [&::-webkit-details-marker]:hidden">
                {item.q}
                <Plus
                  size={16}
                  className="shrink-0 text-muted transition-transform duration-150 group-open:rotate-45"
                  aria-hidden="true"
                />
              </summary>
              <p className="px-6 pb-5 text-sm leading-relaxed text-muted">{item.a}</p>
            </details>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
