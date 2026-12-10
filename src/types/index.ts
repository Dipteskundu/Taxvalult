export type UserRole =
  | 'system_admin'
  | 'org_admin'
  | 'tax_manager'
  | 'tax_analyst'
  | 'external_auditor';

export type UserStatus = 'active' | 'invited' | 'suspended';

export interface PublicUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  tenantId: string;
  tenantName: string;
  emailVerified: boolean;
  createdAt: string;
}

export interface SessionResponse {
  accessToken: string;
  user: PublicUser;
}

export interface DashboardSummary {
  tenantId: string;
  counts: {
    teamMembers: number;
    activeMembers: number;
    auditEvents: number;
    openCases: number;
    upcomingDeadlines: number;
    documents: number;
    processingFailures: number;
  };
  recentActivity: {
    id: number;
    action: string;
    entityType: string | null;
    createdAt: string;
    actor: string;
  }[];
  generatedAt: string;
  phase: number;
}

export interface AuditLogItem {
  id: number;
  action: string;
  entityType: string | null;
  entityId: string | null;
  ip: string | null;
  metadata: Record<string, unknown>;
  createdAt: string;
  actor: { id: string; name: string; email: string } | null;
}

export interface UserListItem {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  emailVerified: boolean;
  lastLoginAt: string | null;
  createdAt: string;
}

export interface ContactPayload {
  name: string;
  email: string;
  company?: string;
  subject: string;
  message: string;
  website?: string;
}

/* ---------------------------------------------------------------------------
 * Vault vocabulary (mirrors server/src/config/tax.ts — keep in step)
 * ------------------------------------------------------------------------- */

export type TaxType =
  | 'corporate_income_tax'
  | 'vat'
  | 'withholding_tax'
  | 'advance_income_tax'
  | 'turnover_tax'
  | 'customs_duty'
  | 'other';

export type DocumentType =
  | 'invoice'
  | 'contract'
  | 'filed_return'
  | 'acknowledgement'
  | 'challan'
  | 'receipt'
  | 'withholding_certificate'
  | 'intercompany_agreement'
  | 'transfer_pricing_document'
  | 'financial_statement'
  | 'bank_statement'
  | 'correspondence'
  | 'board_resolution'
  | 'working_paper'
  | 'other';

export type ConfidentialityLevel = 'public' | 'internal' | 'confidential';

export type CaseStatus =
  | 'open'
  | 'in_review'
  | 'response_submitted'
  | 'closed'
  | 'reopened';

export type DocumentStatus = 'pending' | 'processing' | 'ready' | 'failed';

/* ---------------------------------------------------------------------------
 * Cases (FR-CASE)
 * ------------------------------------------------------------------------- */

