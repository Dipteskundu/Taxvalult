import type { Metadata } from 'next';
import { ContactDetails, ContactForm } from '@/components/contact/contact-form';

export const metadata: Metadata = {
  title: 'Contact',
  description:
    'Get in touch with the TaxVault team — questions, feedback, enterprise pricing or security enquiries.',
  alternates: { canonical: '/contact' },
};

export default function ContactPage() {
  return (
    <div className="container-page py-16 lg:py-24">
      <div className="max-w-2xl">
        <p className="overline">Contact</p>
        <h1 className="mt-3 text-section font-semibold text-ink">Talk to the TaxVault team</h1>
        <p className="mt-4 text-base leading-relaxed text-muted">
          Questions about features, pricing or security? Send us a message and we will get back to
          you within two business days.
        </p>
      </div>

      <div className="mt-12 grid gap-10 lg:grid-cols-[1.6fr_1fr] lg:items-start">
        <div className="rounded-lg border border-border bg-surface p-6 sm:p-8">
          <ContactForm />
        </div>
        <ContactDetails />
      </div>
    </div>
  );
}
