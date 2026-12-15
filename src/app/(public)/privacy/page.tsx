'use client';

import { motion } from 'framer-motion';

const sections = [
  {
    heading: '1. Information we collect',
    body: [
      'Account information: your name, work email address, organisation name and password hash when you register.',
      'Document content: files you or your team upload to a workspace, including any text extracted from them.',
      'Usage data: sign-in times, IP addresses and actions such as uploads, views, downloads and exports, recorded in the audit log.',
      'Contact form submissions: the name, email, company and message you send us.',
    ],
  },
  {
    heading: '2. How we use information',
    body: [
      'To provide the service: authenticate you, isolate your workspace and show you the right data.',
      'To secure the service: detect suspicious sign-ins, enforce rate limits and maintain the audit trail.',
      'To improve the product: understand aggregate feature usage and fix problems.',
      'To respond to you: answer contact form enquiries and send service-related notices such as password resets and invitations.',
    ],
  },
  {
    heading: '3. Document isolation and AI',
    body: [
      'Every workspace (tenant) is isolated. Your documents are never mixed with another organisation’s data, and retrieval for AI answers is scoped strictly to your workspace.',
      'Documents are not used to train third-party foundation models. AI answers are generated from retrieval over your own documents only.',
    ],
  },
  {
    heading: '4. Data sharing',
    body: [
      'We do not sell personal information.',
      'We share data only with infrastructure providers required to run the service (hosting, database, e-mail delivery), bound by their own data protection commitments.',
      'We disclose information when required by law.',
    ],
  },
  {
    heading: '5. Retention and deletion',
    body: [
      'Account data is retained while your workspace is active. Audit log entries are retained for the life of the workspace because they are part of the evidence record.',
      'When a workspace is deleted, documents, files and personal data are removed; limited billing and security records may be retained where the law requires it.',
    ],
  },
  {
    heading: '6. Security',
    body: [
      'Passwords are hashed with bcrypt. Access tokens are short-lived and held only in memory; sessions use httpOnly cookies.',
      'Files are encrypted at rest and served through short-lived signed URLs. All traffic is encrypted in transit.',
      'Access to production data is restricted, logged and limited to personnel who need it to operate the service.',
    ],
  },
  {
    heading: '7. Your rights',
    body: [
      'You can access and update your profile at any time from the app. You can ask us to export or delete your personal data by contacting us.',
      'You can close your account through your organisation admin or by contacting us.',
    ],
  },
  {
    heading: '8. Cookies',
    body: [
      'TaxVault uses a single essential httpOnly cookie (taxvault_refresh) to keep you signed in. It cannot be read by scripts and is strictly necessary for the service.',
      'We do not use advertising or cross-site tracking cookies.',
    ],
  },
  {
    heading: '9. Changes and contact',
    body: [
      'We will post any changes to this policy on this page with an updated date.',
      'Questions about privacy: hello@taxvault.example.',
    ],
  },
];

export default function PrivacyPage() {
  return (
    <div className="container-page py-16 lg:py-24">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-3xl mb-12"
      >
        <p className="overline">Legal</p>
        <h1 className="mt-3 text-section font-semibold text-ink">Privacy Policy</h1>
        <p className="mt-3 text-sm text-muted">Last updated: December 2026</p>
        <p className="mt-5 text-base leading-relaxed text-muted">
          This policy explains how TaxVault handles personal information. It is written to be read
          — if anything is unclear, contact us and we will explain.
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

      <p className="mt-12 max-w-3xl border-t border-border pt-6 text-xs leading-relaxed text-muted">
        This demonstration uses synthetic (fictional) data only. TaxVault is a document retrieval
        and organisation aid, not a source of legal or tax advice.
      </p>
    </div>
  );
}
