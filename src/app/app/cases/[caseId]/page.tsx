'use client';

/**
 * Case detail (SRS FR-CASE-01..06): metadata, the status state machine with
 * legal transitions only, assignees, linked evidence (FR-CASE-03) and the
 * case timeline derived from the audit trail (FR-CASE-04).
 */
import { use, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  CalendarClock,
  FileText,
  FolderOpen,
  History,
  Link2,
  Pencil,
  Unlink,
  Users,
} from 'lucide-react';
import { PageHeader } from '@/components/app/page-header';
import {
  Alert,
  Badge,
  Button,
  Card,
  Field,
  Input,
  Modal,
  Skeleton,
  formatDate,
  formatBytes,
  useToast,
} from '@/components/ui/primitives';
import { useAuth } from '@/hooks/use-auth';
import { errorMessage, linkCaseDocuments, unlinkCaseDocument, updateCase, useCase } from '@/hooks/use-cases';
import { useDocumentList } from '@/hooks/use-documents';
import {
  ALL_TAX_TYPES,
  CASE_STATUS_LABELS,
  CASE_STATUS_TRANSITIONS,
  TAX_TYPE_LABELS,
  canManageCases,
  caseStatusTone,
} from '@/config/options';
import type { CaseStatus, TaxType } from '@/types';

export default function CaseDetailPage({
  params,
}: {
  params: Promise<{ caseId: string }>;
}) {
  const { caseId } = use(params);
  return <CaseDetail caseId={caseId} />;
}

