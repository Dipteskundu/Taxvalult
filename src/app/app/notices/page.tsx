'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Mail, Plus, ArrowRight } from 'lucide-react';
import { PageHeader } from '@/components/app/page-header';
import { Badge, Button, Card, EmptyState, Field, Input, Select, Skeleton } from '@/components/ui/primitives';
import { Alert } from '@/components/ui/primitives';
import { useCaseList } from '@/hooks/use-cases';
import { useDocumentList } from '@/hooks/use-documents';
import {
  createNoticeFromDocument,
  createNoticeFromPaste,
  errorMessage,
  noticeStatusLabel,
  useNoticeList,
} from '@/hooks/use-notices';
import { motion } from 'framer-motion';

const statusTone: Record<string, 'accent' | 'warning' | 'success' | 'danger'> = {
  pending: 'warning',
  extracted: 'accent',
  confirmed: 'success',
  failed: 'danger',
};

export default function NoticesPage() {
  const router = useRouter();
  const [caseFilter, setCaseFilter] = useState('');
  const { data: cases } = useCaseList({ limit: 100 });
  const { data, loading, error } = useNoticeList(caseFilter || undefined);

  const [mode, setMode] = useState<'paste' | 'document'>('paste');
  const [caseId, setCaseId] = useState('');
  const [title, setTitle] = useState('');
  const [noticeText, setNoticeText] = useState('');
  const [documentId, setDocumentId] = useState('');
  const [createError, setCreateError] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);

  const { data: documents } = useDocumentList(
    { limit: 100 },
    { enabled: mode === 'document' },
  );

  async function onCreate(e: React.FormEvent) {
    e.preventDefault();
    setCreateError(null);
    if (!caseId) {
      setCreateError('Choose the case this notice belongs to.');
      return;
    }
    setCreating(true);
    try {
      const id =
        mode === 'paste'
          ? await createNoticeFromPaste({ caseId, title: title.trim() || undefined, noticeText })
          : await createNoticeFromDocument({ caseId, documentId, title: title.trim() || undefined });
      router.push(`/app/notices/${id}`);
    } catch (err) {
      setCreateError(errorMessage(err, 'Could not save the notice.'));
      setCreating(false);
    }
  }

  const readyDocuments = (documents?.items ?? []).filter((d) => d.status === 'ready');

  return (
    <>
      <PageHeader
        title="Notices"
        description="Capture an audit notice, extract the requests with AI assistance, and track the response from intake to submission."
      />

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="grid min-w-0 grid-cols-1 gap-6 lg:grid-cols-[1.4fr_1fr] lg:items-start"
      >
        <div className="min-w-0">
          <div className="mb-4 flex max-w-xs flex-wrap items-end gap-3">
            <div className="min-w-52 flex-1">
              <label htmlFor="notice-case-filter" className="block text-xs font-medium text-muted">
                Case
              </label>
              <Select
                id="notice-case-filter"
                value={caseFilter}
                onChange={(e) => setCaseFilter(e.target.value)}
                className="mt-1"
              >
                <option value="">All cases</option>
                {(cases?.items ?? []).map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title}
                  </option>
                ))}
              </Select>
            </div>
          </div>

          {error && (
            <div className="mb-4">
              <Alert tone="error" className="glass">{error}</Alert>
            </div>
          )}

          <div className="overflow-hidden rounded-xl border border-border bg-background glass">
            {loading ? (
              <div className="space-y-3 p-6">
                {Array.from({ length: 4 }).map((_, i) => (
                  <Skeleton key={i} className="h-10 w-full" />
                ))}
              </div>
            ) : (data?.items.length ?? 0) === 0 ? (
              <div className="p-8">
                <EmptyState
                  icon={<Mail size={26} />}
                  title="No notices yet"
                  description="Add your first audit notice on the right — paste the text or pick an uploaded document, and TaxVault will extract the periods, topics, document requests and deadlines for your review."
                />
              </div>
            ) : (
              <ul className="divide-y divide-border">
                {(data?.items ?? []).map((notice) => (
                  <li key={notice.id}>
                    <motion.div
                      whileHover={{ backgroundColor: 'rgba(255, 92, 0, 0.04)' }}
                      className="transition-colors duration-150"
                    >
                      <Link
                        href={`/app/notices/${notice.id}`}
                        className="flex items-start gap-3 px-4 py-4 sm:items-center sm:gap-4 sm:px-6"
                      >
                        <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-accent/5 text-accent">
                          <Mail size={16} aria-hidden="true" />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-medium text-ink">{notice.title}</span>
                          <span className="mt-0.5 block text-xs text-muted">
                            {notice.itemCount} extracted item{notice.itemCount === 1 ? '' : 's'}
                            {notice.deadline
                              ? ` · deadline ${new Date(notice.deadline).toLocaleDateString()}`
                              : ''}
                          </span>
                        </span>
                        <Badge tone={statusTone[notice.status] ?? 'neutral'}>
                          {noticeStatusLabel(notice.status)}
                        </Badge>
                        <ArrowRight size={15} className="shrink-0 text-muted" aria-hidden="true" />
                      </Link>
                    </motion.div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <Card className="min-w-0 glass hover-lift p-6">
          <h2 className="flex items-center gap-2 text-base font-semibold text-ink">
            <Plus size={18} className="text-accent" aria-hidden="true" />
            Add a notice
          </h2>
          <p className="mt-1.5 text-sm leading-relaxed text-muted">
            Every notice belongs to a case. AI extraction produces *suggestions* — nothing is
            saved as fact until you review it.
          </p>

          <form onSubmit={onCreate} noValidate className="mt-5 space-y-4">
            {createError && <Alert tone="error" className="glass">{createError}</Alert>}

            <Field id="notice-case" label="Case">
              <Select id="notice-case" value={caseId} onChange={(e) => setCaseId(e.target.value)} required>
                <option value="">Choose a case…</option>
                {(cases?.items ?? []).map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title}
                  </option>
                ))}
              </Select>
            </Field>

            <Field id="notice-title" label="Title (optional)">
              <Input
                id="notice-title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="NBR VAT audit notice — Q3 2024"
                maxLength={200}
              />
            </Field>

            <div role="radiogroup" aria-label="Notice source" className="flex gap-2">
              {(['paste', 'document'] as const).map((value) => (
                <button
                  key={value}
                  type="button"
                  role="radio"
                  aria-checked={mode === value}
                  onClick={() => setMode(value)}
                  className={`rounded-md border px-3.5 py-2 text-sm font-medium transition-colors duration-150 ${
                    mode === value
                      ? 'border-accent bg-accent/5 text-accent'
                      : 'border-border text-muted hover:text-ink'
                  }`}
                >
                  {value === 'paste' ? 'Paste text' : 'Uploaded document'}
                </button>
              ))}
            </div>

            {mode === 'paste' ? (
              <Field id="notice-text" label="Notice text">
                <textarea
                  id="notice-text"
                  value={noticeText}
                  onChange={(e) => setNoticeText(e.target.value)}
                  required
                  rows={10}
                  placeholder="Paste the full notice text here…"
                  className="w-full rounded-md border border-border bg-background px-3.5 py-3 text-sm leading-relaxed text-ink placeholder:text-muted/70 transition-colors duration-150 focus:border-accent focus:ring-1 focus:ring-accent"
                />
              </Field>
            ) : (
              <Field id="notice-document" label="Document">
                <Select
                  id="notice-document"
                  value={documentId}
                  onChange={(e) => setDocumentId(e.target.value)}
                  required
                >
                  <option value="">Choose a ready document…</option>
                  {readyDocuments.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.title}
                    </option>
                  ))}
                </Select>
                {readyDocuments.length === 0 && (
                  <p className="mt-1.5 text-xs text-muted">
                    No ready documents yet — upload one on the Documents page and wait for
                    extraction to finish.
                  </p>
                )}
              </Field>
            )}

            <Button type="submit" className="w-full btn-press" loading={creating}>
              Save notice
            </Button>
          </form>
        </Card>
      </motion.div>
    </>
  );
}
