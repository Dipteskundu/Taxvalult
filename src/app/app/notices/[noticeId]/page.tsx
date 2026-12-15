'use client';

/**
 * Notice detail (FR-NOTICE-02..06): review AI extraction, confirm items,
 * build the response checklist, assign work, then export the response
 * index and draft a cover summary — every step audit-logged server-side.
 */
import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
  Sparkles,
  Check,
  Plus,
  Trash2,
  ListChecks,
  FileText,
  Download,
  PenLine,
  ArrowLeft,
} from 'lucide-react';
import { PageHeader } from '@/components/app/page-header';
import {
  AiDisclaimer,
  Alert,
  Badge,
  Button,
  Card,
  EmptyState,
  Input,
  Select,
  Skeleton,
} from '@/components/ui/primitives';
import { api, apiDownloadText, downloadTextFile } from '@/lib/api-client';
import {
  assignChecklistItem,
  buildNoticeChecklist,
  checklistStatusLabel,
  checklistStatusTone,
  confirmNoticeItems,
  draftCoverSummary,
  errorMessage,
  extractNotice,
  fetchResponseIndex,
  noticeItemTypeLabel,
  noticeStatusLabel,
  useNotice,
} from '@/hooks/use-notices';
import type {
  ChecklistStatus,
  NoticeItemType,
  ResponseIndexResponse,
  UserListItem,
} from '@/types';

const ITEM_TYPES: NoticeItemType[] = ['document_request', 'topic', 'period', 'deadline'];
const STATUSES: ChecklistStatus[] = ['present', 'missing', 'needs_review', 'not_applicable'];

interface EditableItem {
  id?: string;
  type: NoticeItemType;
  text: string;
}

