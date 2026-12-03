/**
 * Display vocabulary for the vault screens (FR-DOC-05, FR-CASE-01).
 *
 * The API is the source of truth — `GET /api/v1/meta/options` returns the
 * same lists — but the UI needs labels before that request resolves (and the
 * two must never disagree, so both read from the shared types). Labels live
 * here exactly once and are reused by filters, selects, badges and detail
 * pages.
 */
import type {
  CaseStatus,
  ConfidentialityLevel,
  DocumentStatus,
  DocumentType,
  TaxType,
} from '@/types';

export const TAX_TYPE_LABELS: Record<TaxType, string> = {
  corporate_income_tax: 'Corporate income tax',
  vat: 'VAT',
  withholding_tax: 'Withholding tax',
  advance_income_tax: 'Advance income tax',
  turnover_tax: 'Turnover tax',
  customs_duty: 'Customs duty',
  other: 'Other',
};

export const DOCUMENT_TYPE_LABELS: Record<DocumentType, string> = {
  invoice: 'Invoice',
  contract: 'Contract',
  filed_return: 'Filed return',
  acknowledgement: 'Acknowledgement',
  challan: 'Challan',
  receipt: 'Receipt',
  withholding_certificate: 'Withholding certificate',
  intercompany_agreement: 'Intercompany agreement',
  transfer_pricing_document: 'Transfer pricing document',
  financial_statement: 'Financial statement',
  bank_statement: 'Bank statement',
  correspondence: 'Correspondence',
  board_resolution: 'Board resolution',
  working_paper: 'Working paper',
  other: 'Other',
};

export const CASE_STATUS_LABELS: Record<CaseStatus, string> = {
  open: 'Open',
  in_review: 'In review',
  response_submitted: 'Response submitted',
  closed: 'Closed',
  reopened: 'Reopened',
};

export const DOCUMENT_STATUS_LABELS: Record<DocumentStatus, string> = {
  pending: 'Pending',
  processing: 'Processing',
  ready: 'Ready',
  failed: 'Failed',
};

export const CONFIDENTIALITY_LABELS: Record<ConfidentialityLevel, string> = {
  public: 'Public',
  internal: 'Internal',
  confidential: 'Confidential',
};

/**
 * Case state machine (FR-CASE-02/06) — mirrors `CASE_STATUS_TRANSITIONS` on
 * the server. The client uses it to offer only legal next states; the server
 * remains the authority and rejects anything else.
 */
export const CASE_STATUS_TRANSITIONS: Record<CaseStatus, readonly CaseStatus[]> = {
  open: ['in_review', 'closed'],
  in_review: ['response_submitted', 'open', 'closed'],
  response_submitted: ['closed', 'in_review'],
  closed: ['reopened'],
  reopened: ['open', 'in_review', 'closed'],
};

/** Badge tone for a case status. */
export function caseStatusTone(status: CaseStatus): 'neutral' | 'accent' | 'success' | 'warning' {
  switch (status) {
    case 'open':
      return 'accent';
    case 'in_review':
      return 'warning';
    case 'response_submitted':
      return 'success';
    case 'reopened':
      return 'warning';
    case 'closed':
      return 'neutral';
  }
}

/** Badge tone for a document ingestion status. */
export function documentStatusTone(
  status: DocumentStatus,
): 'neutral' | 'accent' | 'success' | 'danger' | 'warning' {
  switch (status) {
    case 'pending':
      return 'neutral';
    case 'processing':
      return 'accent';
    case 'ready':
      return 'success';
    case 'failed':
      return 'danger';
  }
}

/** Ordered status lists for filter selects. */
export const ALL_CASE_STATUSES: CaseStatus[] = [
  'open',
  'in_review',
  'response_submitted',
  'closed',
  'reopened',
];

export const ALL_DOCUMENT_STATUSES: DocumentStatus[] = [
  'pending',
  'processing',
  'ready',
  'failed',
];

export const ALL_TAX_TYPES: TaxType[] = [
  'corporate_income_tax',
  'vat',
  'withholding_tax',
  'advance_income_tax',
  'turnover_tax',
  'customs_duty',
  'other',
];

export const ALL_DOCUMENT_TYPES: DocumentType[] = [
  'invoice',
  'contract',
  'filed_return',
  'acknowledgement',
  'challan',
  'receipt',
  'withholding_certificate',
  'intercompany_agreement',
  'transfer_pricing_document',
  'financial_statement',
  'bank_statement',
  'correspondence',
  'board_resolution',
  'working_paper',
  'other',
];

export const ALL_CONFIDENTIALITY_LEVELS: ConfidentialityLevel[] = [
  'public',
  'internal',
  'confidential',
];

/** Roles allowed to create/edit cases (FR-CASE-01) — mirrors server RBAC. */
export const CASE_LEAD_ROLES = ['system_admin', 'org_admin', 'tax_manager'] as const;

/** Roles allowed to upload documents (FR-DOC-01). */
export const UPLOADER_ROLES = [
  'system_admin',
  'org_admin',
  'tax_manager',
  'tax_analyst',
] as const;

/** Roles allowed to permanently purge (FR-DOC-10). */
export const ADMIN_ROLES = ['system_admin', 'org_admin'] as const;

export function canManageCases(role: string | undefined): boolean {
  return role !== undefined && (CASE_LEAD_ROLES as readonly string[]).includes(role);
}

export function canUpload(role: string | undefined): boolean {
  return role !== undefined && (UPLOADER_ROLES as readonly string[]).includes(role);
}

export function canPurge(role: string | undefined): boolean {
  return role !== undefined && (ADMIN_ROLES as readonly string[]).includes(role);
}

export function isReadOnly(role: string | undefined): boolean {
  return role === 'external_auditor';
}
