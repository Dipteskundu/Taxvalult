'use client';

/**
 * Documents list (SRS FR-DOC-01..09): the evidence register with drag-and-
 * drop upload, content-signature validation surfaced as clear errors,
 * duplicate detection (FR-DOC-04), ingestion status polling (SRS 3.2 step 6)
 * and filters over status, tax type, document type and free text.
 */
import { use, useRef, useState } from 'react';
import Link from 'next/link';
import { FileText, Search, Upload, X } from 'lucide-react';
import { PageHeader } from '@/components/app/page-header';
import {
  Alert,
  Badge,
  Button,
  EmptyState,
  Field,
  FilterSelect,
  Input,
  Modal,
  Skeleton,
  TBody,
  TD,
  TH,
  THead,
  Table,
  formatBytes,
  formatDate,
  useToast,
} from '@/components/ui/primitives';
import { useAuth } from '@/hooks/use-auth';
import {
  errorMessage,
  uploadDocuments,
  useDocumentList,
  type DocumentFilters,
} from '@/hooks/use-documents';
import {
  ALL_DOCUMENT_STATUSES,
  ALL_DOCUMENT_TYPES,
  ALL_TAX_TYPES,
  DOCUMENT_STATUS_LABELS,
  TAX_TYPE_LABELS,
  DOCUMENT_TYPE_LABELS,
  canUpload,
  documentStatusTone,
  isReadOnly,
} from '@/config/options';
import type { DocumentStatus, DocumentType, TaxType, UploadResponse } from '@/types';

const PAGE_SIZE = 25;
const ACCEPTED = '.pdf,.docx,.xlsx,.csv,.png,.jpg,.jpeg';

