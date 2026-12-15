'use client';

import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/primitives';
import { motion } from 'framer-motion';

export function Cta() {
  return (
    <section className="py-20" aria-labelledby="cta-heading">
      <div className="container-page">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative overflow-hidden rounded-xl border border-border bg-ink px-6 py-14 text-center text-white sm:px-10 hover-lift"
        >
          <div className="relative">
            <h2 id="cta-heading" className="mx-auto max-w-2xl text-section font-semibold">
              Be audit-ready before the notice arrives.
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-white/70">
              Create a workspace, explore the vault with synthetic demo data and see how much
              faster an audit response can be.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Link href="/register">
                <Button size="lg" className="bg-accent text-white hover:bg-accent-hover">
                  Get started free
                  <ArrowRight size={17} aria-hidden="true" />
                </Button>
              </Link>
              <Link href="/contact">
                <Button
                  size="lg"
                  variant="ghost"
                  className="border border-white/25 text-white hover:bg-white/10 hover:text-white"
                >
                  Talk to us
                </Button>
              </Link>
            </div>
            <p className="mt-4 text-xs text-white/50">
              No credit card required · Synthetic demo data · Not legal or tax advice
            </p>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
