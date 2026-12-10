/**
 * Typed fetch wrapper for the TaxVault REST API (SRS DEP-02: the frontend
 * reaches the backend only through /api/v1; no secrets live here).
 *
 * - Access token is held in memory only (never localStorage).
 * - On a 401 the client silently refreshes once via the httpOnly cookie and
 *   retries the original request (FR-AUTH-03).
 * - Tracks first-request latency so the UI can show the "waking up" state
 *   when a free-tier host is cold (NFR-F-02).
 */

export interface ApiErrorBody {
  error: {
    code: string;
    message: string;
    details?: { path: string; message: string }[];
  };
}

export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly details?: { path: string; message: string }[];

  constructor(status: number, code: string, message: string, details?: ApiErrorBody['error']['details']) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

let accessToken: string | null = null;
let refreshPromise: Promise<boolean> | null = null;

/** Store the access token in memory (called by the auth store). */
export function setAccessToken(token: string | null): void {
  accessToken = token;
}

export function getAccessToken(): string | null {
  return accessToken;
}

/** First-request watcher for the wake-up indicator (NFR-F-02). */
let firstRequestAt: number | null = null;
let serverWaking = false;
const wakeListeners = new Set<(waking: boolean) => void>();

export function onWakeStateChange(listener: (waking: boolean) => void): () => void {
  wakeListeners.add(listener);
  return () => wakeListeners.delete(listener);
}

function setWaking(value: boolean): void {
  if (serverWaking !== value) {
    serverWaking = value;
    for (const listener of wakeListeners) listener(value);
  }
}

async function tryRefresh(): Promise<boolean> {
  // De-duplicate concurrent refreshes
  if (!refreshPromise) {
    refreshPromise = (async () => {
      try {
        const res = await fetch('/api/v1/auth/refresh', {
          method: 'POST',
          credentials: 'include',
        });
        if (!res.ok) return false;
        const data = (await res.json()) as { accessToken: string };
        accessToken = data.accessToken;
        return true;
      } catch {
        return false;
      } finally {
        refreshPromise = null;
      }
    })();
  }
  return refreshPromise;
}

interface RequestOptions extends Omit<RequestInit, 'body'> {
  body?: unknown;
  /** Skip the automatic 401-refresh-retry (used by auth endpoints themselves). */
  noRetry?: boolean;
}

