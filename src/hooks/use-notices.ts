'use client';

/**
 * Notice assistant hooks (FR-NOTICE-01..06): intake, AI extraction review,
 * response checklist, assignments, response index and cover summary.
 * The AI only ever *suggests*; items become fact after `confirmNoticeItems`.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { api } from '@/lib/api-client';
import type {
  ChecklistStatus,
  NoticeDetailResponse,
  NoticeItemType,
  NoticeListResponse,
  ResponseIndexResponse,
} from '@/types';
import { errorMessage } from './use-cases';

export { errorMessage } from './use-cases';

const STATUS_LABELS: Record<string, string> = {
  pending: 'Awaiting extraction',
  extracted: 'Suggestions ready to review',
  confirmed: 'Confirmed',
  failed: 'Extraction failed',
};

export function noticeStatusLabel(status: string): string {
  return STATUS_LABELS[status] ?? status;
}

const TYPE_LABELS: Record<NoticeItemType, string> = {
  period: 'Period',
  topic: 'Topic',
  document_request: 'Document requested',
  deadline: 'Deadline',
};

export function noticeItemTypeLabel(type: NoticeItemType): string {
  return TYPE_LABELS[type];
}

const CHECKLIST_LABELS: Record<ChecklistStatus, string> = {
  present: 'Present',
  missing: 'Missing',
  needs_review: 'Needs review',
  not_applicable: 'Not applicable',
};

export function checklistStatusLabel(status: ChecklistStatus): string {
  return CHECKLIST_LABELS[status];
}

export function checklistStatusTone(
  status: ChecklistStatus,
): 'success' | 'danger' | 'warning' | 'neutral' {
  switch (status) {
    case 'present':
      return 'success';
    case 'missing':
      return 'danger';
    case 'needs_review':
      return 'warning';
    default:
      return 'neutral';
  }
}

/** Paged notice list, optionally scoped to one case. */
export function useNoticeList(caseId?: string) {
  const [data, setData] = useState<NoticeListResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const reqSeq = useRef(0);

  const load = useCallback(async () => {
    const seq = ++reqSeq.current;
    setLoading(true);
    try {
      const query = caseId ? `?caseId=${encodeURIComponent(caseId)}` : '';
      const result = await api.get<NoticeListResponse>(`/notices${query}`);
      if (seq !== reqSeq.current) return;
      setData(result);
      setError(null);
    } catch (err) {
      if (seq !== reqSeq.current) return;
      setError(errorMessage(err, 'Could not load notices.'));
    } finally {
      if (seq === reqSeq.current) setLoading(false);
    }
  }, [caseId]);

  useEffect(() => {
    // Fetch on mount/scope change; setState lands after the network await.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
  }, [load]);

  return { data, loading, error, reload: load };
}

/** Single notice with items + checklist; reload after every workflow step. */
export function useNotice(noticeId: string | undefined) {
  const [data, setData] = useState<NoticeDetailResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!noticeId) return;
    setLoading(true);
    try {
      const result = await api.get<NoticeDetailResponse>(`/notices/${noticeId}`);
      setData(result);
      setError(null);
    } catch (err) {
      setError(errorMessage(err, 'Could not load this notice.'));
    } finally {
      setLoading(false);
    }
  }, [noticeId]);

  useEffect(() => {
    // Fetch on mount/id change; setState lands after the network await.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
  }, [load]);

  return { data, loading, error, reload: load };
}

export async function createNoticeFromPaste(input: {
  caseId: string;
  title?: string;
  noticeText: string;
}): Promise<string> {
  const result = await api.post<{ notice: { id: string } }>('/notices', input);
  return result.notice.id;
}

export async function createNoticeFromDocument(input: {
  caseId: string;
  documentId: string;
  title?: string;
}): Promise<string> {
  const result = await api.post<{ notice: { id: string } }>('/notices/from-document', input);
  return result.notice.id;
}

export async function extractNotice(noticeId: string): Promise<void> {
  await api.post(`/notices/${noticeId}/extract`, {});
}

export async function confirmNoticeItems(
  noticeId: string,
  items: { id?: string; type: NoticeItemType; text: string }[],
): Promise<void> {
  await api.patch(`/notices/${noticeId}/items`, { items });
}

export async function buildNoticeChecklist(noticeId: string): Promise<void> {
  await api.post(`/notices/${noticeId}/checklist/build`, {});
}

export async function assignChecklistItem(
  noticeId: string,
  itemId: string,
  patch: { assignedTo?: string | null; dueDate?: string | null; status?: ChecklistStatus; note?: string | null },
): Promise<void> {
  await api.patch(`/notices/${noticeId}/checklist/${itemId}`, patch);
}

export async function fetchResponseIndex(noticeId: string): Promise<ResponseIndexResponse> {
  return api.get<ResponseIndexResponse>(`/notices/${noticeId}/response-index`);
}

export async function draftCoverSummary(
  noticeId: string,
): Promise<{ summary: string; confidence: number; generatedAt: string; disclaimer: string }> {
  return api.post(`/notices/${noticeId}/cover-summary`, {});
}
