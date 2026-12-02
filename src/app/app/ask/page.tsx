'use client';

import { PlaceholderPage } from '@/components/app/placeholder-page';

export default function AskPage() {
  return (
    <PlaceholderPage
      title="Ask"
      description="Ask a question in plain English and get an answer grounded in your own documents — with citations to document and page, or an honest refusal when the evidence is missing."
      phase={2}
      willInclude={[
        'Keyword and semantic search over extracted document text',
        'RAG answers that cite document title and page for every claim',
        '“Not found” responses when evidence is insufficient — no guessing',
        'Scope picker: whole vault, one case or selected documents',
        'Every question and answer written to the audit log',
      ]}
    />
  );
}