export default function DocumentsPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  // Client pages read searchParams through React's `use` (Next 16 async APIs).
  const sp = use(searchParams);
  const { push } = useToast();
  const caseId = typeof sp.caseId === 'string' ? sp.caseId : undefined;

  const [status, setStatus] = useState<DocumentStatus | ''>('');
  const [taxType, setTaxType] = useState<TaxType | ''>('');
  const [docType, setDocType] = useState<DocumentType | ''>('');
  const [query, setQuery] = useState('');
  const [appliedQuery, setAppliedQuery] = useState('');
  const [offset, setOffset] = useState(0);

  const filters: DocumentFilters = {
    caseId,
    status: status || undefined,
    taxType: taxType || undefined,
    docType: docType || undefined,
    q: appliedQuery || undefined,
    limit: PAGE_SIZE,
    offset,
  };

  const { data, loading, error, inFlight, reload } = useDocumentList(filters);

  const hasFilters = Boolean(status || taxType || docType || appliedQuery || caseId);

  function clearFilters() {
    setStatus('');
    setTaxType('');
    setDocType('');
    setQuery('');
    setAppliedQuery('');
    setOffset(0);
  }

  return (
    <>
      <PageHeader
        title="Documents"
        description="Every piece of evidence in this workspace. Files are encrypted at rest and their text is extracted for search."
        actions={
          <UploadButton
            caseId={caseId}
            onUploaded={(result) => {
              if (result.documents.length > 0) {
                push(
                  `${result.documents.length} file${result.documents.length === 1 ? '' : 's'} uploaded and queued for extraction.`,
                  'success',
                );
              }
              void reload();
            }}
          />
        }
      />

      {error && (
        <div className="mb-5">
          <Alert tone="error">{error}</Alert>
        </div>
      )}

      {/* Live indicator while the worker is busy */}
      {inFlight && (
        <div className="mb-4 flex items-center gap-2.5 rounded-md border border-accent/20 bg-accent/5 px-4 py-2.5 text-sm text-ink">
          <span
            className="size-2 shrink-0 animate-pulse rounded-full bg-accent"
            aria-hidden="true"
          />
          Extracting text — this list refreshes automatically.
        </div>
      )}

      {/* Filters */}
      <div className="mb-4 flex flex-wrap items-end gap-3">
        <form
          className="min-w-56 flex-1 sm:max-w-64"
          onSubmit={(e) => {
            e.preventDefault();
            setAppliedQuery(query.trim());
            setOffset(0);
          }}
        >
          <label htmlFor="doc-search" className="block text-xs font-medium text-muted">
            Search
          </label>
          <div className="relative mt-1">
            <Search
              size={14}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted"
              aria-hidden="true"
            />
            <Input
              id="doc-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Title or file name"
              className="h-10 pl-8"
            />
          </div>
        </form>

        <div className="min-w-36">
          <label htmlFor="doc-status" className="block text-xs font-medium text-muted">
            Status
          </label>
          <FilterSelect
            id="doc-status"
            className="mt-1"
            value={status}
            onChange={(e) => {
              setStatus(e.target.value as DocumentStatus | '');
              setOffset(0);
            }}
          >
            <option value="">All statuses</option>
            {ALL_DOCUMENT_STATUSES.map((s) => (
              <option key={s} value={s}>
                {DOCUMENT_STATUS_LABELS[s]}
              </option>
            ))}
          </FilterSelect>
        </div>

        <div className="min-w-40">
          <label htmlFor="doc-taxtype" className="block text-xs font-medium text-muted">
            Tax type
          </label>
          <FilterSelect
            id="doc-taxtype"
            className="mt-1"
            value={taxType}
            onChange={(e) => {
              setTaxType(e.target.value as TaxType | '');
              setOffset(0);
            }}
          >
            <option value="">All tax types</option>
            {ALL_TAX_TYPES.map((t) => (
              <option key={t} value={t}>
                {TAX_TYPE_LABELS[t]}
              </option>
            ))}
          </FilterSelect>
        </div>

        <div className="min-w-44">
          <label htmlFor="doc-type" className="block text-xs font-medium text-muted">
            Document type
          </label>
          <FilterSelect
            id="doc-type"
            className="mt-1"
            value={docType}
            onChange={(e) => {
              setDocType(e.target.value as DocumentType | '');
              setOffset(0);
            }}
          >
            <option value="">All types</option>
            {ALL_DOCUMENT_TYPES.map((t) => (
              <option key={t} value={t}>
                {DOCUMENT_TYPE_LABELS[t]}
              </option>
            ))}
          </FilterSelect>
        </div>

        {hasFilters && (
          <Button variant="ghost" size="sm" onClick={clearFilters}>
            <X size={13} aria-hidden="true" />
            Clear
          </Button>
        )}
      </div>

      {/* List */}
      <div className="overflow-hidden rounded-lg border border-border bg-background">
        {loading ? (
          <div className="space-y-3 p-5">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-12 w-full" />
            ))}
          </div>
        ) : !data || data.items.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={<FileText size={26} />}
              title={hasFilters ? 'No documents match these filters' : 'No documents yet'}
              description={
                hasFilters
                  ? 'Try clearing the filters or searching for something else.'
                  : 'Upload PDFs, DOCX, XLSX, CSV, PNG or JPG files. TaxVault extracts their text so they become searchable.'
              }
              action={
                hasFilters ? (
                  <Button variant="secondary" size="sm" onClick={clearFilters}>
                    Clear filters
                  </Button>
                ) : undefined
              }
            />
          </div>
        ) : (
          <Table className="min-w-[880px]">
            <THead>
              <TH>Document</TH>
              <TH>Type</TH>
              <TH>Tax</TH>
              <TH>Status</TH>
              <TH>Size</TH>
              <TH>Uploaded</TH>
            </THead>
            <TBody>
              {data.items.map((doc) => (
                <tr key={doc.id} className="transition-colors duration-150 hover:bg-surface/60">
                  <TD>
                    <Link
                      href={`/app/documents/${doc.id}`}
                      className="block font-medium text-ink underline-offset-4 hover:text-accent hover:underline"
                    >
                      {doc.title}
                    </Link>
                    <p className="mt-0.5 max-w-72 truncate text-xs text-muted">
                      {doc.originalName}
                      {doc.tags.length > 0 ? ` · ${doc.tags.join(', ')}` : ''}
                    </p>
                  </TD>
                  <TD className="whitespace-nowrap text-xs text-muted">
                    {doc.docType ? DOCUMENT_TYPE_LABELS[doc.docType] : '—'}
                  </TD>
                  <TD className="whitespace-nowrap text-xs text-muted">
                    {doc.taxType ? TAX_TYPE_LABELS[doc.taxType] : '—'}
                    {doc.taxYear ? ` · ${doc.taxYear}` : ''}
                  </TD>
                  <TD className="whitespace-nowrap">
                    <Badge tone={documentStatusTone(doc.status)}>
                      {DOCUMENT_STATUS_LABELS[doc.status]}
                    </Badge>
                    {doc.status === 'failed' && doc.statusReason && (
                      <p className="mt-1 max-w-56 text-xs leading-snug text-danger">
                        {doc.statusReason}
                      </p>
                    )}
                  </TD>
                  <TD className="whitespace-nowrap text-xs text-muted">
                    {formatBytes(doc.sizeBytes)}
                  </TD>
                  <TD className="whitespace-nowrap text-xs text-muted">
                    {formatDate(doc.createdAt)}
                    {doc.uploaderName ? (
                      <span className="block text-[11px] opacity-80">{doc.uploaderName}</span>
                    ) : null}
                  </TD>
                </tr>
              ))}
            </TBody>
          </Table>
        )}
      </div>

      {/* Pagination */}
      {!loading && data && data.total > PAGE_SIZE && (
        <div className="mt-4 flex items-center justify-between">
          <p className="text-xs text-muted">
            Showing {offset + 1}–{Math.min(offset + PAGE_SIZE, data.total)} of {data.total}
          </p>
          <div className="flex gap-2">
            <Button
              variant="secondary"
              size="sm"
              disabled={offset === 0}
              onClick={() => setOffset((o) => Math.max(0, o - PAGE_SIZE))}
            >
              Previous
            </Button>
            <Button
              variant="secondary"
              size="sm"
              disabled={offset + PAGE_SIZE >= data.total}
              onClick={() => setOffset((o) => o + PAGE_SIZE)}
            >
              Next
            </Button>
          </div>
        </div>
      )}

      <p className="mt-4 text-xs leading-relaxed text-muted">
        TaxVault does not give legal or tax advice. This demonstration uses synthetic data only.
      </p>
    </>
  );
}

