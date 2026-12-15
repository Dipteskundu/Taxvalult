'use client';

import { motion } from 'framer-motion';

const sections = [
  {
    heading: '1. Acceptance',
    body: [
      'By creating a workspace or using TaxVault you agree to these Terms of Use. If you use TaxVault on behalf of an organisation, you confirm that you have authority to bind that organisation.',
    ],
  },
  {
    heading: '2. The service',
    body: [
      'TaxVault is a document storage, retrieval and organisation tool for tax audit evidence. It provides search, checklist and (in later phases) export functionality over the documents you upload.',
      'Features labelled as placeholders or “coming soon” are not yet available and may change before release.',
    ],
  },
  {
    heading: '3. Not legal or tax advice',
    body: [
      'TaxVault does not provide legal, tax, accounting or advisory services. Nothing in the product — including AI-generated answers, summaries or checklists — constitutes legal or tax advice.',
      'AI answers cite their sources so you can verify them against the original documents. You remain responsible for every filing, response and decision made using TaxVault.',
    ],
  },
  {
    heading: '4. Demo and synthetic data',
    body: [
      'This demonstration runs on synthetic (fictional) data. Sample documents, cases and answers exist only to illustrate the product and must not be relied upon for any real tax matter.',
    ],
  },
  {
    heading: '5. Acceptable use',
    body: [
      'You agree not to: upload material you are not authorised to store; attempt to access another organisation’s workspace; probe, scan or disrupt the service; bypass rate limits or authentication; or use TaxVault for any unlawful purpose.',
      'We may suspend access where necessary to protect the service or other users, and will where possible notify you.',
    ],
  },
  {
    heading: '6. Your content',
    body: [
      'You retain all rights to the documents you upload. You grant us only the licence needed to store, index and display them to authorised members of your workspace.',
      'You are responsible for having the right to upload each document, including any consents required under data protection law.',
    ],
  },
  {
    heading: '7. Availability',
    body: [
      'The service is provided “as is” and “as available”. We aim for high availability but do not guarantee uninterrupted access. Free-tier environments may sleep after periods of inactivity and wake on the next request.',
    ],
  },
  {
    heading: '8. Limitation of liability',
    body: [
      'To the maximum extent permitted by law, TaxVault is not liable for indirect, incidental or consequential damages, or for losses arising from reliance on AI-generated summaries rather than the underlying documents.',
    ],
  },
  {
    heading: '9. Changes and contact',
    body: [
      'We may update these terms; material changes will be announced in the product or by email. Continued use after an update means you accept the revised terms.',
      'Questions: hello@taxvault.example.',
    ],
  },
];

export default function TermsPage() {
  return (
    <div className="container-page py-16 lg:py-24">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-3xl mb-12"
      >
        <p className="overline">Legal</p>
        <h1 className="mt-3 text-section font-semibold text-ink">Terms of Use</h1>
        <p className="mt-3 text-sm text-muted">Last updated: December 2026</p>
        <p className="mt-5 text-base leading-relaxed text-muted">
          These terms govern your use of TaxVault. Please read them — they include important
          disclaimers about AI output and demo data.
        </p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="mt-12 max-w-3xl space-y-9"
      >
        {sections.map((section, i) => (
          <motion.section
            key={section.heading}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 + i * 0.08 }}
            className="glass p-6 hover-lift rounded-xl border border-border"
          >
            <h2 className="text-subheading font-semibold text-ink">{section.heading}</h2>
            <div className="mt-3 space-y-2.5">
              {section.body.map((paragraph) => (
                <p key={paragraph} className="text-sm leading-relaxed text-muted">
                  {paragraph}
                </p>
              ))}
            </div>
          </motion.section>
        ))}
      </motion.div>
    </div>
  );
}
