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