export interface CaseItem {
  id: string;
  title: string;
  caseNumber: string | null;
  taxType: TaxType;
  taxYears: string[];
  authority: string | null;
  status: CaseStatus;
  deadline: string | null;
  closedAt: string | null;
  reopenedCount: number;
  assigneeIds: string[];
  documentCount?: number;
  createdBy: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CaseListItem extends CaseItem {
  documentCount: number;
}

export interface CaseListResponse {
  items: CaseListItem[];
  total: number;
  limit: number;
  offset: number;
}

export interface LinkedDocument {
  id: string;
  title: string;
  originalName: string;
  mimeType: string;
  sizeBytes: number;
  status: DocumentStatus;
  linkedAt: string;
}

export interface TimelineEvent {
  id: number;
  action: string;
  metadata: Record<string, unknown>;
  createdAt: string;
  actorId: string | null;
}

export interface CaseDetailResponse {
  case: CaseItem;
  documents: LinkedDocument[];
  timeline: TimelineEvent[];
}

export interface CaseFormInput {
  title: string;
  caseNumber?: string;
  taxType: TaxType;
  taxYears: number[];
  authority?: string;
  deadline?: string;
  assigneeIds?: string[];
}

/* ---------------------------------------------------------------------------
 * Documents (FR-DOC)
 * ------------------------------------------------------------------------- */

export interface DocumentItem {
  id: string;
  title: string;
  originalName: string;
  docType: DocumentType | null;
  taxType: TaxType | null;
  taxYear: number | null;
  counterparty: string | null;
  tags: string[];
  confidentiality: ConfidentialityLevel;
  mimeType: string;
  sizeBytes: number;
  sha256: string;
  status: DocumentStatus;
  statusReason: string | null;
  extractedAt: string | null;
  hasExtractedText: boolean;
  uploadedBy: string | null;
  uploaderName?: string | null;
  deletedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface DocumentListResponse {
  items: DocumentItem[];
  total: number;
  limit: number;
  offset: number;
}

export interface DocumentVersion {
  id: string;
  version: number;
  sha256: string;
  sizeBytes: number;
  mimeType: string;
  originalName: string;
  createdAt: string;
}

export interface LinkedCase {
  id: string;
  title: string;
  status: CaseStatus;
  caseNumber: string | null;
}

export interface DocumentDetailResponse {
  document: DocumentItem;
  versions: DocumentVersion[];
  cases: LinkedCase[];
}

export interface DuplicateWarning {
  fileName: string;
  existingDocumentId: string;
  existingTitle: string;
  message: string;
}

export interface UploadResponse {
  documents: DocumentItem[];
  duplicates: DuplicateWarning[];
  queued: number;
}

export interface SignedUrlResponse {
  path: string;
  expiresAt: string;
  maxAgeSeconds: number;
  disposition: 'inline' | 'attachment';
}

/* ---------------------------------------------------------------------------
 * Meta options (GET /meta/options)
 * ------------------------------------------------------------------------- */

export interface MetaOptions {
  taxTypes: TaxType[];
  documentTypes: DocumentType[];
  caseStatuses: { value: CaseStatus; label: string }[];
  documentStatuses: { value: DocumentStatus; label: string }[];
  confidentialityLevels: ConfidentialityLevel[];
  allowedMimeTypes: string[];
  limits: {
    maxFileSizeMb: number;
    maxFilesPerUpload: number;
  };
}

/* ---------------------------------------------------------------------------
 * Notices (FR-NOTICE)
 * ------------------------------------------------------------------------- */

export type NoticeStatus = 'pending' | 'extracted' | 'confirmed' | 'failed';
export type NoticeItemType = 'period' | 'topic' | 'document_request' | 'deadline';
export type ChecklistStatus = 'present' | 'missing' | 'needs_review' | 'not_applicable';

export interface NoticeItem {
  id: string;
  noticeId: string;
  type: NoticeItemType;
  text: string;
  confirmed: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface NoticeSummary {
  id: string;
  caseId: string;
  title: string;
  sourceType: string;
  documentId: string | null;
  status: NoticeStatus;
  statusReason: string | null;
  deadline: string | null;
  extractedAt: string | null;
  coverSummary: string | null;
  itemCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface NoticeChecklistRow {
  id: string;
  noticeId: string;
  itemId: string;
  type: NoticeItemType;
  text: string;
  documentId: string | null;
  documentTitle: string | null;
  chunkId: string | null;
  page: number | null;
  status: ChecklistStatus;
  assignedTo: string | null;
  assigneeName: string | null;
  dueDate: string | null;
  note: string | null;
}

export interface NoticeDetailResponse {
  notice: NoticeSummary & { rawText: string | null };
  items: NoticeItem[];
  checklist: NoticeChecklistRow[];
}

export interface NoticeListResponse {
  items: NoticeSummary[];
  total: number;
  limit: number;
  offset: number;
}

export interface ResponseIndexItem {
  itemId: string;
  documentId: string;
  documentTitle: string;
  page: number | null;
  reference: string;
  status: ChecklistStatus;
  request: string;
}

export interface ResponseIndexResponse {
  noticeId: string;
  caseId: string;
  title: string;
  generatedAt: string;
  items: ResponseIndexItem[];
  totalDocuments: number;
  presentCount: number;
  missingCount: number;
  needsReviewCount: number;
  disclaimer: string;
}

/* ---------------------------------------------------------------------------
 * Ask / Q&A (FR-QA)
 * ------------------------------------------------------------------------- */

export interface AskCitation {
  passageId: string;
  documentTitle: string;
  page: number;
  quote: string;
}

export interface AskResponse {
  question: string;
  answer: string;
  citations: AskCitation[];
  insufficient: boolean;
  disclaimer: string;
}

export interface AskRequestInput {
  q: string;
  caseId?: string;
  year?: number;
  taxType?: string;
  docType?: string;
}

/* ---------------------------------------------------------------------------
 * Gap analysis (FR-GAP)
 * ------------------------------------------------------------------------- */

export interface GapTemplateItemView {
  key: string;
  label: string;
  terms: string[];
  required: boolean;
}

export interface GapTemplateView {
  id: string | null;
  name: string;
  taxType: string;
  builtin: boolean;
  items: GapTemplateItemView[];
}

export interface GapItemResult {
  key: string;
  label: string;
  terms: string[];
  required: boolean;
  status: ChecklistStatus;
  overridden: boolean;
  matchedDocumentId: string | null;
  matchedDocumentTitle: string | null;
  matchedPage: number | null;
}

export interface GapApplyResponse {
  caseId: string;
  caseTitle: string;
  year: number | null;
  template: { id: string | null; name: string; taxType: string; builtin: boolean };
  items: GapItemResult[];
  completenessScore: number;
  presentCount: number;
  missingCount: number;
  needsReviewCount: number;
  notApplicableCount: number;
}
