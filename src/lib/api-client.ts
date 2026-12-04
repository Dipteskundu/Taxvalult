const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || '/api/v1';

interface RequestOptions extends RequestInit {
  params?: Record<string, string | number | boolean | undefined>;
}

interface ApiResponse<T> {
  data: T;
  meta?: Record<string, unknown>;
}

interface ApiError {
  code: string;
  message: string;
  details?: unknown;
  requestId: string;
}

interface ApiErrorResponse {
  error: ApiError;
}

interface User {
  id: string;
  tenantId: string;
  email: string;
  fullName: string;
  role: string;
  isActive: boolean;
  lastLoginAt: string | null;
  createdAt: string;
  updatedAt: string;
}

interface Case {
  id: string;
  tenantId: string;
  title: string;
  caseNumber: string;
  taxType: string;
  taxYears: number[];
  authority: string | null;
  deadline: string | null;
  status: string;
  assigneeIds: string[];
  createdById: string;
  createdAt: string;
  updatedAt: string;
}

interface Document {
  id: string;
  tenantId: string;
  caseId: string | null;
  title: string;
  docType: string;
  taxYear: number | null;
  taxType: string | null;
  counterparty: string | null;
  tags: string[];
  confidentiality: string;
  size: number;
  mimeType: string;
  sha256: string;
  storageKey: string;
  status: string;
  uploaderId: string;
  ocrConfidence: number | null;
  errorReason: string | null;
  createdAt: string;
  updatedAt: string;
}

interface PaginatedResponse<T> {
  data: T[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

interface SearchResult {
  id: string;
  documentId: string;
  title: string;
  snippet: string;
  pageNumber: number | null;
  metadata: Record<string, unknown>;
}

interface AskResponse {
  answer: string;
  citations: Array<{
    documentId: string;
    pageNumber: number;
    snippet: string;
  }>;
  disclaimer: string;
}

interface HealthResponse {
  status: string;
  version: string;
  commit: string;
  database: {
    status: string;
    latencyMs: number;
  };
}

class ApiClient {
  private baseUrl: string;
  private accessToken: string | null = null;

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl;
  }

  setAccessToken(token: string | null) {
    this.accessToken = token;
  }

  private buildUrl(path: string, params?: Record<string, string | number | boolean | undefined>): string {
    const url = new URL(`${this.baseUrl}${path}`, typeof window !== 'undefined' ? window.location.origin : 'http://localhost');
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          url.searchParams.append(key, String(value));
        }
      });
    }
    return url.toString();
  }

  private async request<T>(path: string, options: RequestOptions = {}): Promise<T> {
    const { params, headers, ...fetchOptions } = options;

    const requestHeaders: HeadersInit = {
      'Content-Type': 'application/json',
      ...headers,
    };

    if (this.accessToken) {
      (requestHeaders as Record<string, string>)['Authorization'] = `Bearer ${this.accessToken}`;
    }

    const url = this.buildUrl(path, params);

    const response = await fetch(url, {
      ...fetchOptions,
      headers: requestHeaders,
      credentials: 'include',
    });

    const contentType = response.headers.get('content-type');
    const isJson = contentType?.includes('application/json');

    if (!response.ok) {
      let errorData: ApiErrorResponse | null = null;
      if (isJson) {
        errorData = await response.json();
      }
      const message = errorData?.error?.message || `HTTP ${response.status}: ${response.statusText}`;
      const error = new Error(message) as Error & { code?: string; status?: number; details?: unknown; requestId?: string };
      error.code = errorData?.error?.code;
      error.status = response.status;
      error.details = errorData?.error?.details;
      error.requestId = errorData?.error?.requestId;
      throw error;
    }

    if (response.status === 204) {
      return undefined as T;
    }

    if (!isJson) {
      return undefined as T;
    }

    const data: ApiResponse<T> = await response.json();
    return data.data;
  }

  async get<T>(path: string, params?: Record<string, string | number | boolean | undefined>): Promise<T> {
    return this.request<T>(path, { method: 'GET', params });
  }

  async post<T>(path: string, body?: unknown): Promise<T> {
    return this.request<T>(path, {
      method: 'POST',
      body: body ? JSON.stringify(body) : undefined,
    });
  }

  async put<T>(path: string, body?: unknown): Promise<T> {
    return this.request<T>(path, {
      method: 'PUT',
      body: body ? JSON.stringify(body) : undefined,
    });
  }

  async patch<T>(path: string, body?: unknown): Promise<T> {
    return this.request<T>(path, {
      method: 'PATCH',
      body: body ? JSON.stringify(body) : undefined,
    });
  }

  async delete<T>(path: string): Promise<T> {
    return this.request<T>(path, { method: 'DELETE' });
  }

  // Auth endpoints
  async register(data: { email: string; password: string; fullName: string; organizationName: string }) {
    return this.post<{ user: User }>('/auth/register', data);
  }

  async login(data: { email: string; password: string; rememberMe?: boolean }) {
    return this.post<{ accessToken: string; user: User }>('/auth/login', data);
  }

  async refresh() {
    return this.post<{ accessToken: string }>('/auth/refresh');
  }

  async logout() {
    return this.post<void>('/auth/logout');
  }

  // Cases endpoints
  async listCases(params?: { page?: number; limit?: number; status?: string; taxType?: string }) {
    return this.get<PaginatedResponse<Case>>('/cases', params);
  }

  async createCase(data: { title: string; caseNumber: string; taxType: string; taxYears: number[]; authority: string; deadline: string; assigneeIds?: string[] }) {
    return this.post<Case>('/cases', data);
  }

  async getCase(id: string) {
    return this.get<Case>(`/cases/${id}`);
  }

  async updateCase(id: string, data: Partial<{ title: string; taxType: string; taxYears: number[]; authority: string; deadline: string; status: string; assigneeIds: string[] }>) {
    return this.patch<Case>(`/cases/${id}`, data);
  }

  // Documents endpoints
  async listDocuments(params?: { page?: number; limit?: number; caseId?: string; status?: string }) {
    return this.get<PaginatedResponse<Document>>('/documents', params);
  }

  async uploadDocument(file: File, metadata: { title: string; docType: string; taxYear: number; taxType: string; counterparty?: string; tags?: string[]; confidentiality?: string }) {
    const formData = new FormData();
    formData.append('file', file);
    Object.entries(metadata).forEach(([key, value]) => {
      if (value !== undefined) {
        if (Array.isArray(value)) {
          value.forEach(v => formData.append(key, v));
        } else {
          formData.append(key, String(value));
        }
      }
    });

    return this.request<Document>('/documents/upload', {
      method: 'POST',
      body: formData,
      headers: {},
    });
  }

  async getDocument(id: string) {
    return this.get<Document>(`/documents/${id}`);
  }

  async downloadDocument(id: string) {
    const url = this.buildUrl(`/documents/${id}/download`);
    const response = await fetch(url, {
      headers: this.accessToken ? { Authorization: `Bearer ${this.accessToken}` } : {},
      credentials: 'include',
    });
    if (!response.ok) throw new Error('Download failed');
    return response.blob();
  }

  // Search endpoints
  async search(params: { q: string; caseId?: string; taxYear?: number; taxType?: string; docType?: string; page?: number; limit?: number }) {
    return this.get<PaginatedResponse<SearchResult>>('/search', params);
  }

  // Ask endpoints
  async askQuestion(data: { question: string; caseId?: string; taxYear?: number; taxType?: string }) {
    return this.post<AskResponse>('/ask', data);
  }

  // Health
  async health() {
    return this.get<HealthResponse>('/health');
  }
}

export const apiClient = new ApiClient(API_BASE);