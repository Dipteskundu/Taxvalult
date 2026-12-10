'use client';

/**
 * Case data hooks (FR-CASE-01..06): list, detail and mutations for the
 * Cases screens. Every hook is tenant-scoped by the API; errors surface as
 * `ApiError` so pages can show the server's message (including the
 * degraded-mode hint when DATABASE_URL is missing).
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { api, ApiError } from '@/lib/api-client';
import type {
  CaseDetailResponse,
  CaseFormInput,
  CaseListResponse,
  CaseStatus,
} from '@/types';

/** Human message for an API error, with the degraded-mode hint. */
export function errorMessage(err: unknown, fallback: string): string {
  if (err instanceof ApiError) {
    if (err.status === 503) {
      return 'The database is not configured. Add DATABASE_URL to server/.env (see .env.example) and restart.';
    }
    return err.message;
  }
  return fallback;
}

export interface CaseFilters {
  status?: CaseStatus;
  taxType?: string;
  year?: number;
  q?: string;
  limit?: number;
  offset?: number;
}

function toQuery(filters: CaseFilters): string {
  const params = new URLSearchParams();
  if (filters.status) params.set('status', filters.status);
  if (filters.taxType) params.set('taxType', filters.taxType);
  if (filters.year) params.set('year', String(filters.year));
  if (filters.q) params.set('q', filters.q);
  params.set('limit', String(filters.limit ?? 50));
  params.set('offset', String(filters.offset ?? 0));
  return params.toString();
}

/** Paged case list. Reloads whenever the filters change. */
export function useCaseList(filters: CaseFilters) {
  const [data, setData] = useState<CaseListResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const reqSeq = useRef(0);

  const query = toQuery(filters);

  const load = useCallback(async () => {
    const seq = ++reqSeq.current;
    setLoading(true);
    try {
      const result = await api.get<CaseListResponse>(`/cases?${query}`);
      if (seq !== reqSeq.current) return; // stale response
      setData(result);
      setError(null);
    } catch (err) {
      if (seq !== reqSeq.current) return;
      setError(errorMessage(err, 'Could not load cases.'));
    } finally {
      if (seq === reqSeq.current) setLoading(false);
    }
  }, [query]);

  useEffect(() => {
    // Data fetch on filter change. The setState calls inside `load` happen
    // across awaits, matching the audit-log page's established pattern.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
  }, [load]);

  return { data, loading, error, reload: load };
}

/** Case detail with linked documents and timeline (FR-CASE-04). */
export function useCase(caseId: string | undefined) {
  const [data, setData] = useState<CaseDetailResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!caseId) return;
    setLoading(true);
    try {
      const result = await api.get<CaseDetailResponse>(`/cases/${caseId}`);
      setData(result);
      setError(null);
    } catch (err) {
      setError(errorMessage(err, 'Could not load this case.'));
    } finally {
      setLoading(false);
    }
  }, [caseId]);

  useEffect(() => {
    // Fetch on mount/case change; setState lands after the network await.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
  }, [load]);

  return { data, loading, error, reload: load };
}

/** Create a case (FR-CASE-01). Returns the new id for navigation. */
export async function createCase(input: CaseFormInput): Promise<string> {
  const result = await api.post<{ case: { id: string } }>('/cases', input);
  return result.case.id;
}

/** Patch a case: fields, status and/or assignees (FR-CASE-02/06). */
export async function updateCase(caseId: string, input: Partial<CaseFormInput> & { status?: CaseStatus; clearDeadline?: boolean }): Promise<void> {
  await api.patch(`/cases/${caseId}`, input);
}

/** Link documents to a case (FR-CASE-03). */
export async function linkCaseDocuments(caseId: string, documentIds: string[]): Promise<void> {
  await api.post(`/cases/${caseId}/documents`, { documentIds });
}

/** Unlink a document from a case. */
export async function unlinkCaseDocument(caseId: string, documentId: string): Promise<void> {
  await api.delete(`/cases/${caseId}/documents/${documentId}`);
}
