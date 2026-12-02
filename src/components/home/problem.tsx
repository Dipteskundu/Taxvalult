import { FolderSearch, HelpCircle, FileWarning, Clock } from 'lucide-react';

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

/** The problem section (SRS FR-WEB-05, order 2). */
export function Problem() {
  return (
    <section className="border-b border-border bg-surface py-20" aria-labelledby="problem-heading">
      <div className="container-page">
        <p className="overline">The problem</p>
        <h2 id="problem-heading" className="mt-3 max-w-2xl text-section font-semibold text-ink">
          Audit season shouldn’t mean a document hunt.
        </h2>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted">
          Multinational tax teams face repeated audits, and old cases can reopen years later.
          Proving a response is complete shouldn’t depend on who remembers which drive holds the
          file.
        </p>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {problems.map((item) => (
            <div key={item.title} className="rounded-lg border border-border bg-background p-5">
              <item.icon size={20} className="text-accent" aria-hidden="true" />
              <h3 className="mt-3.5 text-sm font-semibold text-ink">{item.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted">{item.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
