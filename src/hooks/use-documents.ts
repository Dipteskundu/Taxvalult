'use client';

/**
 * Document data hooks (FR-DOC-01..10): list with filters, detail, multipart
 * upload and status polling. Uploads go through `apiUpload` (FormData) and
 * the list re-polls while any document is still `pending`/`processing` so the
 * ingestion worker's progress shows up without a manual refresh.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { api, apiUpload } from '@/lib/api-client';
import type {
  DocumentDetailResponse,
  DocumentListResponse,
  DocumentStatus,
  UploadResponse,
} from '@/types';
import { errorMessage } from './use-cases';

// Re-exported so document screens can import the shared error formatter from
// the module they already use.
export { errorMessage } from './use-cases';

export interface DocumentFilters {
  caseId?: string;
  status?: DocumentStatus;
  taxType?: string;
  docType?: string;
  year?: number;
  tag?: string;
  q?: string;
  includeDeleted?: boolean;
  limit?: number;
  offset?: number;
}

function toQuery(filters: DocumentFilters): string {
  const params = new URLSearchParams();
  if (filters.caseId) params.set('caseId', filters.caseId);
  if (filters.status) params.set('status', filters.status);
  if (filters.taxType) params.set('taxType', filters.taxType);
  if (filters.docType) params.set('docType', filters.docType);
  if (filters.year) params.set('year', String(filters.year));
  if (filters.tag) params.set('tag', filters.tag);
  if (filters.q) params.set('q', filters.q);
  if (filters.includeDeleted) params.set('includeDeleted', 'true');
  params.set('limit', String(filters.limit ?? 50));
  params.set('offset', String(filters.offset ?? 0));
  return params.toString();
}

/** True while at least one document is still being ingested. */
export function isInFlight(statuses: readonly DocumentStatus[]): boolean {
  return statuses.some((s) => s === 'pending' || s === 'processing');
}

/**
 * Paged document list. `enabled: false` defers the first fetch (used by
 * dialogs that only need data when open). While any row is
 * `pending`/`processing` the hook re-polls every 3s until the queue settles —
 * SRS 3.2 step 6.
 */
export function useDocumentList(
  filters: DocumentFilters,
  options: { enabled?: boolean; poll?: boolean } = {},
) {
  const { enabled = true, poll = true } = options;
  const [data, setData] = useState<DocumentListResponse | null>(null);
  const [loading, setLoading] = useState(enabled);
  const [error, setError] = useState<string | null>(null);
  const reqSeq = useRef(0);

  const query = toQuery(filters);

  const load = useCallback(
    async (showLoading = true) => {
      if (!enabled) return;
      const seq = ++reqSeq.current;
      if (showLoading) setLoading(true);
      try {
        const result = await api.get<DocumentListResponse>(`/documents?${query}`);
        if (seq !== reqSeq.current) return;
        setData(result);
        setError(null);
      } catch (err) {
        if (seq !== reqSeq.current) return;
        setError(errorMessage(err, 'Could not load documents.'));
      } finally {
        if (seq === reqSeq.current && showLoading) setLoading(false);
      }
    },
    [query, enabled],
  );

  useEffect(() => {
    if (!enabled) return;
    // Fetch on mount/filter change; setState lands after the network await.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
  }, [load, enabled]);

  // Background polling while ingestion is in flight.
  const inFlight = data ? isInFlight(data.items.map((d) => d.status)) : false;
  useEffect(() => {
    if (!poll || !enabled || !inFlight) return;
    const timer = setInterval(() => void load(false), 3000);
    return () => clearInterval(timer);
  }, [poll, enabled, inFlight, load]);

  return { data, loading, error, inFlight, reload: load };
}

/** Document detail: metadata, versions and linked cases. */
export function useDocument(documentId: string | undefined) {
  const [data, setData] = useState<DocumentDetailResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!documentId) return;
    setLoading(true);
    try {
      const result = await api.get<DocumentDetailResponse>(`/documents/${documentId}`);
      setData(result);
      setError(null);
    } catch (err) {
      setError(errorMessage(err, 'Could not load this document.'));
    } finally {
      setLoading(false);
    }
  }, [documentId]);

  useEffect(() => {
    // Fetch on mount/document change; setState lands after the await.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
  }, [load]);

  // Poll while this document is still ingesting.
  const status = data?.document.status;
  const inFlight = status === 'pending' || status === 'processing';
  useEffect(() => {
    if (!inFlight) return;
    const timer = setInterval(() => {
      void (async () => {
        try {
          const result = await api.get<DocumentDetailResponse>(`/documents/${documentId}`);
          setData(result);
        } catch {
          // Keep the last good state; the next poll retries.
        }
      })();
    }, 2500);
    return () => clearInterval(timer);
  }, [inFlight, documentId]);

  return { data, loading, error, inFlight, reload: load };
}

export interface UploadOptions {
  files: File[];
  title?: string;
  docType?: string;
  taxType?: string;
  taxYear?: number;
  counterparty?: string;
  tags?: string[];
  confidentiality?: string;
  caseId?: string;
  allowDuplicate?: boolean;
}

/**
 * Build the multipart payload. Metadata is shared across the batch (the
 * per-file title falls back to the file name server-side).
 */
export function buildUploadForm(options: UploadOptions): FormData {
  const form = new FormData();
  for (const file of options.files) form.append('files', file);
  if (options.title) form.append('title', options.title);
  if (options.docType) form.append('docType', options.docType);
  if (options.taxType) form.append('taxType', options.taxType);
  if (options.taxYear !== undefined) form.append('taxYear', String(options.taxYear));
  if (options.counterparty) form.append('counterparty', options.counterparty);
  if (options.tags && options.tags.length > 0) form.append('tags', options.tags.join(','));
  if (options.confidentiality) form.append('confidentiality', options.confidentiality);
  if (options.caseId) form.append('caseId', options.caseId);
  if (options.allowDuplicate) form.append('allowDuplicate', 'true');
  return form;
}

/** Upload files (FR-DOC-01..04). Throws `ApiError` with a 409 for duplicates. */
export async function uploadDocuments(options: UploadOptions): Promise<UploadResponse> {
  return apiUpload<UploadResponse>('/documents', buildUploadForm(options));
}

export interface DocumentPatch {
  title?: string;
  docType?: string | null;
  taxType?: string | null;
  taxYear?: number | null;
  counterparty?: string | null;
  tags?: string[];
  confidentiality?: string;
}

export async function updateDocument(documentId: string, patch: DocumentPatch): Promise<void> {
  await api.patch(`/documents/${documentId}`, patch);
}

export async function deleteDocument(documentId: string): Promise<void> {
  await api.delete(`/documents/${documentId}`);
}

export async function restoreDocument(documentId: string): Promise<void> {
  await api.post(`/documents/${documentId}/restore`);
}

export async function purgeDocument(documentId: string): Promise<void> {
  await api.delete(`/documents/${documentId}/permanent`);
}

export async function retryDocument(documentId: string): Promise<void> {
  await api.post(`/documents/${documentId}/retry`);
}

/** Upload a replacement version (FR-DOC-08). */
export async function uploadDocumentVersion(
  documentId: string,
  file: File,
): Promise<{ version: number }> {
  const form = new FormData();
  form.append('files', file);
  return apiUpload<{ version: number }>(`/documents/${documentId}/versions`, form);
}
