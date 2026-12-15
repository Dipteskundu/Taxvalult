'use client';

import { FolderSearch, HelpCircle, FileWarning, Clock } from 'lucide-react';
import { motion } from 'framer-motion';

const problems = [
  {
    icon: FolderSearch,
    title: 'Evidence scattered everywhere',
    body: 'Shared drives, email threads and paper files. When an authority asks for a past year, the hunt begins.',
  },
  {
    icon: HelpCircle,
    title: 'Answers live in people’s heads',
    body: 'Only one analyst remembers where the working papers are — and they are on leave.',
  },
  {
    icon: FileWarning,
    title: 'Gaps surface too late',
    body: 'Missing challans or acknowledgements are discovered the day the response is due.',
  },
  {
    icon: Clock,
    title: 'Deadlines slip through',
    body: 'Notices arrive with short windows and no single view of what is still outstanding.',
  },
];

export function Problem() {
  return (
    <section className="border-b border-border bg-surface py-20" aria-labelledby="problem-heading">
      <div className="container-page">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <p className="overline">The problem</p>
          <h2 id="problem-heading" className="mt-3 max-w-2xl text-section font-semibold text-ink">
            Audit season shouldn’t mean a document hunt.
          </h2>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted">
            Multinational tax teams face repeated audits, and old cases can reopen years later.
            Proving a response is complete shouldn’t depend on who remembers which drive holds the
            file.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4"
        >
          {problems.map((item, i) => (
            <motion.div
              key={item.title}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 + i * 0.08 }}
              whileHover={{ y: -4 }}
              className="rounded-xl border border-border bg-background p-6 hover-lift glass"
            >
              <item.icon size={20} className="text-accent" aria-hidden="true" />
              <h3 className="mt-3.5 text-sm font-semibold text-ink">{item.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted">{item.body}</p>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
