'use client';

import { PlaceholderPage } from '@/components/app/placeholder-page';

export default function GapAnalysisPage() {
  return (
    <PlaceholderPage
      title="Gap analysis"
      description="Compare a case against a document checklist and see instantly what is Present, Missing or Needs review — before the authority asks for it."
      phase={3}
      willInclude={[
        'Built-in and custom checklists per tax type',
        'Traffic-light status: Present, Missing, Needs review',
        'Match uploaded documents to checklist items automatically',
        'Export a gap report alongside the evidence pack',
        'Progress tracking as the response deadline approaches',
      ]}
    />
  );
}
