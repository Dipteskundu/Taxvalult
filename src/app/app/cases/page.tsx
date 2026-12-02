'use client';

import { PlaceholderPage } from '@/components/app/placeholder-page';

export default function CasesPage() {
  return (
    <PlaceholderPage
      title="Cases"
      description="Group evidence under a case with tax type, fiscal year, authority, status and deadline, so every request is scoped from day one."
      phase={2}
      willInclude={[
        'Create and edit cases with tax type, year, authority and status',
        'Deadline tracking with reminders at 14, 7 and 1 day',
        'Per-case checklists of required document categories',
        'Full-text and semantic search scoped to a case',
        'Audit trail of every view, edit and export',
      ]}
    />
  );
}
