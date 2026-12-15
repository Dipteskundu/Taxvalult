'use client';

import { ShieldCheck, KeyRound, EyeOff, ServerCog, ScrollText, Users } from 'lucide-react';
import { motion } from 'framer-motion';

const controls = [
  {
    icon: KeyRound,
    title: 'Strong authentication',
    body: 'bcrypt password hashing, generic sign-in errors, account lockout after repeated failures and 15-minute access tokens held only in memory.',
  },
  {
    icon: ShieldCheck,
    title: 'Isolated workspaces',
    body: 'Every request carries a tenant id. Data, files and AI retrieval are scoped to your organisation — nothing leaks across tenants.',
  },
  {
    icon: EyeOff,
    title: 'Encrypted files',
    body: 'Documents are encrypted before upload and downloaded through short-lived signed URLs. Nothing is served from a public bucket.',
  },
  {
    icon: ServerCog,
    title: 'Secure by default',
    body: 'HTTPS everywhere, security headers, strict CORS on a single origin, and rate limits on sign-in, registration and the contact form.',
  },
  {
    icon: ScrollText,
    title: 'Append-only audit log',
    body: 'Sign-ins, uploads, views, downloads and exports are recorded with user, time and IP. Entries cannot be edited or deleted.',
  },
  {
    icon: Users,
    title: 'Role-based access',
    body: 'Five roles from Org Admin to time-limited external auditor, so an outside reviewer sees exactly what they need — and nothing else.',
  },
];

export function Security() {
  return (
    <section id="security" className="border-b border-border bg-surface py-20" aria-labelledby="security-heading">
      <div className="container-page">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <p className="overline">Security</p>
          <h2 id="security-heading" className="mt-3 max-w-2xl text-section font-semibold text-ink">
            Built for evidence you can’t afford to lose.
          </h2>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted">
            Tax records are among the most sensitive documents a company holds. TaxVault treats
            every file, session and query as if an auditor is watching — because one day they will be.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
        >
          {controls.map((item, i) => (
            <motion.div
              key={item.title}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 + i * 0.08 }}
              whileHover={{ y: -6 }}
              className="rounded-xl border border-border bg-background p-6 hover-lift glass"
            >
              <item.icon size={20} className="text-accent" aria-hidden="true" />
              <h3 className="mt-3.5 text-sm font-semibold text-ink">{item.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted">{item.body}</p>
            </motion.div>
          ))}
        </motion.div>

        <p className="mt-8 max-w-3xl text-xs leading-relaxed text-muted">
          This demonstration runs on synthetic (fictional) data only. TaxVault is a document
          retrieval and organisation aid, not a source of legal or tax advice.
        </p>
      </div>
    </section>
  );
}
