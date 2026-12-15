'use client';

import Link from 'next/link';
import { ArrowRight, Search, FileText, MessageSquareQuote, ShieldCheck } from 'lucide-react';
import { Button, Badge } from '@/components/ui/primitives';
import { motion } from 'framer-motion';

export function Hero() {
  return (
    <section className="relative overflow-hidden border-b border-border py-20">
      <div className="grid-backdrop absolute inset-0 -z-10" aria-hidden="true" />
      <div className="container-page relative text-center">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <Badge tone="accent">Built for tax teams in Bangladesh</Badge>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
        >
          <h1 className="mx-auto mt-6 max-w-3xl text-hero font-bold tracking-tight text-ink">
            Every audit document, one search away.
          </h1>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          <p className="mx-auto mt-5 max-w-2xl text-lg leading-relaxed text-muted">
            TaxVault stores your tax evidence in one secure vault, answers questions in natural
            language with citations to the source, flags missing documents and helps you respond to
            audit notices — before the deadline.
          </p>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
        >
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link href="/register">
              <Button size="lg" className="btn-press">
                Get started free
                <ArrowRight size={17} aria-hidden="true" />
              </Button>
            </Link>
            <Link href="/#how-it-works">
              <Button size="lg" variant="secondary" className="btn-press">
                See how it works
              </Button>
            </Link>
          </div>
          <p className="mt-4 text-sm text-muted">
            No credit card required · Synthetic demo data · Not legal or tax advice
          </p>
        </motion.div>
        <ProductPreview />
      </div>
    </section>
  );
}

function ProductPreview() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: 0.4 }}
      className="mx-auto mt-14 max-w-4xl text-left"
    >
      <div className="overflow-hidden rounded-xl border border-border bg-surface shadow-[0_1px_2px_rgba(10,10,10,0.04),0_12px_32px_-12px_rgba(10,10,10,0.12)] glass hover-lift">
        <div className="flex items-center gap-2 border-b border-border bg-surface/50 px-4 py-2.5">
          <span className="size-2.5 rounded-full bg-border" />
          <span className="size-2.5 rounded-full bg-border" />
          <span className="size-2.5 rounded-full bg-border" />
          <span className="ml-3 truncate font-mono text-xs text-muted">
            taxvault.app / ask — FY2024 · Corporate Tax
          </span>
        </div>

        <div className="p-5 sm:p-6">
          <div className="flex items-center gap-3 rounded-xl border border-border bg-surface px-4 py-3">
            <Search size={16} className="shrink-0 text-muted" aria-hidden="true" />
            <span className="truncate text-sm text-ink">
              What contracts support our intercompany service charges for FY2024?
            </span>
          </div>

          <div className="mt-5 rounded-xl border border-border bg-background p-4 glass">
            <div className="flex items-center gap-2 text-xs font-medium text-accent">
              <MessageSquareQuote size={14} aria-hidden="true" />
              Answer with citations
            </div>
            <p className="mt-2 text-sm leading-relaxed text-ink">
              Three executed intercompany service agreements cover the FY2024 charges, each with an
              attached schedule of fees
              <span className="mx-1 rounded bg-accent/10 px-1 font-mono text-xs text-accent">
                [1]
              </span>
              <span className="mx-1 rounded bg-accent/10 px-1 font-mono text-xs text-accent">
                [2]
              </span>
              . The transfer pricing documentation references these agreements in section 4
              <span className="mx-1 rounded bg-accent/10 px-1 font-mono text-xs text-accent">
                [3]
              </span>
              .
            </p>

            <div className="mt-3.5 flex flex-wrap gap-2">
              {[
                { n: 1, title: 'ICA_Nexus-Dubai_FY2024.pdf', page: 4 },
                { n: 2, title: 'Service_Agreement_Amendment.pdf', page: 2 },
                { n: 3, title: 'TP_Documentation_FY2024.docx', page: 11 },
              ].map((c) => (
                <span
                  key={c.n}
                  className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-2.5 py-1 font-mono text-xs text-muted hover-lift"
                >
                  <FileText size={12} aria-hidden="true" />
                  [{c.n}] {c.title} · p.{c.page}
                </span>
              ))}
            </div>

            <div className="mt-4 flex items-center gap-2 border-t border-border pt-3 text-xs text-muted">
              <ShieldCheck size={13} aria-hidden="true" />
              Every claim links to its source document. TaxVault does not give legal or tax advice.
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
