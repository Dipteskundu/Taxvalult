'use client';

/**
 * Document detail (SRS FR-DOC-05..10): metadata, inline preview and download
 * through short-lived signed URLs (NFR-S-04), version history (FR-DOC-08),
 * extraction retry (FR-DOC-07) and the soft-delete/restore window (FR-DOC-10).
 */
import { use, useRef, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  Download,
  FileText,
  History,
  Link2,
  Pencil,
  RefreshCw,
  RotateCcw,
  ShieldAlert,
  Trash2,
  Upload,
} from 'lucide-react';
import { PageHeader } from '@/components/app/page-header';
import {
  Alert,
  Badge,
  Button,
  Card,
  Field,
  FilterSelect,
  Input,
  Modal,
  Skeleton,
  formatBytes,
  formatDateTime,
  useToast,
} from '@/components/ui/primitives';
import { ApiError, getSignedFileUrl } from '@/lib/api-client';
import { useAuth } from '@/hooks/use-auth';
import {
  deleteDocument,
  errorMessage,
  purgeDocument,
  restoreDocument,
  retryDocument,
  updateDocument,
  uploadDocumentVersion,
  useDocument,
} from '@/hooks/use-documents';
import {
  ALL_CONFIDENTIALITY_LEVELS,
  ALL_DOCUMENT_TYPES,
  ALL_TAX_TYPES,
  CASE_STATUS_LABELS,
  CONFIDENTIALITY_LABELS,
  DOCUMENT_STATUS_LABELS,
  DOCUMENT_TYPE_LABELS,
  TAX_TYPE_LABELS,
  canPurge,
  canUpload,
  documentStatusTone,
  isReadOnly,
} from '@/config/options';
import type { ConfidentialityLevel } from '@/types';

export default function DocumentDetailPage({
  params,
}: {
  params: Promise<{ documentId: string }>;
}) {
  const { documentId } = use(params);
  return <DocumentDetail documentId={documentId} />;
}