export default function NoticeDetailPage() {
  const params = useParams();
  const noticeId = typeof params.noticeId === 'string' ? params.noticeId : '';
  const { data, loading, error, reload } = useNotice(noticeId || undefined);

  const [rows, setRows] = useState<EditableItem[]>([]);
  const [busy, setBusy] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [members, setMembers] = useState<UserListItem[]>([]);
  const [responseIndex, setResponseIndex] = useState<ResponseIndexResponse | null>(null);
  const [cover, setCover] = useState<string | null>(null);
  const [coverConfidence, setCoverConfidence] = useState<number | null>(null);

  // Seed the editable extraction rows whenever fresh items arrive.
  const itemsKey = data ? data.items.map((i) => i.id).join(',') : '';
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (data) setRows(data.items.map((i) => ({ id: i.id, type: i.type, text: i.text })));
  }, [itemsKey]); // eslint-disable-line react-hooks/exhaustive-deps

  // Assignee picker data (admins only on the API; degrades quietly).
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await api.get<{ items: UserListItem[] }>('/users?limit=100');
        if (!cancelled) setMembers(res.items);
      } catch {
        /* non-admins: checklist still shows names from assignments already made */
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const run = useCallback(
    async (key: string, fn: () => Promise<void>) => {
      setBusy(key);
      setActionError(null);
      try {
        await fn();
        await reload();
      } catch (err) {
        setActionError(errorMessage(err, 'That step failed. Please try again.'));
      } finally {
        setBusy(null);
      }
    },
    [reload],
  );

  if (loading && !data) {
    return (
      <>
        <PageHeader title="Notice" />
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-32 w-full" />
          ))}
        </div>
      </>
    );
  }

  if (error && !data) {
    return (
      <>
        <PageHeader title="Notice" />
        <Alert tone="error">{error}</Alert>
        <Link href="/app/notices" className="mt-4 inline-flex items-center gap-1.5 text-sm text-accent hover:underline">
          <ArrowLeft size={14} aria-hidden="true" /> Back to notices
        </Link>
      </>
    );
  }

  if (!data) return null;

  const { notice, checklist } = data;
  const confirmed = notice.status === 'confirmed';
  const typeTone = (type: NoticeItemType): 'accent' | 'neutral' | 'warning' =>
    type === 'document_request' ? 'accent' : type === 'deadline' ? 'warning' : 'neutral';

  return (
    <>
      <PageHeader
        title={notice.title}
        description="Review the AI extraction, confirm what the authority actually asked for, then work the response checklist."
        actions={<Badge tone="accent">{noticeStatusLabel(notice.status)}</Badge>}
      />

      <Link href="/app/notices" className="mb-5 inline-flex items-center gap-1.5 text-sm text-accent hover:underline">
        <ArrowLeft size={14} aria-hidden="true" /> All notices
      </Link>

      {error && (
        <div className="mb-5">
          <Alert tone="warning">{error}</Alert>
        </div>
      )}
      {actionError && (
        <div className="mb-5">
          <Alert tone="error">{actionError}</Alert>
        </div>
      )}

      {notice.deadline && (
        <Alert tone="warning" className="mb-5">
          Response deadline extracted from the notice:{' '}
          <strong>{new Date(notice.deadline).toLocaleDateString()}</strong>
        </Alert>
      )}

      <div className="space-y-6">
        {/* Step 1+2: extraction review */}
        <Card>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="flex items-center gap-2 text-base font-semibold text-ink">
              <Sparkles size={18} className="text-accent" aria-hidden="true" />
              Extracted requests
            </h2>
            <Button
              size="sm"
              loading={busy === 'extract'}
              onClick={() => void run('extract', () => extractNotice(notice.id))}
            >
              {rows.length > 0 ? 'Re-run extraction' : 'Extract with AI'}
            </Button>
          </div>
          <p className="mt-1.5 text-sm leading-relaxed text-muted">
            Suggestions only — edit, add or remove lines, then confirm. Nothing here is saved as
            fact until you confirm.
          </p>

          {rows.length === 0 ? (
            <p className="mt-4 text-sm text-muted">No items yet. Run extraction to suggest periods, topics, document requests and deadlines.</p>
          ) : (
            <>
              <ul className="mt-4 space-y-2">
                {rows.map((row, idx) => (
                  <li key={row.id ?? `new-${idx}`} className="flex flex-wrap items-center gap-2">
                    <Badge tone={typeTone(row.type)}>{noticeItemTypeLabel(row.type)}</Badge>
                    <Select
                      aria-label="Item type"
                      value={row.type}
                      onChange={(e) =>
                        setRows((prev) => prev.map((r, i) => (i === idx ? { ...r, type: e.target.value as NoticeItemType } : r)))
                      }
                      className="h-10 w-full sm:w-44"
                    >
                      {ITEM_TYPES.map((t) => (
                        <option key={t} value={t}>
                          {noticeItemTypeLabel(t)}
                        </option>
                      ))}
                    </Select>
                    <Input
                      aria-label="Item text"
                      value={row.text}
                      onChange={(e) =>
                        setRows((prev) => prev.map((r, i) => (i === idx ? { ...r, text: e.target.value } : r)))
                      }
                      className="min-w-0 w-full flex-1 sm:min-w-52"
                    />
                    <Button
                      variant="ghost"
                      size="sm"
                      aria-label="Remove item"
                      onClick={() => setRows((prev) => prev.filter((_, i) => i !== idx))}
                    >
                      <Trash2 size={15} aria-hidden="true" />
                    </Button>
                  </li>
                ))}
              </ul>
              <div className="mt-4 flex flex-wrap gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setRows((prev) => [...prev, { type: 'document_request', text: '' }])}
                >
                  <Plus size={14} aria-hidden="true" /> Add item
                </Button>
                <Button
                  size="sm"
                  loading={busy === 'confirm'}
                  disabled={rows.some((r) => !r.text.trim())}
                  onClick={() =>
                    void run('confirm', async () => {
                      await confirmNoticeItems(
                        notice.id,
                        rows.filter((r) => r.text.trim()).map((r) => ({ id: r.id, type: r.type, text: r.text.trim() })),
                      );
                    })
                  }
                >
                  <Check size={14} aria-hidden="true" /> Confirm items
                </Button>
                {confirmed && <Badge tone="success">Confirmed — checklist can be built</Badge>}
              </div>
            </>
          )}
        </Card>

        {/* Step 3: checklist */}
        <Card>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="flex items-center gap-2 text-base font-semibold text-ink">
              <ListChecks size={18} className="text-accent" aria-hidden="true" />
              Response checklist
            </h2>
            <Button
              size="sm"
              loading={busy === 'build'}
              onClick={() => void run('build', () => buildNoticeChecklist(notice.id))}
            >
              Build checklist
            </Button>
          </div>
          <p className="mt-1.5 text-sm leading-relaxed text-muted">
            Each confirmed request is matched against this case&apos;s documents. Assign owners
            and due dates, or override a status by hand.
          </p>

          {checklist.length === 0 ? (
            <p className="mt-4 text-sm text-muted">No checklist yet — confirm the extracted items, then build it.</p>
          ) : (
            <ul className="mt-4 divide-y divide-border">
              {checklist.map((row) => (
                <li key={row.id} className="py-3.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="min-w-0 flex-1 break-words text-sm text-ink">{row.text}</span>
                    <Badge tone={typeTone(row.type)}>{noticeItemTypeLabel(row.type)}</Badge>
                    <Badge tone={checklistStatusTone(row.status)}>{checklistStatusLabel(row.status)}</Badge>
                  </div>
                  <div className="mt-2 flex flex-wrap items-center gap-2 text-sm">
                    {row.documentId ? (
                      <Link
                        href={`/app/documents/${row.documentId}`}
                        className="inline-flex items-center gap-1.5 text-accent hover:underline"
                      >
                        <FileText size={13} aria-hidden="true" />
                        {row.documentTitle ?? 'Document'}
                        {row.page ? ` · page ${row.page}` : ''}
                      </Link>
                    ) : (
                      <span className="text-xs text-muted">No matching document in this case yet</span>
                    )}
                    <Select
                      aria-label={`Assign ${row.text}`}
                      value={row.assignedTo ?? ''}
                      onChange={(e) =>
                        void run(`assign-${row.id}`, () =>
                          assignChecklistItem(notice.id, row.itemId, {
                            assignedTo: e.target.value || null,
                          }),
                        )
                      }
                      className="h-9 w-48"
                    >
                      <option value="">Unassigned</option>
                      {members.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.name}
                        </option>
                      ))}
                      {row.assigneeName && !members.some((m) => m.id === row.assignedTo) && (
                        <option value={row.assignedTo ?? ''}>{row.assigneeName}</option>
                      )}
                    </Select>
                    <Input
                      type="date"
                      aria-label="Due date"
                      defaultValue={row.dueDate ? row.dueDate.slice(0, 10) : ''}
                      onBlur={(e) =>
                        void run(`due-${row.id}`, () =>
                          assignChecklistItem(notice.id, row.itemId, {
                            dueDate: e.target.value ? new Date(e.target.value).toISOString() : null,
                          }),
                        )
                      }
                      className="h-9 w-full sm:w-44"
                    />
                    <Select
                      aria-label="Override status"
                      value={row.status}
                      onChange={(e) =>
                        void run(`status-${row.id}`, () =>
                          assignChecklistItem(notice.id, row.itemId, {
                            status: e.target.value as ChecklistStatus,
                          }),
                        )
                      }
                      className="h-9 w-full sm:w-44"
                    >
                      {STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {checklistStatusLabel(s)}
                        </option>
                      ))}
                    </Select>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>

        {/* Step 4: response index + cover */}
        <Card>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="flex items-center gap-2 text-base font-semibold text-ink">
              <FileText size={18} className="text-accent" aria-hidden="true" />
              Response index &amp; cover summary
            </h2>
            <div className="flex flex-wrap gap-2">
              <Button
                variant="secondary"
                size="sm"
                loading={busy === 'index'}
                onClick={async () => {
                  setBusy('index');
                  setActionError(null);
                  try {
                    setResponseIndex(await fetchResponseIndex(notice.id));
                  } catch (err) {
                    setActionError(errorMessage(err, 'Could not load the response index.'));
                  } finally {
                    setBusy(null);
                  }
                }}
              >
                <FileText size={14} aria-hidden="true" /> Response index
              </Button>
              <Button
                variant="secondary"
                size="sm"
                loading={busy === 'cover'}
                onClick={async () => {
                  setBusy('cover');
                  setActionError(null);
                  try {
                    const draft = await draftCoverSummary(notice.id);
                    setCover(draft.summary);
                    setCoverConfidence(draft.confidence);
                  } catch (err) {
                    setActionError(errorMessage(err, 'Could not draft the cover summary.'));
                  } finally {
                    setBusy(null);
                  }
                }}
              >
                <PenLine size={14} aria-hidden="true" /> Draft cover summary
              </Button>
            </div>
          </div>

          {responseIndex && (
            <div className="mt-4">
              <div className="flex flex-wrap gap-2">
                <Badge tone="success">{responseIndex.presentCount} present</Badge>
                <Badge tone="warning">{responseIndex.needsReviewCount} needs review</Badge>
                <Badge tone="danger">{responseIndex.missingCount} missing</Badge>
                <Badge tone="neutral">{responseIndex.totalDocuments} documents indexed</Badge>
              </div>
              {responseIndex.items.length === 0 ? (
                <p className="mt-3 text-sm text-muted">No matched documents to index yet.</p>
              ) : (
                <ul className="mt-3 divide-y divide-border text-sm">
                  {responseIndex.items.map((item) => (
                    <li key={item.itemId} className="flex flex-wrap items-center gap-2 py-2.5">
                      <span className="font-medium text-ink">{item.reference}</span>
                      <span className="text-muted">— for: {item.request}</span>
                      <Badge tone={checklistStatusTone(item.status)}>{checklistStatusLabel(item.status)}</Badge>
                    </li>
                  ))}
                </ul>
              )}
              <Button
                variant="ghost"
                size="sm"
                className="mt-3"
                onClick={async () => {
                  try {
                    const csv = await apiDownloadText(`/notices/${notice.id}/response-index.csv`);
                    downloadTextFile('response-index.csv', csv);
                  } catch (err) {
                    setActionError(errorMessage(err, 'CSV download failed.'));
                  }
                }}
              >
                <Download size={14} aria-hidden="true" /> Download index (CSV)
              </Button>
            </div>
          )}

          {cover !== null && (
            <div className="mt-5">
              <label htmlFor="cover-summary" className="block text-sm font-medium text-ink">
                Cover summary draft
                {coverConfidence !== null && (
                  <span className="ml-2 text-xs font-normal text-muted">
                    confidence {Math.round(coverConfidence * 100)}% — edit freely before sending
                  </span>
                )}
              </label>
              <textarea
                id="cover-summary"
                value={cover}
                onChange={(e) => setCover(e.target.value)}
                rows={12}
                className="mt-2 w-full rounded-md border border-border bg-background px-3.5 py-3 text-sm leading-relaxed text-ink transition-colors duration-150 focus:border-accent"
              />
              <AiDisclaimer className="mt-2" />
            </div>
          )}

          {!responseIndex && cover === null && checklist.length === 0 && (
            <EmptyState
              icon={<FileText size={24} />}
              title="Nothing to export yet"
              description="Build the checklist first — the response index and cover summary describe its outcome."
            />
          )}
        </Card>
      </div>
    </>
  );
}