function CaseDetail({ caseId }: { caseId: string }) {
  const { user } = useAuth();
  const { push } = useToast();
  const { data, loading, error, reload } = useCase(caseId);

  const [editOpen, setEditOpen] = useState(false);
  const [linkOpen, setLinkOpen] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const isLead = canManageCases(user?.role);
  const item = data?.case;

  const nextStatuses = useMemo(() => {
    if (!item) return [];
    return CASE_STATUS_TRANSITIONS[item.status] ?? [];
  }, [item]);

  async function transition(to: CaseStatus) {
    setActionError(null);
    try {
      await updateCase(caseId, { status: to });
      push(`Status changed to ${CASE_STATUS_LABELS[to].toLowerCase()}.`, 'success');
      await reload();
    } catch (err) {
      setActionError(errorMessage(err, 'Could not change the status.'));
    }
  }

  if (loading) {
    return (
      <>
        <PageHeader title="Loading case…" />
        <div className="space-y-4">
          <Skeleton className="h-40 w-full" />
          <Skeleton className="h-64 w-full" />
        </div>
      </>
    );
  }

  if (error || !item) {
    return (
      <>
        <PageHeader title="Case" />
        <Alert tone="error">{error ?? 'Case not found in your organization.'}</Alert>
        <Link href="/app/cases" className="mt-4 inline-block">
          <Button variant="secondary" size="sm">
            <ArrowLeft size={14} aria-hidden="true" />
            Back to cases
          </Button>
        </Link>
      </>
    );
  }

  const assigneeCount = item.assigneeIds.length;

  return (
    <>
      <div className="mb-4">
        <Link
          href="/app/cases"
          className="inline-flex items-center gap-1.5 text-sm text-muted transition-colors duration-150 hover:text-ink"
        >
          <ArrowLeft size={14} aria-hidden="true" />
          Cases
        </Link>
      </div>

      <PageHeader
        title={item.title}
        description={[
          item.caseNumber ? `Case ${item.caseNumber}` : null,
          item.authority ?? null,
          item.taxYears.length > 0 ? `FY ${item.taxYears.join(', ')}` : null,
        ]
          .filter(Boolean)
          .join(' · ')}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone={caseStatusTone(item.status)}>{CASE_STATUS_LABELS[item.status]}</Badge>
            {isLead && (
              <Button variant="secondary" size="sm" onClick={() => setEditOpen(true)}>
                <Pencil size={14} aria-hidden="true" />
                Edit
              </Button>
            )}
          </div>
        }
      />

      {actionError && (
        <div className="mb-5">
          <Alert tone="error">{actionError}</Alert>
        </div>
      )}

      {/* Status transitions (FR-CASE-02/06) */}
      {isLead && nextStatuses.length > 0 && (
        <div className="mb-6 rounded-lg border border-border bg-surface px-4 py-3.5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm font-medium text-ink">
                {item.status === 'closed'
                  ? 'This case is closed'
                  : 'Available next steps'}
              </p>
              <p className="mt-0.5 text-xs text-muted">
                {item.status === 'closed'
                  ? `Closed ${formatDate(item.closedAt)}${
                      item.reopenedCount > 0 ? ` · reopened ${item.reopenedCount}×` : ''
                    }. Reopening preserves the full history.`
                  : 'Only legal transitions are offered; every change is recorded in the timeline.'}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {nextStatuses.map((next) => (
                <Button
                  key={next}
                  size="sm"
                  variant={next === 'closed' ? 'secondary' : 'primary'}
                  onClick={() => void transition(next)}
                >
                  {next === 'closed' ? 'Close case' : CASE_STATUS_LABELS[next]}
                </Button>
              ))}
            </div>
          </div>
        </div>
      )}

      <div className="grid min-w-0 grid-cols-1 gap-6 lg:grid-cols-[1.6fr_1fr] lg:items-start">
        {/* Left column: facts + documents */}
        <div className="min-w-0 space-y-6">
          {/* Facts */}
          <Card>
            <h2 className="text-sm font-semibold text-ink">Case details</h2>
            <dl className="mt-4 grid gap-x-6 gap-y-4 sm:grid-cols-2">
              <Fact label="Tax type">{TAX_TYPE_LABELS[item.taxType]}</Fact>
              <Fact label="Tax years">{item.taxYears.join(', ') || '—'}</Fact>
              <Fact label="Authority">{item.authority ?? '—'}</Fact>
              <Fact label="Case number">{item.caseNumber ?? '—'}</Fact>
              <Fact label="Deadline">
                {item.deadline ? (
                  <span className="inline-flex items-center gap-1.5">
                    <CalendarClock size={13} aria-hidden="true" />
                    {formatDate(item.deadline)}
                  </span>
                ) : (
                  '—'
                )}
              </Fact>
              <Fact label="Assignees">
                <span className="inline-flex items-center gap-1.5">
                  <Users size={13} aria-hidden="true" />
                  {assigneeCount === 0 ? 'None assigned' : `${assigneeCount} member${assigneeCount === 1 ? '' : 's'}`}
                </span>
              </Fact>
              <Fact label="Created">{formatDate(item.createdAt)}</Fact>
              <Fact label="Last updated">{formatDate(item.updatedAt)}</Fact>
            </dl>
          </Card>

          {/* Linked documents (FR-CASE-03) */}
          <Card>
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-sm font-semibold text-ink">Evidence</h2>
                <p className="mt-0.5 text-xs text-muted">
                  Documents linked to this case
                  {data && data.documents.length > 0
                    ? ` · ${data.documents.length}`
                    : ''}
                </p>
              </div>
              {isLead && (
                <Button variant="secondary" size="sm" onClick={() => setLinkOpen(true)}>
                  <Link2 size={14} aria-hidden="true" />
                  Link documents
                </Button>
              )}
            </div>

            <div className="mt-4">
              {!data ? (
                <Skeleton className="h-24 w-full" />
              ) : data.documents.length === 0 ? (
                <div className="rounded-md border border-dashed border-border bg-surface/50 px-4 py-8 text-center">
                  <FileText size={22} className="mx-auto text-muted" aria-hidden="true" />
                  <p className="mt-2 text-sm font-medium text-ink">No evidence linked yet</p>
                  <p className="mx-auto mt-1 max-w-sm text-sm text-muted">
                    Link uploaded documents so they are scoped to this case for search, gap
                    analysis and export.
                  </p>
                </div>
              ) : (
                <ul className="divide-y divide-border rounded-md border border-border">
                  {data.documents.map((doc) => (
                    <li key={doc.id} className="flex items-center gap-3 px-4 py-3">
                      <FileText size={16} className="shrink-0 text-muted" aria-hidden="true" />
                      <div className="min-w-0 flex-1">
                        <Link
                          href={`/app/documents/${doc.id}`}
                          className="block truncate text-sm font-medium text-ink underline-offset-4 hover:text-accent hover:underline"
                        >
                          {doc.title}
                        </Link>
                        <p className="truncate text-xs text-muted">
                          {doc.originalName} · {formatBytes(doc.sizeBytes)}
                        </p>
                      </div>
                      <Badge
                        tone={
                          doc.status === 'ready'
                            ? 'success'
                            : doc.status === 'failed'
                              ? 'danger'
                              : doc.status === 'processing'
                                ? 'accent'
                                : 'neutral'
                        }
                      >
                        {doc.status}
                      </Badge>
                      {isLead && (
                        <button
                          type="button"
                          aria-label={`Unlink ${doc.title}`}
                          onClick={async () => {
                            try {
                              await unlinkCaseDocument(caseId, doc.id);
                              push('Document unlinked.', 'success');
                              await reload();
                            } catch (err) {
                              push(errorMessage(err, 'Could not unlink the document.'), 'error');
                            }
                          }}
                          className="shrink-0 rounded-md p-1.5 text-muted transition-colors duration-150 hover:bg-surface hover:text-danger"
                        >
                          <Unlink size={14} aria-hidden="true" />
                        </button>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </Card>
        </div>

        {/* Right column: timeline */}
        <Card className="min-w-0 lg:sticky lg:top-6">
          <div className="flex items-center gap-2">
            <History size={15} className="text-muted" aria-hidden="true" />
            <h2 className="text-sm font-semibold text-ink">Timeline</h2>
          </div>
          <p className="mt-0.5 text-xs text-muted">Derived from the append-only audit trail.</p>

          <ol className="mt-4 space-y-4">
            {!data ? (
              <>
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
              </>
            ) : data.timeline.length === 0 ? (
              <li className="rounded-md border border-dashed border-border px-4 py-6 text-center text-sm text-muted">
                No events recorded yet.
              </li>
            ) : (
              data.timeline.map((event) => (
                <li key={event.id} className="flex gap-3">
                  <span
                    className="mt-1.5 size-1.5 shrink-0 rounded-full bg-accent"
                    aria-hidden="true"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm text-ink">{describeEvent(event.action)}</p>
                    <time className="mt-0.5 block text-xs text-muted">
                      {formatDate(event.createdAt)}
                    </time>
                  </div>
                </li>
              ))
            )}
          </ol>
        </Card>
      </div>

      {/* Edit dialog (FR-CASE-01) */}
      <EditCaseDialog
        open={editOpen}
        onClose={() => setEditOpen(false)}
        caseId={caseId}
        initial={{
          title: item.title,
          caseNumber: item.caseNumber ?? '',
          taxType: item.taxType,
          taxYears: item.taxYears.join(', '),
          authority: item.authority ?? '',
          deadline: item.deadline ? item.deadline.slice(0, 10) : '',
        }}
        onSaved={() => {
          setEditOpen(false);
          push('Case updated.', 'success');
          void reload();
        }}
      />

      {/* Link documents dialog (FR-CASE-03) */}
      <LinkDocumentsDialog
        open={linkOpen}
        onClose={() => setLinkOpen(false)}
        caseId={caseId}
        linkedIds={new Set((data?.documents ?? []).map((d) => d.id))}
        onLinked={() => {
          setLinkOpen(false);
          push('Documents linked.', 'success');
          void reload();
        }}
      />

      <p className="mt-6 text-xs leading-relaxed text-muted">
        TaxVault does not give legal or tax advice.
      </p>
    </>
  );
}

/* ---------------------------------------------------------------------------
 * Small pieces
 * ------------------------------------------------------------------------- */
function Fact({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <dt className="text-xs font-medium uppercase tracking-wide text-muted">{label}</dt>
      <dd className="mt-1 text-sm text-ink">{children}</dd>
    </div>
  );
}

function describeEvent(action: string): string {
  const map: Record<string, string> = {
    'case.created': 'Case created',
    'case.updated': 'Case details updated',
    'case.status_changed': 'Status changed',
    'case.documents_linked': 'Documents linked',
    'case.document_unlinked': 'Document unlinked',
  };
  if (map[action]) return map[action]!;
  return action
    .split('.')
    .map((p) => p.replace(/_/g, ' '))
    .map((p) => p.charAt(0).toUpperCase() + p.slice(1))
    .join(' ');
}

/* ---------------------------------------------------------------------------
 * Edit dialog
 * ------------------------------------------------------------------------- */
function EditCaseDialog({
  open,
  onClose,
  caseId,
  initial,
  onSaved,
}: {
  open: boolean;
  onClose: () => void;
  caseId: string;
  initial: {
    title: string;
    caseNumber: string;
    taxType: TaxType;
    taxYears: string;
    authority: string;
    deadline: string;
  };
  onSaved: () => void;
}) {
  const [title, setTitle] = useState(initial.title);
  const [caseNumber, setCaseNumber] = useState(initial.caseNumber);
  const [taxType, setTaxType] = useState<TaxType>(initial.taxType);
  const [yearsRaw, setYearsRaw] = useState(initial.taxYears);
  const [authority, setAuthority] = useState(initial.authority);
  const [deadline, setDeadline] = useState(initial.deadline);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Re-seed when the dialog opens with fresh server data.
  const [seeded, setSeeded] = useState(open);
  if (open && !seeded) {
    setSeeded(true);
    setTitle(initial.title);
    setCaseNumber(initial.caseNumber);
    setTaxType(initial.taxType);
    setYearsRaw(initial.taxYears);
    setAuthority(initial.authority);
    setDeadline(initial.deadline);
    setError(null);
  }
  if (!open && seeded) setSeeded(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const years = yearsRaw
      .split(',')
      .map((y) => y.trim())
      .filter(Boolean)
      .map((y) => Number(y))
      .filter((y) => Number.isInteger(y) && y >= 1990 && y <= 2200);

    if (years.length === 0) {
      setError('Add at least one tax year.');
      return;
    }

    setSaving(true);
    try {
      await updateCase(caseId, {
        title: title.trim(),
        caseNumber: caseNumber.trim() || undefined,
        taxType,
        taxYears: years,
        authority: authority.trim() || undefined,
        deadline: deadline || undefined,
      });
      onSaved();
    } catch (err) {
      setError(errorMessage(err, 'Could not save the case.'));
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
      title="Edit case"
      description="Changes are recorded in the case timeline."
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

        <Field id="edit-title" label="Title">
          <Input
            id="edit-title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            minLength={3}
            maxLength={200}
          />
        </Field>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field id="edit-number" label="Case number">
            <Input
              id="edit-number"
              value={caseNumber}
              onChange={(e) => setCaseNumber(e.target.value)}
              maxLength={60}
            />
          </Field>
          <Field id="edit-taxtype" label="Tax type">
            <select
              id="edit-taxtype"
              value={taxType}
              onChange={(e) => setTaxType(e.target.value as TaxType)}
              className="h-11 w-full rounded-md border border-border bg-background px-3.5 text-sm text-ink focus:border-accent"
            >
              {ALL_TAX_TYPES.map((t) => (
                <option key={t} value={t}>
                  {TAX_TYPE_LABELS[t]}
                </option>
              ))}
            </select>
          </Field>
        </div>

        <Field id="edit-years" label="Tax years" hint="Comma-separated, e.g. 2023, 2024">
          <Input id="edit-years" value={yearsRaw} onChange={(e) => setYearsRaw(e.target.value)} required />
        </Field>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field id="edit-authority" label="Authority">
            <Input
              id="edit-authority"
              value={authority}
              onChange={(e) => setAuthority(e.target.value)}
              maxLength={160}
            />
          </Field>
          <Field id="edit-deadline" label="Deadline">
            <Input
              id="edit-deadline"
              type="date"
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
            />
          </Field>
        </div>

        <button type="submit" className="hidden" aria-hidden="true" tabIndex={-1} />
      </form>
    </Modal>
  );
}

/* ---------------------------------------------------------------------------
 * Link documents dialog (FR-CASE-03)
 * ------------------------------------------------------------------------- */
function LinkDocumentsDialog({
  open,
  onClose,
  caseId,
  linkedIds,
  onLinked,
}: {
  open: boolean;
  onClose: () => void;
  caseId: string;
  linkedIds: Set<string>;
  onLinked: () => void;
}) {
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Fetch available documents while the dialog is open.
  const { data, loading } = useDocumentList({ limit: 100 }, { enabled: open });
  const available = (data?.items ?? []).filter((d) => !linkedIds.has(d.id));

  function toggle(id: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  async function submit() {
    if (selected.size === 0) return;
    setSaving(true);
    setError(null);
    try {
      await linkCaseDocuments(caseId, [...selected]);
      setSelected(new Set());
      onLinked();
    } catch (err) {
      setError(errorMessage(err, 'Could not link the documents.'));
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal
      open={open}
      onClose={() => {
        if (!saving) {
          setSelected(new Set());
          setError(null);
          onClose();
        }
      }}
      title="Link documents"
      description="Attach existing evidence to this case."
      width="max-w-2xl"
      footer={
        <>
          <span className="mr-auto text-xs text-muted">
            {selected.size} selected
          </span>
          <Button variant="ghost" size="sm" onClick={onClose} disabled={saving}>
            Cancel
          </Button>
          <Button
            size="sm"
            onClick={submit}
            loading={saving}
            disabled={selected.size === 0}
          >
            Link {selected.size > 0 ? `${selected.size} ` : ''}document{selected.size === 1 ? '' : 's'}
          </Button>
        </>
      }
    >
      {error && (
        <div className="mb-4">
          <Alert tone="error">{error}</Alert>
        </div>
      )}

      {loading ? (
        <div className="space-y-3">
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-12 w-full" />
        </div>
      ) : available.length === 0 ? (
        <div className="rounded-md border border-dashed border-border bg-surface/50 px-4 py-8 text-center">
          <FolderOpen size={22} className="mx-auto text-muted" aria-hidden="true" />
          <p className="mt-2 text-sm font-medium text-ink">Nothing left to link</p>
          <p className="mx-auto mt-1 max-w-sm text-sm text-muted">
            Every document in this workspace is already linked to this case, or none exist yet.
            Upload evidence from the Documents page first.
          </p>
        </div>
      ) : (
        <ul className="max-h-80 divide-y divide-border overflow-y-auto rounded-md border border-border">
          {available.map((doc) => {
            const checked = selected.has(doc.id);
            return (
              <li key={doc.id}>
                <label className="flex cursor-pointer items-center gap-3 px-4 py-3 transition-colors duration-150 hover:bg-surface">
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggle(doc.id)}
                    className="size-4 shrink-0 rounded border-border text-accent accent-[#2d4bdb]"
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium text-ink">
                      {doc.title}
                    </span>
                    <span className="block truncate text-xs text-muted">
                      {doc.originalName} · {formatBytes(doc.sizeBytes)}
                    </span>
                  </span>
                </label>
              </li>
            );
          })}
        </ul>
      )}
    </Modal>
  );
}