export async function apiFetch<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { body, noRetry, headers, ...rest } = options;

  const isFirstRequest = firstRequestAt === null;
  if (isFirstRequest) firstRequestAt = Date.now();

  const send = async (): Promise<Response> => {
    const requestHeaders: Record<string, string> = { ...(headers as Record<string, string>) };
    if (body !== undefined) requestHeaders['Content-Type'] = 'application/json';
    if (accessToken) requestHeaders['Authorization'] = `Bearer ${accessToken}`;

    return fetch(`/api/v1${path}`, {
      ...rest,
      headers: requestHeaders,
      credentials: 'include',
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  };

  const startedAt = Date.now();
  let res: Response;
  try {
    res = await send();
  } catch {
    // Network failure: likely a cold host or offline
    setWaking(true);
    throw new ApiError(0, 'network_error', 'Could not reach the server. Check your connection.', undefined);
  } finally {
    if (isFirstRequest && Date.now() - startedAt > 2000) {
      // First request took > 2s -> show wake-up state briefly (NFR-F-02)
      setWaking(true);
      setTimeout(() => setWaking(false), 600);
    }
  }

  if (res.status === 401 && !noRetry) {
    const refreshed = await tryRefresh();
    if (refreshed) {
      res = await send();
    }
  }

  if (res.status === 204) return undefined as T;

  const text = await res.text();
  let payload: unknown = null;
  if (text) {
    try {
      payload = JSON.parse(text);
    } catch {
      payload = null;
    }
  }

  if (!res.ok) {
    const errBody = payload as ApiErrorBody | null;
    throw new ApiError(
      res.status,
      errBody?.error?.code ?? 'unknown_error',
      errBody?.error?.message ?? `Request failed (${res.status})`,
      errBody?.error?.details,
    );
  }

  return payload as T;
}

export const api = {
  get: <T>(path: string, options?: RequestOptions) => apiFetch<T>(path, { ...options, method: 'GET' }),
  post: <T>(path: string, body?: unknown, options?: RequestOptions) =>
    apiFetch<T>(path, { ...options, method: 'POST', body }),
  patch: <T>(path: string, body?: unknown, options?: RequestOptions) =>
    apiFetch<T>(path, { ...options, method: 'PATCH', body }),
  delete: <T>(path: string, options?: RequestOptions) =>
    apiFetch<T>(path, { ...options, method: 'DELETE' }),
};

/**
 * Multipart upload (FR-DOC-01). Separate from `apiFetch` because the body is
 * FormData — the browser must set the multipart boundary itself, so no
 * Content-Type header is added here. Shares the token/refresh behaviour.
 */
export async function apiUpload<T>(path: string, form: FormData): Promise<T> {
  const send = (): Promise<Response> => {
    const headers: Record<string, string> = {};
    if (accessToken) headers['Authorization'] = `Bearer ${accessToken}`;
    return fetch(`/api/v1${path}`, {
      method: 'POST',
      headers,
      credentials: 'include',
      body: form,
    });
  };

  let res: Response;
  try {
    res = await send();
  } catch {
    setWaking(true);
    throw new ApiError(0, 'network_error', 'Could not reach the server. Check your connection.');
  }

  if (res.status === 401) {
    const refreshed = await tryRefresh();
    if (refreshed) res = await send();
  }

  const text = await res.text();
  let payload: unknown = null;
  if (text) {
    try {
      payload = JSON.parse(text);
    } catch {
      payload = null;
    }
  }

  if (!res.ok) {
    const errBody = payload as ApiErrorBody | null;
    throw new ApiError(
      res.status,
      errBody?.error?.code ?? 'unknown_error',
      errBody?.error?.message ?? `Upload failed (${res.status})`,
      errBody?.error?.details,
    );
  }

  return payload as T;
}

/**
 * Download a text/CSV export (audit log, gap report, response index).
 * `apiFetch` parses JSON, so exports go through this raw variant — same
 * bearer token + one silent refresh-retry as `apiFetch`.
 */
export async function apiDownloadText(path: string): Promise<string> {
  const send = (): Promise<Response> => {
    const headers: Record<string, string> = {};
    if (accessToken) headers['Authorization'] = `Bearer ${accessToken}`;
    return fetch(`/api/v1${path}`, { headers, credentials: 'include' });
  };

  let res: Response;
  try {
    res = await send();
  } catch {
    throw new ApiError(0, 'network_error', 'Could not reach the server. Check your connection.');
  }
  if (res.status === 401) {
    const refreshed = await tryRefresh();
    if (refreshed) res = await send();
  }
  if (!res.ok) {
    const body = await res.json().catch(() => null) as ApiErrorBody | null;
    throw new ApiError(
      res.status,
      body?.error?.code ?? 'unknown_error',
      body?.error?.message ?? `Download failed (${res.status})`,
      body?.error?.details,
    );
  }
  return res.text();
}

/** Trigger a browser download for text content produced by an export endpoint. */
export function downloadTextFile(filename: string, text: string, mime = 'text/csv;charset=utf-8'): void {
  const blob = new Blob([text], { type: mime });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

/**
 * Resolve a signed file URL (NFR-S-04) into a href the browser can use for
 * `<img>`/`<iframe>` preview or a download link. `disposition=inline` is for
 * preview, `attachment` for download.
 */
export async function getSignedFileUrl(
  documentId: string,
  disposition: 'inline' | 'attachment' = 'attachment',
): Promise<string> {
  const data = await api.get<{ path: string }>(
    `/documents/${documentId}/signed-url?disposition=${disposition}`,
  );
  return `/api/v1${data.path}&disposition=${disposition}`;
}
