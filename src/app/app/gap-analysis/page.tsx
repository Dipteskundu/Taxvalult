'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ListChecks, Download, FileText } from 'lucide-react';
import { PageHeader } from '@/components/app/page-header';
import {
  Alert,
  Badge,
  Button,
  Card,
  EmptyState,
  Field,
  Input,
  Select,
  Skeleton,
} from '@/components/ui/primitives';
import { api, apiDownloadText, downloadTextFile } from '@/lib/api-client';
import { useCaseList, errorMessage } from '@/hooks/use-cases';
import {
  checklistStatusLabel,
  checklistStatusTone,
} from '@/hooks/use-notices';
import type {
  ChecklistStatus,
  GapApplyResponse,
  GapTemplateView,
  TaxType,
} from '@/types';
import { motion } from 'framer-motion';

const STATUSES: ChecklistStatus[] = ['present', 'missing', 'needs_review', 'not_applicable'];

const TAX_TYPE_LABELS: Record<TaxType, string> = {
  corporate_income_tax: 'Corporate income tax',
  vat: 'VAT',
  withholding_tax: 'Withholding tax',
  advance_income_tax: 'Advance income tax',
  turnover_tax: 'Turnover tax',
  customs_duty: 'Customs duty',
  other: 'Other',
};

export default function GapAnalysisPage() {
  const { data: cases } = useCaseList({ limit: 100 });

  const [templates, setTemplates] = useState<GapTemplateView[]>([]);
  const [templatesError, setTemplatesError] = useState<string | null>(null);

  const [caseId, setCaseId] = useState('');
  const [year, setYear] = useState('');
  const [templateKey, setTemplateKey] = useState('builtin');

  const [result, setResult] = useState<GapApplyResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [applying, setApplying] = useState(false);

  const [showCreate, setShowCreate] = useState(false);
  const [newName, setNewName] = useState('');
  const [newTaxType, setNewTaxType] = useState<TaxType>('vat');
  const [newItems, setNewItems] = useState('');
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await api.get<{ templates: GapTemplateView[] }>('/gap-analysis/templates');
        if (!cancelled) setTemplates(res.templates);
      } catch (err) {
        if (!cancelled) setTemplatesError(errorMessage(err, 'Could not load checklists.'));
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  async function apply() {
    if (!caseId) {
      setError('Choose a case first.');
      return;
    }
    setApplying(true);
    setError(null);
    try {
      const body: { caseId: string; year?: number; templateId?: string } = { caseId };
      if (year) body.year = Number(year);
      if (templateKey !== 'builtin') body.templateId = templateKey;
      const res = await api.post<GapApplyResponse>('/gap-analysis/apply', body);
      setResult(res);
    } catch (err) {
      setError(errorMessage(err, 'Could not run the gap analysis.'));
    } finally {
      setApplying(false);
    }
  }

  async function setOverride(itemKey: string, status: ChecklistStatus) {
    setError(null);
    try {
      await api.post('/gap-analysis/overrides', { caseId, itemKey, status });
      await apply();
    } catch (err) {
      setError(errorMessage(err, 'Could not save that override.'));
    }
  }

  async function downloadMissing() {
    try {
      const params = new URLSearchParams({ caseId });
      if (year) params.set('year', year);
      if (templateKey !== 'builtin') params.set('templateId', templateKey);
      const csv = await apiDownloadText(`/gap-analysis/export-missing.csv?${params.toString()}`);
      downloadTextFile('gap-missing-items.csv', csv);
    } catch (err) {
      setError(errorMessage(err, 'CSV download failed.'));
    }
  }

  async function createTemplate(e: React.FormEvent) {
    e.preventDefault();
    setCreateError(null);
    const items = newItems
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => {
        const [label, termsPart] = line.split('|').map((s) => s.trim());
        return {
          label: label ?? line,
          terms: (termsPart ?? '').split(',').map((t) => t.trim()).filter(Boolean),
          required: true,
        };
      });
    if (!newName.trim() || items.length === 0) {
      setCreateError('Give the checklist a name and at least one requirement line.');
      return;
    }
    setCreating(true);
    try {
      await api.post('/gap-analysis/templates', { name: newName.trim(), taxType: newTaxType, items });
      const res = await api.get<{ templates: GapTemplateView[] }>('/gap-analysis/templates');
      setTemplates(res.templates);
      setShowCreate(false);
      setNewName('');
      setNewItems('');
    } catch (err) {
      setCreateError(errorMessage(err, 'Could not create the checklist.'));
    } finally {
      setCreating(false);
    }
  }

  const customTemplates = templates.filter((t) => !t.builtin);

  return (
    <>
      <PageHeader
        title="Gap analysis"
        description="Compare a case against a document checklist and see instantly what is Present, Missing or Needs review — before the authority asks for it."
      />

      <Card className="glass hover-lift p-6">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="grid grid-cols-1 gap-3 lg:grid-cols-[1fr_12rem_1fr_auto] lg:items-end"
        >
          <Field id="gap-case" label="Case">
            <Select id="gap-case" value={caseId} onChange={(e) => setCaseId(e.target.value)}>
              <option value="">Choose a case…</option>
              {(cases?.items ?? []).map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title}
                </option>
              ))}
            </Select>
          </Field>
          <Field id="gap-year" label="Tax year (optional)">
            <Input id="gap-year" type="number" min={1990} max={2200} value={year} onChange={(e) => setYear(e.target.value)} placeholder="Any" />
          </Field>
          <Field id="gap-template" label="Checklist">
            <Select id="gap-template" value={templateKey} onChange={(e) => setTemplateKey(e.target.value)}>
              <option value="builtin">Built-in for the case&apos;s tax type</option>
              {customTemplates.map((t) => (
                <option key={t.id ?? t.name} value={t.id ?? ''}>
                  {t.name}
                </option>
              ))}
            </Select>
          </Field>
          <Button loading={applying} onClick={() => void apply()} disabled={!caseId} className="btn-press">
            <ListChecks size={15} aria-hidden="true" /> Run analysis
          </Button>
        </motion.div>

        {templatesError && (
          <div className="mt-3">
            <Alert tone="warning" className="glass">{templatesError}</Alert>
          </div>
        )}
        {error && (
          <div className="mt-3">
            <Alert tone="error" className="glass">{error}</Alert>
          </div>
        )}

        <button
          type="button"
          onClick={() => setShowCreate((v) => !v)}
          className="mt-4 text-sm font-medium text-accent underline-offset-4 hover:underline"
        >
          {showCreate ? 'Hide new checklist form' : 'Create a custom checklist'}
        </button>

        {showCreate && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-3 space-y-3 rounded-xl border border-border bg-surface/60 p-4 glass"
          >
            {createError && <Alert tone="error" className="glass">{createError}</Alert>}
            <form onSubmit={createTemplate} noValidate className="space-y-3">
              <div className="grid gap-3 sm:grid-cols-2">
                <Field id="gap-new-name" label="Name">
                  <Input id="gap-new-name" value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="My VAT checklist" required />
                </Field>
                <Field id="gap-new-tax" label="Tax type">
                  <Select id="gap-new-tax" value={newTaxType} onChange={(e) => setNewTaxType(e.target.value as TaxType)}>
                    {Object.entries(TAX_TYPE_LABELS).map(([value, label]) => (
                      <option key={value} value={value}>
                        {label}
                      </option>
                    ))}
                  </Select>
                </Field>
              </div>
              <Field id="gap-new-items" label="Requirements (one per line: label | search terms)">
                <textarea
                  id="gap-new-items"
                  value={newItems}
                  onChange={(e) => setNewItems(e.target.value)}
                  rows={5}
                  placeholder={'Filed VAT returns | vat return\nBank statements | bank statement'}
                  className="w-full rounded-md border border-border bg-background px-3.5 py-2.5 text-sm text-ink placeholder:text-muted/70 transition-colors duration-150 focus:border-accent focus:ring-1 focus:ring-accent"
                />
              </Field>
              <Button type="submit" size="sm" loading={creating} className="btn-press">
                Save checklist
              </Button>
            </form>
          </motion.div>
        )}
      </Card>

      {applying && !result && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="mt-5 space-y-3"
        >
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-14 w-full" />
          ))}
        </motion.div>
      )}

      {result && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-5 space-y-4"
        >
          <Card className="glass hover-lift p-6">
            <div className="flex flex-wrap items-center gap-6">
              <div>
                <p className="text-sm text-muted">
                  Completeness · {result.template.name}
                  {result.year ? ` · ${result.year}` : ''}
                </p>
                <p className="mt-1 text-3xl font-semibold text-ink">{result.completenessScore}%</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Badge tone="success">{result.presentCount} present</Badge>
                <Badge tone="danger">{result.missingCount} missing</Badge>
                <Badge tone="warning">{result.needsReviewCount} needs review</Badge>
                <Badge tone="neutral">{result.notApplicableCount} not applicable</Badge>
              </div>
              <div className="ml-auto">
                <Button variant="secondary" size="sm" onClick={() => void downloadMissing()} className="btn-press">
                  <Download size={14} aria-hidden="true" /> Export missing items (CSV)
                </Button>
              </div>
            </div>
            <div
              className="mt-4 h-2 overflow-hidden rounded-full bg-surface"
              role="progressbar"
              aria-valuenow={result.completenessScore}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Completeness"
            >
              <div
                className="h-full rounded-full bg-accent transition-[width] duration-150"
                style={{ width: `${result.completenessScore}%` }}
              />
            </div>
          </Card>

          {result.items.length === 0 ? (
            <EmptyState
              icon={<ListChecks size={26} />}
              title="No requirements in this checklist"
              description="This template has no items yet — add requirements when you create the checklist."
            />
          ) : (
            <div className="overflow-hidden rounded-xl border border-border bg-background glass">
              <ul className="divide-y divide-border">
                {result.items.map((item) => (
                  <li key={item.key} className="px-6 py-3.5 glass hover-lift">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="min-w-0 flex-1 break-words text-sm font-medium text-ink lg:min-w-52">{item.label}</span>
                      {!item.required && <Badge tone="neutral">Optional</Badge>}
                      {item.overridden && <Badge tone="accent">Custom status</Badge>}
                      <Badge tone={checklistStatusTone(item.status)}>{checklistStatusLabel(item.status)}</Badge>
                    </div>
                    <div className="mt-2 flex flex-wrap items-center gap-3 text-sm">
                      {item.matchedDocumentId ? (
                        <Link
                          href={`/app/documents/${item.matchedDocumentId}`}
                          className="inline-flex items-center gap-1.5 text-accent hover:underline"
                        >
                          <FileText size={13} aria-hidden="true" />
                          {item.matchedDocumentTitle ?? 'Document'}
                          {item.matchedPage ? ` · page ${item.matchedPage}` : ''}
                        </Link>
                      ) : (
                        <span className="text-xs text-muted">No match in this case yet</span>
                      )}
                      <label className="flex w-full items-center justify-between gap-2 text-xs text-muted sm:ml-auto sm:w-auto">
                        Set status
                        <Select
                          aria-label={`Set status for ${item.label}`}
                          value={item.status}
                          onChange={(e) => void setOverride(item.key, e.target.value as ChecklistStatus)}
                          className="h-9 w-44 max-w-[65%] sm:max-w-none"
                        >
                          {STATUSES.map((s) => (
                            <option key={s} value={s}>
                              {checklistStatusLabel(s)}
                            </option>
                          ))}
                        </Select>
                      </label>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </motion.div>
      )}
    </>
  );
}
