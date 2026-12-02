'use client';

import { PlaceholderPage } from '@/components/app/placeholder-page';

export default function DocumentsPage() {
  return (
    <PlaceholderPage
      title="Documents"
      description="Upload PDFs, DOCX and XLSX files up to 50 MB. TaxVault extracts text (OCR for scans), tags metadata, encrypts the file at index time and makes it searchable."
      phase={2}
      willInclude={[
        'Drag-and-drop upload with progress and hash verification',
        'OCR for scanned PDFs so their text becomes searchable',
        'Automatic metadata extraction: dates, amounts, reference numbers',
        'Tagging and filtering by year, tax type, category and status',
        'Secure download through short-lived signed URLs',
      ]}
    />
  );
}