function DocumentDetail({ documentId }: { documentId: string }) {
  const { user } = useAuth();
  const { push } = useToast();
  const { data, loading, error, inFlight, reload } = useDocument(documentId);

  const [editOpen, setEditOpen] = useState(false);
  const [versionOpen, setVersionOpen] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [confirmPurge, setConfirmPurge] = useState(false);
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const doc = data?.document;
  const readOnly = isReadOnly(user?.role);
  const mayUpload = canUpload(user?.role);
  const mayPurge = canPurge(user?.role);
  const isDeleted = Boolean(doc?.deletedAt);

  async function run(action: () => Promise<void>, successMessage: string) {
    setBusy(true);
    setActionError(null);
    try {
      await action();
      push(successMessage, 'success');
      await reload();
    } catch (err) {
      setActionError(errorMessage(err, 'The action could not be completed.'));
    } finally {
      setBusy(false);
    }
  }

  /** Mint a signed URL and open it for download (NFR-S-04). */
  async function download() {
    setBusy(true);
    setActionError(null);
    try {
      const href = await getSignedFileUrl(documentId, 'attachment');
      const a = document.createElement('a');
      a.href = href;
      a.rel = 'noopener';
      document.body.appendChild(a);
      a.click();
      a.remove();
    } catch (err) {
      setActionError(
        err instanceof ApiError ? err.message : 'Could not create the download link.',
      );
    } finally {
      setBusy(false);
    }
  }

  /** Mint a signed URL for inline preview. */
  async function preview() {
    setBusy(true);
    setActionError(null);
    try {
      const href = await getSignedFileUrl(documentId, 'inline');
      window.open(href, '_blank', 'noopener,noreferrer');
    } catch (err) {
      setActionError(err instanceof ApiError ? err.message : 'Could not open the preview.');
    } finally {
      setBusy(false);
    }
  }

  if (loading) {
    return (
      <>
        <PageHeader title="Loading document…" />
        <div className="space-y-4">
          <Skeleton className="h-40 w-full" />
          <Skeleton className="h-64 w-full" />
        </div>
      </>
    );
  }

  if (error || !doc) {
    return (
      <>
        <PageHeader title="Document" />
        <Alert tone="error">{error ?? 'Document not found in your organization.'}</Alert>
        <Link href="/app/documents" className="mt-4 inline-block">
          <Button variant="secondary" size="sm">
            <ArrowLeft size={14} aria-hidden="true" />
            Back to documents
          </Button>
        </Link>
      </>
    );
  }

  const canPreview =
    doc.mimeType === 'application/pdf' || doc.mimeType.startsWith('image/');

  return (
    <>
      <div className="mb-4">
        <Link
          href="/app/documents"
          className="inline-flex items-center gap-1.5 text-sm text-muted transition-colors duration-150 hover:text-ink"
        >
          <ArrowLeft size={14} aria-hidden="true" />
          Documents
        </Link>
      </div>

      <PageHeader
        title={doc.title}
        description={`${doc.originalName} · ${formatBytes(doc.sizeBytes)} · uploaded ${formatDateTime(doc.createdAt)}`}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone={documentStatusTone(doc.status)}>
              {DOCUMENT_STATUS_LABELS[doc.status]}
            </Badge>
            {!readOnly && !isDeleted && (
              <>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => void download()}
                  disabled={busy}
                >
                  <Download size={14} aria-hidden="true" />
                  Download
                </Button>
                <Button variant="secondary" size="sm" onClick={() => setEditOpen(true)}>
                  <Pencil size={14} aria-hidden="true" />
                  Edit
                </Button>
              </>
            )}
          </div>
        }
      />

      {actionError && (
        <div className="mb-5">
          <Alert tone="error">{actionError}</Alert>
        </div>
      )}

      {isDeleted && (
        <div className="mb-5">
          <Alert tone="warning">
            <p className="font-medium">This document is deleted</p>
            <p className="mt-1 text-xs leading-relaxed">
              It stays recoverable until {formatDateTime(restorableUntil(doc.deletedAt))}. An Org
              Admin can purge it permanently before then.
            </p>
            {!readOnly && (
              <div className="mt-2.5 flex gap-2">
                <Button
                  size="sm"
                  variant="secondary"
                  loading={busy}
                  onClick={() =>
                    void run(() => restoreDocument(documentId), 'Document restored.')
                  }
                >
                  <RotateCcw size={14} aria-hidden="true" />
                  Restore
                </Button>
                {mayPurge && (
                  <Button
                    size="sm"
                    variant="danger"
                    onClick={() => setConfirmPurge(true)}
                    disabled={busy}
                  >
                    Purge permanently
                  </Button>
                )}
              </div>
            )}
          </Alert>
        </div>
      )}

      {/* Ingestion status (FR-DOC-07) */}
      {doc.status === 'failed' && !isDeleted && (
        <div className="mb-5">
          <Alert tone="error">
            <p className="font-medium">Text extraction failed</p>
            <p className="mt-1 text-xs leading-relaxed">{doc.statusReason ?? 'Unknown reason.'}</p>
            {!readOnly && (
              <div className="mt-2.5">
                <Button
                  size="sm"
                  variant="secondary"
                  loading={busy}
                  onClick={() =>
                    void run(() => retryDocument(documentId), 'Extraction queued again.')
                  }
                >
                  <RefreshCw size={14} aria-hidden="true" />
                  Retry extraction
                </Button>
              </div>
            )}
          </Alert>
        </div>
      )}

      {inFlight && (
        <div className="mb-5 flex items-center gap-2.5 rounded-md border border-accent/20 bg-accent/5 px-4 py-2.5 text-sm text-ink">
          <span className="size-2 shrink-0 animate-pulse rounded-full bg-accent" aria-hidden="true" />
          {doc.status === 'processing'
            ? 'Extracting text — this page refreshes automatically.'
            : 'Waiting to be processed — this page refreshes automatically.'}
        </div>
      )}

      <div className="grid min-w-0 grid-cols-1 gap-6 lg:grid-cols-[1.6fr_1fr] lg:items-start">
        {/* Left: preview / file */}
        <div className="min-w-0 space-y-6">
          <Card>
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-sm font-semibold text-ink">File</h2>
              {!isDeleted && (
                <div className="flex gap-2">
                  {canPreview && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => void preview()}
                      disabled={busy}
                    >
                      Preview
                    </Button>
                  )}
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => void download()}
                    disabled={busy}
                  >
                    <Download size={14} aria-hidden="true" />
                    Download
                  </Button>
                </div>
              )}
            </div>

            {/* Preview area */}
            {canPreview && !isDeleted ? (
              <PreviewPanel documentId={documentId} mimeType={doc.mimeType} title={doc.title} />
            ) : (
              <div className="mt-4 flex items-center gap-3.5 rounded-md border border-dashed border-border bg-surface/50 px-4 py-5">
                <FileText size={22} className="shrink-0 text-muted" aria-hidden="true" />
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-ink">{doc.originalName}</p>
                  <p className="text-xs text-muted">
                    {doc.mimeType} · {formatBytes(doc.sizeBytes)}
                  </p>
                </div>
              </div>
            )}

            <p className="mt-3 flex items-start gap-1.5 text-xs leading-relaxed text-muted">
              <ShieldAlert size={12} className="mt-0.5 shrink-0" aria-hidden="true" />
              Download links are signed and expire after 5 minutes. Every view and download is
              recorded in the audit trail.
            </p>
          </Card>

          {/* Metadata */}
          <Card>
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-sm font-semibold text-ink">Metadata</h2>
              {!readOnly && !isDeleted && (
                <Button variant="ghost" size="sm" onClick={() => setEditOpen(true)}>
                  <Pencil size={14} aria-hidden="true" />
                  Edit
                </Button>
              )}
            </div>
            <dl className="mt-4 grid gap-x-6 gap-y-4 sm:grid-cols-2">
              <Fact label="Document type">
                {doc.docType ? DOCUMENT_TYPE_LABELS[doc.docType] : '—'}
              </Fact>
              <Fact label="Tax type">
                {doc.taxType ? TAX_TYPE_LABELS[doc.taxType] : '—'}
                {doc.taxYear ? ` · ${doc.taxYear}` : ''}
              </Fact>
              <Fact label="Counterparty">{doc.counterparty ?? '—'}</Fact>
              <Fact label="Confidentiality">
                {CONFIDENTIALITY_LABELS[doc.confidentiality]}
              </Fact>
              <Fact label="Tags">
                {doc.tags.length > 0 ? (
                  <span className="flex flex-wrap gap-1.5">
                    {doc.tags.map((tag) => (
                      <Badge key={tag}>{tag}</Badge>
                    ))}
                  </span>
                ) : (
                  '—'
                )}
              </Fact>
              <Fact label="SHA-256">
                <span className="block max-w-56 truncate font-mono text-xs" title={doc.sha256}>
                  {doc.sha256}
                </span>
              </Fact>
              <Fact label="Text extracted">
                {doc.hasExtractedText ? (
                  <>
                    Yes{doc.extractedAt ? ` · ${formatDateTime(doc.extractedAt)}` : ''}
                  </>
                ) : (
                  'Not yet'
                )}
              </Fact>
              <Fact label="Uploaded by">{doc.uploaderName ?? '—'}</Fact>
            </dl>
          </Card>
        </div>

        {/* Right: cases, versions */}
        <div className="min-w-0 space-y-6">
          {/* Linked cases */}
          <Card>
            <div className="flex items-center gap-2">
              <Link2 size={15} className="text-muted" aria-hidden="true" />
              <h2 className="text-sm font-semibold text-ink">Linked cases</h2>
            </div>
            {data && data.cases.length > 0 ? (
              <ul className="mt-3 divide-y divide-border">
                {data.cases.map((c) => (
                  <li key={c.id} className="py-2.5">
                    <Link
                      href={`/app/cases/${c.id}`}
                      className="block truncate text-sm font-medium text-ink underline-offset-4 hover:text-accent hover:underline"
                    >
                      {c.title}
                    </Link>
                    <p className="mt-0.5 flex items-center gap-2 text-xs text-muted">
                      <Badge tone="neutral">{CASE_STATUS_LABELS[c.status]}</Badge>
                      {c.caseNumber ?? ''}
                    </p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 rounded-md border border-dashed border-border px-3 py-4 text-center text-sm text-muted">
                Not linked to a case yet.
              </p>
            )}
          </Card>

          {/* Versions (FR-DOC-08) */}
          <Card>
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <History size={15} className="text-muted" aria-hidden="true" />
                <h2 className="text-sm font-semibold text-ink">Versions</h2>
              </div>
              {!readOnly && !isDeleted && mayUpload && (
                <Button variant="ghost" size="sm" onClick={() => setVersionOpen(true)}>
                  <Upload size={14} aria-hidden="true" />
                  New version
                </Button>
              )}
            </div>
            <p className="mt-0.5 text-xs text-muted">
              Files are never overwritten — each upload supersedes the last and keeps the history.
            </p>

            <ol className="mt-3 divide-y divide-border">
              {/* Current file is always version 1+ (versions table holds prior ones) */}
              <li className="flex items-center gap-3 py-2.5">
                <span className="inline-flex size-7 shrink-0 items-center justify-center rounded-full bg-accent/10 text-xs font-semibold text-accent">
                  {((data?.versions.length ?? 0) + 1)}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm text-ink">{doc.originalName}</span>
                  <span className="text-xs text-muted">
                    {formatBytes(doc.sizeBytes)} · current · {formatDateTime(doc.createdAt)}
                  </span>
                </span>
              </li>
              {data?.versions.map((v) => (
                <li key={v.id} className="flex items-center gap-3 py-2.5">
                  <span className="inline-flex size-7 shrink-0 items-center justify-center rounded-full bg-surface text-xs font-semibold text-muted">
                    {v.version}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm text-ink">{v.originalName}</span>
                    <span className="text-xs text-muted">
                      {formatBytes(v.sizeBytes)} · {formatDateTime(v.createdAt)}
                    </span>
                  </span>
                </li>
              ))}
              {data && data.versions.length === 0 && (
                <li className="py-2.5 text-xs text-muted">No previous versions.</li>
              )}
            </ol>
          </Card>

          {/* Danger zone */}
          {!isDeleted && !readOnly && (
            <Card className="border-danger/30">
              <h2 className="text-sm font-semibold text-danger">Delete</h2>
              <p className="mt-1.5 text-xs leading-relaxed text-muted">
                Soft-deleted documents can be restored for 30 days. An Org Admin can purge them
                permanently, which removes the stored file too.
              </p>
              <div className="mt-3.5 flex flex-wrap gap-2">
                <Button variant="secondary" size="sm" onClick={() => setConfirmDelete(true)}>
                  <Trash2 size={14} aria-hidden="true" />
                  Delete document
                </Button>
                {mayPurge && (
                  <Button variant="danger" size="sm" onClick={() => setConfirmPurge(true)}>
                    Purge permanently
                  </Button>
                )}
              </div>
            </Card>
          )}
        </div>
      </div>

      {/* Dialogs */}
      <EditDocumentDialog
        open={editOpen}
        onClose={() => setEditOpen(false)}
        documentId={documentId}
        initial={{
          title: doc.title,
          docType: doc.docType ?? '',
          taxType: doc.taxType ?? '',
          taxYear: doc.taxYear ? String(doc.taxYear) : '',
          counterparty: doc.counterparty ?? '',
          tags: doc.tags.join(', '),
          confidentiality: doc.confidentiality,
        }}
        onSaved={() => {
          setEditOpen(false);
          push('Metadata updated.', 'success');
          void reload();
        }}
      />

      <NewVersionDialog
        open={versionOpen}
        onClose={() => setVersionOpen(false)}
        documentId={documentId}
        onUploaded={(version) => {
          setVersionOpen(false);
          push(`Version ${version} uploaded and queued for extraction.`, 'success');
          void reload();
        }}
      />

      <ConfirmDialog
        open={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        title="Delete this document?"
        body="It moves to the restore window and can be recovered for 30 days. Linked cases keep their history."
        confirmLabel="Delete"
        loading={busy}
        onConfirm={() => {
          setConfirmDelete(false);
          void run(() => deleteDocument(documentId), 'Document deleted. Restorable for 30 days.');
        }}
      />

      <ConfirmDialog
        open={confirmPurge}
        onClose={() => setConfirmPurge(false)}
        title="Purge permanently?"
        body="This removes the database rows and the encrypted file from storage. It cannot be undone, and the action is recorded in the audit trail."
        confirmLabel="Purge"
        loading={busy}
        onConfirm={() => {
          setConfirmPurge(false);
          void run(() => purgeDocument(documentId), 'Document purged.');
        }}
      />

      <p className="mt-6 text-xs leading-relaxed text-muted">
        TaxVault does not give legal or tax advice.
      </p>
    </>
  );
}

/* ---------------------------------------------------------------------------
 * Pieces
 * ------------------------------------------------------------------------- */
function Fact({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <dt className="text-xs font-medium uppercase tracking-wide text-muted">{label}</dt>
      <dd className="mt-1 text-sm text-ink">{children}</dd>
    </div>
  );
}

/** 30-day restore window, mirroring the server's soft-delete policy. */
function restorableUntil(deletedAt: string | null): string {
  const base = deletedAt ? new Date(deletedAt) : new Date();
  return new Date(base.getTime() + 30 * 24 * 60 * 60 * 1000).toISOString();
}

function PreviewPanel({
  documentId,
  mimeType,
  title,
}: {
  documentId: string;
  mimeType: string;
  title: string;
}) {
  const [src, setSrc] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);

  async function load() {
    try {
      setSrc(await getSignedFileUrl(documentId, 'inline'));
      setFailed(false);
    } catch {
      setFailed(true);
    }
  }

  if (failed) {
    return (
      <div className="mt-4 rounded-md border border-dashed border-border px-4 py-6 text-center text-sm text-muted">
        The preview link could not be created.{' '}
        <button type="button" onClick={() => void load()} className="text-accent hover:underline">
          Try again
        </button>
      </div>
    );
  }

  if (!src) {
    return (
      <div className="mt-4">
        <Skeleton className="h-72 w-full" />
        <div className="mt-2 text-center">
          <Button variant="ghost" size="sm" onClick={() => void load()}>
            Load preview
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="mt-4 overflow-hidden rounded-md border border-border">
      {mimeType === 'application/pdf' ? (
        <iframe
          src={src}
          title={`Preview of ${title}`}
          className="h-[28rem] w-full bg-surface"
        />
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt={title}
          className="max-h-[28rem] w-full bg-surface object-contain"
        />
      )}
    </div>
  );
}

function EditDocumentDialog({
  open,
  onClose,
  documentId,
  initial,
  onSaved,
}: {
  open: boolean;
  onClose: () => void;
  documentId: string;
  initial: {
    title: string;
    docType: string;
    taxType: string;
    taxYear: string;
    counterparty: string;
    tags: string;
    confidentiality: ConfidentialityLevel;
  };
  onSaved: () => void;
}) {
  const [title, setTitle] = useState(initial.title);
  const [docType, setDocType] = useState(initial.docType);
  const [taxType, setTaxType] = useState(initial.taxType);
  const [taxYear, setTaxYear] = useState(initial.taxYear);
  const [counterparty, setCounterparty] = useState(initial.counterparty);
  const [tags, setTags] = useState(initial.tags);
  const [confidentiality, setConfidentiality] = useState(initial.confidentiality);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [seeded, setSeeded] = useState(open);
  if (open && !seeded) {
    setSeeded(true);
    setTitle(initial.title);
    setDocType(initial.docType);
    setTaxType(initial.taxType);
    setTaxYear(initial.taxYear);
    setCounterparty(initial.counterparty);
    setTags(initial.tags);
    setConfidentiality(initial.confidentiality);
    setError(null);
  }
  if (!open && seeded) setSeeded(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      await updateDocument(documentId, {
        title: title.trim(),
        docType: docType || null,
        taxType: taxType || null,
        taxYear: taxYear ? Number(taxYear) : null,
        counterparty: counterparty.trim() || null,
        tags: tags
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean),
        confidentiality,
      });
      onSaved();
    } catch (err) {
      setError(errorMessage(err, 'Could not save the metadata.'));
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal
      open={open}
      onClose={() => {
        if (!saving) onClose();
      }}
      title="Edit metadata"
      description="Metadata powers search, filters and gap analysis."
      width="max-w-2xl"
      footer={
        <>
          <Button variant="ghost" size="sm" onClick={onClose} disabled={saving}>
            Cancel
          </Button>
          <Button size="sm" onClick={submit} loading={saving}>
            Save changes
          </Button>
        </>
      }
    >
      <form onSubmit={submit} className="space-y-4">
        {error && <Alert tone="error">{error}</Alert>}

        <Field id="md-title" label="Title">
          <Input
            id="md-title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            maxLength={200}
          />
        </Field>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field id="md-type" label="Document type">
            <FilterSelect
              id="md-type"
              value={docType}
              onChange={(e) => setDocType(e.target.value)}
            >
              <option value="">Not set</option>
              {ALL_DOCUMENT_TYPES.map((t) => (
                <option key={t} value={t}>
                  {DOCUMENT_TYPE_LABELS[t]}
                </option>
              ))}
            </FilterSelect>
          </Field>
          <Field id="md-tax" label="Tax type">
            <FilterSelect id="md-tax" value={taxType} onChange={(e) => setTaxType(e.target.value)}>
              <option value="">Not set</option>
              {ALL_TAX_TYPES.map((t) => (
                <option key={t} value={t}>
                  {TAX_TYPE_LABELS[t]}
                </option>
              ))}
            </FilterSelect>
          </Field>
          <Field id="md-year" label="Tax year">
            <Input
              id="md-year"
              type="number"
              min={1990}
              max={2200}
              value={taxYear}
              onChange={(e) => setTaxYear(e.target.value)}
              placeholder="2024"
            />
          </Field>
          <Field id="md-counterparty" label="Counterparty">
            <Input
              id="md-counterparty"
              value={counterparty}
              onChange={(e) => setCounterparty(e.target.value)}
              maxLength={160}
            />
          </Field>
          <Field id="md-tags" label="Tags" hint="Comma-separated">
            <Input id="md-tags" value={tags} onChange={(e) => setTags(e.target.value)} />
          </Field>
          <Field id="md-conf" label="Confidentiality">
            <FilterSelect
              id="md-conf"
              value={confidentiality}
              onChange={(e) => setConfidentiality(e.target.value as ConfidentialityLevel)}
            >
              {ALL_CONFIDENTIALITY_LEVELS.map((level) => (
                <option key={level} value={level}>
                  {CONFIDENTIALITY_LABELS[level]}
                </option>
              ))}
            </FilterSelect>
          </Field>
        </div>

        <button type="submit" className="hidden" aria-hidden="true" tabIndex={-1} />
      </form>
    </Modal>
  );
}

function NewVersionDialog({
  open,
  onClose,
  documentId,
  onUploaded,
}: {
  open: boolean;
  onClose: () => void;
  documentId: string;
  onUploaded: (version: number) => void;
}) {
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  async function submit() {
    if (!file) return;
    setUploading(true);
    setError(null);
    try {
      const result = await uploadDocumentVersion(documentId, file);
      setFile(null);
      onUploaded(result.version);
    } catch (err) {
      setError(errorMessage(err, 'Upload failed.'));
    } finally {
      setUploading(false);
    }
  }

  return (
    <Modal
      open={open}
      onClose={() => {
        if (!uploading) {
          setFile(null);
          setError(null);
          onClose();
        }
      }}
      title="Upload a new version"
      description="The current file stays in history. Text is re-extracted from the new version."
      footer={
        <>
          <Button variant="ghost" size="sm" onClick={onClose} disabled={uploading}>
            Cancel
          </Button>
          <Button
            size="sm"
            onClick={() => void submit()}
            loading={uploading}
            disabled={!file}
          >
            Upload version
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        {error && <Alert tone="error">{error}</Alert>}

        <div className="rounded-lg border-2 border-dashed border-border bg-surface/50 px-6 py-8 text-center">
          <Upload size={22} className="mx-auto text-muted" aria-hidden="true" />
          <p className="mt-2.5 text-sm font-medium text-ink">
            {file ? file.name : 'Choose a replacement file'}
          </p>
          {file && <p className="mt-0.5 text-xs text-muted">{formatBytes(file.size)}</p>}
          <div className="mt-3">
            <Button variant="secondary" size="sm" onClick={() => inputRef.current?.click()}>
              {file ? 'Choose a different file' : 'Browse files'}
            </Button>
          </div>
          <input
            ref={inputRef}
            type="file"
            accept=".pdf,.docx,.xlsx,.csv,.png,.jpg,.jpeg"
            className="hidden"
            onChange={(e) => {
              const picked = e.target.files?.[0];
              if (picked) {
                setFile(picked);
                setError(null);
              }
              e.target.value = '';
            }}
          />
        </div>
      </div>
    </Modal>
  );
}

function ConfirmDialog({
  open,
  onClose,
  title,
  body,
  confirmLabel,
  loading,
  onConfirm,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  body: string;
  confirmLabel: string;
  loading: boolean;
  onConfirm: () => void;
}) {
  return (
    <Modal
      open={open}
      onClose={() => {
        if (!loading) onClose();
      }}
      title={title}
      footer={
        <>
          <Button variant="ghost" size="sm" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button variant="danger" size="sm" onClick={onConfirm} loading={loading}>
            {confirmLabel}
          </Button>
        </>
      }
    >
      <p className="text-sm leading-relaxed text-muted">{body}</p>
    </Modal>
  );
}