/* ---------------------------------------------------------------------------
 * Upload: drag-and-drop zone + metadata dialog (FR-DOC-01..04)
 * ------------------------------------------------------------------------- */
function UploadButton({
  caseId,
  onUploaded,
}: {
  caseId?: string;
  onUploaded: (result: UploadResponse) => void;
}) {
  const { user } = useAuth();
  const allowed = canUpload(user?.role);
  const readOnly = isReadOnly(user?.role);
  const [open, setOpen] = useState(false);

  if (!allowed || readOnly) {
    return <Badge tone="neutral">Read-only</Badge>;
  }

  return (
    <>
      <Button size="sm" onClick={() => setOpen(true)}>
        <Upload size={15} aria-hidden="true" />
        Upload
      </Button>
      <UploadDialog
        open={open}
        onClose={() => setOpen(false)}
        caseId={caseId}
        onUploaded={onUploaded}
      />
    </>
  );
}

function UploadDialog({
  open,
  onClose,
  caseId,
  onUploaded,
}: {
  open: boolean;
  onClose: () => void;
  caseId?: string;
  onUploaded: (result: UploadResponse) => void;
}) {
  const [files, setFiles] = useState<File[]>([]);
  const [dragging, setDragging] = useState(false);
  const [title, setTitle] = useState('');
  const [docType, setDocType] = useState<DocumentType | ''>('');
  const [taxType, setTaxType] = useState<TaxType | ''>('');
  const [taxYear, setTaxYear] = useState('');
  const [tags, setTags] = useState('');
  const [confidentiality, setConfidentiality] = useState('internal');
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [duplicates, setDuplicates] = useState<UploadResponse['duplicates']>([]);
  const inputRef = useRef<HTMLInputElement>(null);

  function reset() {
    setFiles([]);
    setTitle('');
    setDocType('');
    setTaxType('');
    setTaxYear('');
    setTags('');
    setConfidentiality('internal');
    setError(null);
    setDuplicates([]);
    setUploading(false);
  }

  function addFiles(incoming: FileList | File[]) {
    setError(null);
    setDuplicates([]);
    const next = [...files];
    for (const file of Array.from(incoming)) {
      if (next.some((f) => f.name === file.name && f.size === file.size)) continue;
      next.push(file);
    }
    setFiles(next);
  }

  async function submit(allowDuplicate = false) {
    if (files.length === 0) return;
    setUploading(true);
    setError(null);
    try {
      const result = await uploadDocuments({
        files,
        title: title.trim() || undefined,
        docType: docType || undefined,
        taxType: taxType || undefined,
        taxYear: taxYear ? Number(taxYear) : undefined,
        tags: tags
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean),
        confidentiality,
        caseId,
        allowDuplicate,
      });

      if (result.duplicates.length > 0 && result.documents.length === 0) {
        // Everything was held back — show the warning and offer "upload anyway".
        setDuplicates(result.duplicates);
        setUploading(false);
        return;
      }

      onUploaded(result);
      reset();
      onClose();
    } catch (err) {
      setError(errorMessage(err, 'Upload failed.'));
      setUploading(false);
    }
  }

  return (
    <Modal
      open={open}
      onClose={() => {
        if (!uploading) {
          reset();
          onClose();
        }
      }}
      title="Upload evidence"
      description="PDF, DOCX, XLSX, CSV, PNG or JPG. Files are validated by content, encrypted at rest, then queued for text extraction."
      width="max-w-2xl"
      footer={
        <>
          <span className="mr-auto text-xs text-muted">
            {files.length > 0
              ? `${files.length} file${files.length === 1 ? '' : 's'} · ${formatBytes(
                  files.reduce((sum, f) => sum + f.size, 0),
                )}`
              : 'No files selected'}
          </span>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              reset();
              onClose();
            }}
            disabled={uploading}
          >
            Cancel
          </Button>
          <Button
            size="sm"
            onClick={() => void submit(false)}
            loading={uploading}
            disabled={files.length === 0}
          >
            <Upload size={14} aria-hidden="true" />
            Upload
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        {error && <Alert tone="error">{error}</Alert>}

        {duplicates.length > 0 && (
          <Alert tone="warning">
            <p className="font-medium">Possible duplicates detected</p>
            <ul className="mt-1.5 space-y-1">
              {duplicates.map((dup) => (
                <li key={dup.fileName} className="text-xs leading-relaxed">
                  <Link
                    href={`/app/documents/${dup.existingDocumentId}`}
                    className="font-medium text-accent underline-offset-4 hover:underline"
                    onClick={onClose}
                  >
                    {dup.existingTitle}
                  </Link>{' '}
                  already contains identical content ({dup.fileName}).
                </li>
              ))}
            </ul>
            <div className="mt-2.5 flex gap-2">
              <Button size="sm" variant="secondary" onClick={() => void submit(true)}>
                Upload anyway
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => {
                  setDuplicates([]);
                  setFiles([]);
                }}
              >
                Cancel
              </Button>
            </div>
          </Alert>
        )}

        {/* Drop zone */}
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            addFiles(e.dataTransfer.files);
          }}
          className={`rounded-lg border-2 border-dashed px-6 py-8 text-center transition-colors duration-150 ${
            dragging ? 'border-accent bg-accent/5' : 'border-border bg-surface/50'
          }`}
        >
          <Upload
            size={24}
            className={`mx-auto ${dragging ? 'text-accent' : 'text-muted'}`}
            aria-hidden="true"
          />
          <p className="mt-2.5 text-sm font-medium text-ink">
            Drag files here, or{' '}
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="text-accent underline-offset-4 hover:underline"
            >
              browse
            </button>
          </p>
          <p className="mt-1 text-xs text-muted">
            Up to 50 MB each. Content is checked — renaming a file does not change its type.
          </p>
          <input
            ref={inputRef}
            type="file"
            multiple
            accept={ACCEPTED}
            className="hidden"
            onChange={(e) => {
              if (e.target.files) addFiles(e.target.files);
              e.target.value = '';
            }}
          />
        </div>

        {/* Selected files */}
        {files.length > 0 && (
          <ul className="divide-y divide-border rounded-md border border-border">
            {files.map((file, index) => (
              <li key={`${file.name}-${index}`} className="flex items-center gap-3 px-3.5 py-2.5">
                <FileText size={15} className="shrink-0 text-muted" aria-hidden="true" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm text-ink">{file.name}</span>
                  <span className="text-xs text-muted">{formatBytes(file.size)}</span>
                </span>
                <button
                  type="button"
                  aria-label={`Remove ${file.name}`}
                  onClick={() => setFiles((list) => list.filter((_, i) => i !== index))}
                  className="shrink-0 rounded p-1 text-muted transition-colors duration-150 hover:bg-surface hover:text-danger"
                >
                  <X size={14} aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        )}

        {/* Shared metadata for the batch */}
        <div className="grid gap-4 sm:grid-cols-2">
          <Field id="up-title" label="Title" hint="Leave blank to use the file name">
            <Input
              id="up-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Supplier invoice INV-2024-018"
              maxLength={200}
            />
          </Field>
          <Field id="up-doctype" label="Document type">
            <FilterSelect
              id="up-doctype"
              value={docType}
              onChange={(e) => setDocType(e.target.value as DocumentType | '')}
            >
              <option value="">Not set</option>
              {ALL_DOCUMENT_TYPES.map((t) => (
                <option key={t} value={t}>
                  {DOCUMENT_TYPE_LABELS[t]}
                </option>
              ))}
            </FilterSelect>
          </Field>
          <Field id="up-taxtype" label="Tax type">
            <FilterSelect
              id="up-taxtype"
              value={taxType}
              onChange={(e) => setTaxType(e.target.value as TaxType | '')}
            >
              <option value="">Not set</option>
              {ALL_TAX_TYPES.map((t) => (
                <option key={t} value={t}>
                  {TAX_TYPE_LABELS[t]}
                </option>
              ))}
            </FilterSelect>
          </Field>
          <Field id="up-year" label="Tax year">
            <Input
              id="up-year"
              type="number"
              min={1990}
              max={2200}
              value={taxYear}
              onChange={(e) => setTaxYear(e.target.value)}
              placeholder="2024"
            />
          </Field>
          <Field id="up-tags" label="Tags" hint="Comma-separated">
            <Input
              id="up-tags"
              value={tags}
              onChange={(e) => setTags(e.target.value)}
              placeholder="invoice, Q3, apex"
            />
          </Field>
          <Field id="up-conf" label="Confidentiality">
            <FilterSelect
              id="up-conf"
              value={confidentiality}
              onChange={(e) => setConfidentiality(e.target.value)}
            >
              <option value="internal">Internal</option>
              <option value="public">Public</option>
              <option value="confidential">Confidential</option>
            </FilterSelect>
          </Field>
        </div>

        {caseId && (
          <p className="rounded-md bg-surface px-3 py-2 text-xs text-muted">
            These files will be linked to the current case.
          </p>
        )}
      </div>
    </Modal>
  );
}
