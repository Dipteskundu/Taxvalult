import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/primitives';

/** Closing call to action (SRS FR-WEB-05, order 8). */
export function Cta() {
  return (
    <section className="py-20" aria-labelledby="cta-heading">
      <div className="container-page">
        <div className="relative overflow-hidden rounded-lg border border-border bg-ink px-6 py-14 text-center text-white sm:px-10">
          <div
            className="absolute inset-0 opacity-[0.07]"
            aria-hidden="true"
            style={{
              backgroundImage:
                'linear-gradient(to right, #ffffff 1px, transparent 1px), linear-gradient(to bottom, #ffffff 1px, transparent 1px)',
              backgroundSize: '48px 48px',
              maskImage: 'radial-gradient(ellipse 70% 80% at 50% 0%, black 30%, transparent 100%)',
            }}
          />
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
                <Button size="lg" className="bg-white text-ink hover:bg-white/90">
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
        </div>
      </div>
    </section>
  );
}
