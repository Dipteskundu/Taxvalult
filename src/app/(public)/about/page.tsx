'use client';

import Link from 'next/link';
import { Target, Users, Sparkles, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/primitives';
import { Card } from '@/components/ui/primitives';
import { motion } from 'framer-motion';

export const values = [
  {
    icon: Target,
    title: 'Evidence over opinion',
    body: 'An audit response is only as good as the documents behind it. Every feature in TaxVault exists to make the underlying evidence easier to find, verify and hand over.',
  },
  {
    icon: Users,
    title: 'Built with tax teams',
    body: 'The product is shaped around the real audit cycle: notices arrive, checklists get built, documents get hunted down and responses go out under time pressure.',
  },
  {
    icon: Sparkles,
    title: 'AI that shows its work',
    body: 'Language models are useful only when you can trust them. TaxVault answers strictly from your documents and cites every claim — or says the evidence is missing.',
  },
];

const timeline = [
  {
    phase: 'Phase 1 — now',
    body: 'Public site, secure authentication with roles and workspaces, and a signed-in app shell. Vault features are visible as clearly-labelled placeholders.',
  },
  {
    phase: 'Phase 2 — next',
    body: 'Document upload with OCR, cases, keyword and semantic search, RAG question answering with citations, and the document checklist.',
  },
  {
    phase: 'Phase 3 — later',
    body: 'Gap analysis, notice intake with AI-assisted extraction, evidence pack exports, deadline reminders and organisation-level analytics.',
  },
];

export default function AboutPage() {
  return (
    <div className="container-page py-16 lg:py-24">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-3xl mb-16"
      >
        <p className="overline">About TaxVault</p>
        <h1 className="mt-3 text-section font-semibold text-ink">
          Tax audit evidence should be organised, searchable and verifiable.
        </h1>
        <p className="mt-5 text-base leading-relaxed text-muted">
          Multinational companies in Bangladesh face repeated tax audits, and old cases can reopen
          years later. The evidence usually exists — it is simply scattered across shared drives,
          email threads and filing cabinets. TaxVault puts it in one vault, makes it answerable
          with citations and shows you what is missing before the deadline does.
        </p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="mt-14 grid gap-5 md:grid-cols-3"
      >
        {values.map((item, i) => (
          <motion.div
            key={item.title}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 + i * 0.08 }}
            whileHover={{ y: -6 }}
            className="rounded-xl border border-border bg-background p-6 hover-lift glass"
          >
            <item.icon size={20} className="text-accent" aria-hidden="true" />
            <h2 className="mt-3.5 text-base font-semibold text-ink">{item.title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">{item.body}</p>
          </motion.div>
        ))}
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="mt-16 grid gap-6 lg:grid-cols-2"
      >
        <Card className="p-6 hover-lift glass">
          <h2 className="text-base font-semibold text-ink">What TaxVault is</h2>
          <ul className="mt-3 space-y-2 text-sm leading-relaxed text-muted">
            <li>— A secure, multi-tenant vault for tax audit documents.</li>
            <li>— A search layer over your evidence, with citations to source pages.</li>
            <li>— A checklist that shows Present, Missing and Needs review at a glance.</li>
            <li>— An append-only record of who touched what, and when.</li>
          </ul>
        </Card>
        <Card className="p-6 hover-lift glass">
          <h2 className="text-base font-semibold text-ink">What TaxVault is not</h2>
          <ul className="mt-3 space-y-2 text-sm leading-relaxed text-muted">
            <li>— Not a source of legal or tax advice.</li>
            <li>— Not a replacement for your accountant or advisor.</li>
            <li>— Not trained on your documents — answers come only from retrieval.</li>
            <li>— Not a general document manager; it is built for audit evidence.</li>
          </ul>
        </Card>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="mt-16"
      >
        <h2 className="text-subheading font-semibold text-ink">How we are building it</h2>
        <div className="mt-5 grid gap-4 md:grid-cols-3">
          {timeline.map((item, i) => (
            <motion.div
              key={item.phase}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.35 + i * 0.08 }}
              whileHover={{ y: -4 }}
              className="rounded-xl border border-border bg-background p-5 hover-lift glass"
            >
              <p className="text-sm font-semibold text-accent">{item.phase}</p>
              <p className="mt-2 text-sm leading-relaxed text-muted">{item.body}</p>
            </motion.div>
          ))}
        </div>
        <p className="mt-4 text-xs text-muted">
          This demonstration uses synthetic (fictional) data only.
        </p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="mt-16 rounded-xl border border-border bg-surface p-8 sm:p-12 text-center hover-lift glass"
      >
        <h2 className="text-subheading font-semibold text-ink">See it for yourself</h2>
        <p className="mx-auto mt-2 max-w-lg text-sm text-muted">
          Create a workspace and explore TaxVault with demo data — no credit card required.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Link href="/register">
            <Button className="btn-press">
              Get started free
              <ArrowRight size={16} aria-hidden="true" />
            </Button>
          </Link>
          <Link href="/contact">
            <Button variant="secondary" className="btn-press">
              Contact us
            </Button>
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
