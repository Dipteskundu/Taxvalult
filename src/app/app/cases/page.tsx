'use client';

/**
 * Cases list (SRS FR-CASE-01): tenant-scoped case register with filters for
 * status, tax type and free text, a designed empty state, and a create flow
 * for case leads. Detail lives at /app/cases/[caseId].
 */
import { useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { FolderOpen, Plus, CalendarClock, Search, X } from 'lucide-react';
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
  daysUntil,
  formatDate,
  useToast,
} from '@/components/ui/primitives';
import { useAuth } from '@/hooks/use-auth';
import { createCase, errorMessage, useCaseList, type CaseFilters } from '@/hooks/use-cases';
import {
  ALL_CASE_STATUSES,
  ALL_TAX_TYPES,
  CASE_STATUS_LABELS,
  TAX_TYPE_LABELS,
  canManageCases,
  caseStatusTone,
} from '@/config/options';
import type { CaseStatus, TaxType } from '@/types';

const PAGE_SIZE = 25;

export default function CasesPage() {
  const { user } = useAuth();
  const router = useRouter();
  const { push } = useToast();

  const [status, setStatus] = useState<CaseStatus | ''>('');
  const [taxType, setTaxType] = useState<TaxType | ''>('');
  const [query, setQuery] = useState('');
  const [offset, setOffset] = useState(0);

  // Debounce-free: the input updates local state and the filter applies on
  // submit (Enter or the search button) to avoid a request per keystroke.
  const [appliedQuery, setAppliedQuery] = useState('');

  const filters: CaseFilters = useMemo(
    () => ({
      status: status || undefined,
      taxType: taxType || undefined,
      q: appliedQuery || undefined,
      limit: PAGE_SIZE,
      offset,
    }),
    [status, taxType, appliedQuery, offset],
  );

  const { data, loading, error } = useCaseList(filters);

  const canCreate = canManageCases(user?.role);
  const hasFilters = Boolean(status || taxType || appliedQuery);

  function clearFilters() {
    setStatus('');
    setTaxType('');
    setQuery('');
    setAppliedQuery('');
    setOffset(0);
  }

  return (
    <>
      <PageHeader
        title="Cases"
        description="Every tax matter in this workspace, scoped with tax type, fiscal years, authority, status and deadline."
        actions={
          canCreate ? (
            <CreateCaseButton
              onCreated={(id) => {
                push('Case created.', 'success');
                router.push(`/app/cases/${id}`);
              }}
            />
          ) : (
            <Badge tone="neutral">Read-only</Badge>
          )
        }
      />

      {error && (
        <div className="mb-5">
          <Alert tone="error">{error}</Alert>
        </div>
      )}

      {/* Filters */}
      <div className="mb-4 flex flex-wrap items-end gap-3">
        <form
          className="min-w-56 flex-1 sm:max-w-72"
          onSubmit={(e) => {
            e.preventDefault();
            setAppliedQuery(query.trim());
            setOffset(0);
          }}
        >
          <label htmlFor="case-search" className="block text-xs font-medium text-muted">
            Search
          </label>
          <div className="relative mt-1">
            <Search
              size={14}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted"
              aria-hidden="true"
            />
            <Input
              id="case-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Title, case number or authority"
              className="h-10 pl-8"
            />
          </div>
        </form>

        <div className="min-w-40">
          <label htmlFor="case-status" className="block text-xs font-medium text-muted">
            Status
          </label>
          <FilterSelect
            id="case-status"
            className="mt-1"
            value={status}
            onChange={(e) => {
              setStatus(e.target.value as CaseStatus | '');
              setOffset(0);
            }}
          >
            <option value="">All statuses</option>
            {ALL_CASE_STATUSES.map((s) => (
              <option key={s} value={s}>
                {CASE_STATUS_LABELS[s]}
              </option>
            ))}
          </FilterSelect>
        </div>

        <div className="min-w-44">
          <label htmlFor="case-taxtype" className="block text-xs font-medium text-muted">
            Tax type
          </label>
          <FilterSelect
            id="case-taxtype"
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
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-12 w-full" />
            ))}
          </div>
        ) : !data || data.items.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={<FolderOpen size={26} />}
              title={hasFilters ? 'No cases match these filters' : 'No cases yet'}
              description={
                hasFilters
                  ? 'Try clearing the filters or searching for something else.'
                  : canCreate
                    ? 'Create your first case to group evidence under a tax type, year and authority.'
                    : 'A case lead in your organisation has not created any cases yet.'
              }
              action={
                hasFilters ? (
                  <Button variant="secondary" size="sm" onClick={clearFilters}>
                    Clear filters
                  </Button>
                ) : canCreate ? (
                  <CreateCaseButton
                    onCreated={(id) => {
                      push('Case created.', 'success');
                      router.push(`/app/cases/${id}`);
                    }}
                    label="New case"
                  />
                ) : undefined
              }
            />
          </div>
        ) : (
          <Table className="min-w-[840px]">
            <THead>
              <TH>Case</TH>
              <TH>Tax type</TH>
              <TH>Years</TH>
              <TH>Status</TH>
              <TH>Deadline</TH>
              <TH className="text-right">Docs</TH>
            </THead>
            <TBody>
              {data.items.map((item) => {
                const days = daysUntil(item.deadline);
                const overdue =
                  days !== null && days < 0 && item.status !== 'closed';
                const soon = days !== null && days >= 0 && days <= 7 && item.status !== 'closed';
                return (
                  <tr key={item.id} className="transition-colors duration-150 hover:bg-surface/60">
                    <TD>
                      <Link
                        href={`/app/cases/${item.id}`}
                        className="block font-medium text-ink underline-offset-4 hover:text-accent hover:underline"
                      >
                        {item.title}
                      </Link>
                      <p className="mt-0.5 text-xs text-muted">
                        {item.caseNumber || 'No case number'}
                        {item.authority ? ` · ${item.authority}` : ''}
                      </p>
                    </TD>
                    <TD className="whitespace-nowrap text-muted">
                      {TAX_TYPE_LABELS[item.taxType]}
                    </TD>
                    <TD className="whitespace-nowrap text-xs text-muted">
                      {item.taxYears.join(', ') || '—'}
                    </TD>
                    <TD className="whitespace-nowrap">
                      <Badge tone={caseStatusTone(item.status)}>
                        {CASE_STATUS_LABELS[item.status]}
                      </Badge>
                    </TD>
                    <TD className="whitespace-nowrap">
                      {item.deadline ? (
                        <span
                          className={`inline-flex items-center gap-1.5 text-xs ${
                            overdue ? 'font-medium text-danger' : soon ? 'text-warning' : 'text-muted'
                          }`}
                        >
                          <CalendarClock size={13} aria-hidden="true" />
                          {formatDate(item.deadline)}
                          {overdue
                            ? ' · overdue'
                            : soon
                              ? ` · ${days === 0 ? 'today' : `${days}d`}`
                              : ''}
                        </span>
                      ) : (
                        <span className="text-xs text-muted">—</span>
                      )}
                    </TD>
                    <TD className="text-right text-xs text-muted">{item.documentCount}</TD>
                  </tr>
                );
              })}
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
 * Create case dialog (FR-CASE-01) — case leads only.
 * ------------------------------------------------------------------------- */
function CreateCaseButton({
  onCreated,
  label = 'New case',
}: {
  onCreated: (caseId: string) => void;
  label?: string;
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button size="sm" onClick={() => setOpen(true)}>
        <Plus size={15} aria-hidden="true" />
        {label}
      </Button>
      <CreateCaseDialog open={open} onClose={() => setOpen(false)} onCreated={onCreated} />
    </>
  );
}

function CreateCaseDialog({
  open,
  onClose,
  onCreated,
}: {
  open: boolean;
  onClose: () => void;
  onCreated: (caseId: string) => void;
}) {
  const { user } = useAuth();

  const [title, setTitle] = useState('');
  const [caseNumber, setCaseNumber] = useState('');
  const [taxType, setTaxType] = useState<TaxType>('corporate_income_tax');
  const [yearsRaw, setYearsRaw] = useState('');
  const [authority, setAuthority] = useState('');
  const [deadline, setDeadline] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function reset() {
    setTitle('');
    setCaseNumber('');
    setTaxType('corporate_income_tax');
    setYearsRaw('');
    setAuthority('');
    setDeadline('');
    setError(null);
    setSaving(false);
  }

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
      setError('Add at least one tax year (for example 2024 or 2023, 2024).');
      return;
    }

    setSaving(true);
    try {
      const id = await createCase({
        title: title.trim(),
        caseNumber: caseNumber.trim() || undefined,
        taxType,
        taxYears: years,
        authority: authority.trim() || undefined,
        deadline: deadline || undefined,
      });
      reset();
      onClose();
      onCreated(id);
    } catch (err) {
      setError(errorMessage(err, 'Could not create the case.'));
      setSaving(false);
    }
  }

  return (
    <Modal
      open={open}
      onClose={() => {
        if (!saving) {
          reset();
          onClose();
        }
      }}
      title="New case"
      description="Group evidence under a tax type, fiscal years and authority."
      footer={
        <>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              reset();
              onClose();
            }}
            disabled={saving}
          >
            Cancel
          </Button>
          <Button size="sm" onClick={submit} loading={saving} type="submit">
            Create case
          </Button>
        </>
      }
    >
      <form onSubmit={submit} className="space-y-4">
        {error && <Alert tone="error">{error}</Alert>}

        <Field id="case-title" label="Title" hint="What is this matter about?">
          <Input
            id="case-title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. FY2024 VAT assessment — Apex Ltd"
            required
            minLength={3}
            maxLength={200}
            autoFocus
          />
        </Field>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field id="case-number" label="Case number" hint="Optional reference">
            <Input
              id="case-number"
              value={caseNumber}
              onChange={(e) => setCaseNumber(e.target.value)}
              placeholder="e.g. DGI/2024/1187"
              maxLength={60}
            />
          </Field>

          <Field id="case-taxtype" label="Tax type">
            <select
              id="case-taxtype"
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

        <Field
          id="case-years"
          label="Tax years"
          hint="Comma-separated, e.g. 2023, 2024"
        >
          <Input
            id="case-years"
            value={yearsRaw}
            onChange={(e) => setYearsRaw(e.target.value)}
            placeholder="2024"
            required
          />
        </Field>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field id="case-authority" label="Authority" hint="Optional">
            <Input
              id="case-authority"
              value={authority}
              onChange={(e) => setAuthority(e.target.value)}
              placeholder="e.g. National Board of Revenue"
              maxLength={160}
            />
          </Field>

          <Field id="case-deadline" label="Deadline" hint="Optional">
            <Input
              id="case-deadline"
              type="date"
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
            />
          </Field>
        </div>

        <p className="text-xs leading-relaxed text-muted">
          Signed in as {user?.name}. Case leads can change the status and assignees later from the
          case page.
        </p>

        {/* Hidden submit so Enter works; the footer button triggers it. */}
        <button type="submit" className="hidden" aria-hidden="true" tabIndex={-1} />
      </form>
    </Modal>
  );
}
