import type { Metadata } from 'next';
import { Hero } from '@/components/home/hero';
import { Problem } from '@/components/home/problem';
import { Features } from '@/components/home/features';
import { HowItWorks } from '@/components/home/how-it-works';
import { AiCitations } from '@/components/home/ai-citations';
import { Security } from '@/components/home/security';
import { Faq } from '@/components/home/faq';
import { Cta } from '@/components/home/cta';
import { site } from '@/config/site';

export const metadata: Metadata = {
  description: site.description,
  alternates: { canonical: '/' },
};

/**
 * Home page (SRS FR-WEB-05). Section order is fixed by the SRS:
 * hero → problem → features → how it works → AI with citations →
 * security → FAQ → closing CTA.
 */
export default function HomePage() {
  return (
    <>
      <Hero />
      <Problem />
      <Features />
      <HowItWorks />
      <AiCitations />
      <Security />
      <Faq />
      <Cta />
    </>
  );
}
