'use client';

import { ContactDetails, ContactForm } from '@/components/contact/contact-form';
import { Card } from '@/components/ui/primitives';
import { motion } from 'framer-motion';

export default function ContactPage() {
  return (
    <div className="container-page py-16 lg:py-24">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-2xl mb-12"
      >
        <p className="overline">Contact</p>
        <h1 className="mt-3 text-section font-semibold text-ink">Talk to the TaxVault team</h1>
        <p className="mt-4 text-base leading-relaxed text-muted">
          Questions about features, pricing or security? Send us a message and we will get back to
          you within two business days.
        </p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="mt-12 grid gap-10 lg:grid-cols-[1.6fr_1fr] lg:items-start"
      >
        <div className="rounded-xl border border-border bg-surface p-8 sm:p-12 hover-lift glass">
          <Card>
            <ContactForm />
          </Card>
        </div>
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="space-y-4"
        >
          <ContactDetails />
        </motion.div>
      </motion.div>
    </div>
  );
}
