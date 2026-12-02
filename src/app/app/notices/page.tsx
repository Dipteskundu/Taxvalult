'use client';

import { PlaceholderPage } from '@/components/app/placeholder-page';

export default function NoticesPage() {
  return (
    <PlaceholderPage
      title="Notices"
      description="Capture an audit notice, extract the key dates and requests with AI assistance, and track the response from intake to submission."
      phase={3}
      willInclude={[
        'Upload or paste a notice; AI suggests dates and document requests',
        'Human confirmation required before any extraction is saved',
        'Response checklist generated from the notice',
        'Deadline reminders at 14, 7 and 1 day',
        'Complete audit trail from notice to submitted response',
      ]}
    />
  );
}
