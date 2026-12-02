import {
  Search,
  Sparkles,
  FileCheck2,
  AlertTriangle,
  Bell,
  History,
  Users,
  Lock,
} from 'lucide-react';

const features = [
  {
    icon: Search,
    title: 'Keyword & semantic search',
    body: 'Find evidence by meaning, not just filename — filtered by year, tax type, case and tag.',
  },
  {
    icon: Sparkles,
    title: 'Answers with citations',
    body: 'Ask in plain English and get an answer that cites document and page, or says evidence is missing.',
  },
  {
    icon: FileCheck2,
    title: 'Evidence packs',
    body: 'Select a case’s documents and export a ZIP with an index and manifest of hashes.',
  },
  {
    icon: AlertTriangle,
    title: 'Gap analysis',
    body: 'Compare a case against a checklist and see instantly what is Present, Missing or Needs review.',
  },
  {
    icon: Bell,
    title: 'Deadline reminders',
    body: 'Email reminders at 14, 7 and 1 days before case and checklist deadlines.',
  },
  {
    icon: History,
    title: 'Immutable audit trail',
    body: 'Sign-ins, uploads, views, downloads and exports are logged with user, time and IP.',
  },
  {
    icon: Users,
    title: 'Roles & workspaces',
    body: 'Multi-tenant isolation with five roles, from Org Admin to time-limited external auditor.',
  },
  {
    icon: Lock,
    title: 'Encrypted at rest',
    body: 'Files are encrypted before upload and served only through short-lived signed URLs.',
  },
];

/** Key features grid (SRS FR-WEB-05, order 3). */
export function Features() {
  return (
    <section id="features" className="border-b border-border py-20" aria-labelledby="features-heading">
      <div className="container-page">
        <p className="overline">Features</p>
        <h2 id="features-heading" className="mt-3 max-w-2xl text-section font-semibold text-ink">
          Everything an audit response needs, in one vault.
        </h2>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted">
          From upload to export, TaxVault covers the evidence lifecycle — with AI that always shows
          its sources.
        </p>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((feature) => (
            <div
              key={feature.title}
              className="rounded-lg border border-border bg-background p-5 transition-colors duration-150 hover:border-accent/30"
            >
              <feature.icon size={20} className="text-accent" aria-hidden="true" />
              <h3 className="mt-3.5 text-sm font-semibold text-ink">{feature.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted">{feature.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
