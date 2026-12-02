'use client';

/**
 * People (org admin): list workspace members, change role/status and invite
 * new users (SRS FR-ORG-02, FR-WEB-11). Admin only — non-admins get a
 * clear "not permitted" state instead of raw errors.
 */
import { useCallback, useEffect, useState } from 'react';
import { Users, UserPlus, Copy, Check, ShieldAlert } from 'lucide-react';
import { PageHeader } from '@/components/app/page-header';
import {
  Badge,
  Button,
  Field,
  Input,
  Alert,
  EmptyState,
  Skeleton,
} from '@/components/ui/primitives';
import { useAuth } from '@/hooks/use-auth';
import { api, ApiError } from '@/lib/api-client';
import type { UserListItem, UserRole, UserStatus } from '@/types';

const roleLabels: Record<UserRole, string> = {
  system_admin: 'System admin',
  org_admin: 'Org admin',
  tax_manager: 'Tax manager',
  tax_analyst: 'Tax analyst',
  external_auditor: 'External auditor',
};

const editableRoles: UserRole[] = ['org_admin', 'tax_manager', 'tax_analyst', 'external_auditor'];

const statusTone: Record<UserStatus, 'success' | 'warning' | 'danger'> = {
  active: 'success',
  invited: 'warning',
  suspended: 'danger',
};

interface InviteResult {
  inviteUrl: string;
}

export default function PeoplePage() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'org_admin' || user?.role === 'system_admin';

  const [items, setItems] = useState<UserListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');

  // Invite dialog state
  const [inviteOpen, setInviteOpen] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState<UserRole>('tax_analyst');
  const [inviteError, setInviteError] = useState<string | null>(null);
  const [inviteSubmitting, setInviteSubmitting] = useState(false);
  const [inviteResult, setInviteResult] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const load = useCallback(async () => {
    try {
      const data = await api.get<{ items: UserListItem[]; total: number }>(
        `/users?limit=100${search ? `&search=${encodeURIComponent(search)}` : ''}`,
      );
      setItems(data.items);
      setError(null);
    } catch (err) {
      if (err instanceof ApiError) {
        setError(
          err.status === 403
            ? 'Only organisation admins can manage people.'
            : err.status === 503
              ? 'The database is not configured yet. Add DATABASE_URL to server/.env and restart.'
              : err.message,
        );
      } else {
        setError('Could not load members.');
      }
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    // Data fetch on mount/filter change; all setState happens after the
    // network await. Non-admins never read `loading` — their branch returns first.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (isAdmin) void load();
  }, [isAdmin, load]);

  async function changeRoleOrStatus(id: string, patch: Partial<Pick<UserListItem, 'role' | 'status'>>) {
    try {
      await api.patch(`/users/${id}`, patch);
      setItems((prev) => prev.map((item) => (item.id === id ? { ...item, ...patch } : item)));
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Update failed.');
    }
  }

  async function sendInvite(e: React.FormEvent) {
    e.preventDefault();
    setInviteError(null);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(inviteEmail.trim())) {
      setInviteError('Enter a valid email address.');
      return;
    }
    setInviteSubmitting(true);
    try {
      const result = await api.post<InviteResult>('/auth/invites', {
        email: inviteEmail.trim(),
        role: inviteRole,
      });
      setInviteResult(result.inviteUrl);
      setInviteEmail('');
    } catch (err) {
      if (err instanceof ApiError) {
        setInviteError(
          err.status === 409
            ? 'That email already belongs to a user in this workspace.'
            : err.message,
        );
      } else {
        setInviteError('Could not create the invitation.');
      }
    } finally {
      setInviteSubmitting(false);
    }
  }

  async function copyInvite() {
    if (!inviteResult) return;
    try {
      await navigator.clipboard.writeText(inviteResult);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard unavailable — the URL is visible for manual copy
    }
  }

  if (!isAdmin) {
    return (
      <>
        <PageHeader title="People" />
        <div className="rounded-lg border border-border bg-background p-8">
          <div className="flex items-start gap-3.5">
            <ShieldAlert size={22} className="mt-0.5 shrink-0 text-warning" aria-hidden="true" />
            <div>
              <h2 className="text-base font-semibold text-ink">Admins only</h2>
              <p className="mt-1.5 max-w-lg text-sm leading-relaxed text-muted">
                Managing workspace members is limited to Org Admins. If you need a role change,
                ask an admin of your organisation — every change is recorded in the audit log.
              </p>
            </div>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <PageHeader
        title="People"
        description="Manage who belongs to this workspace, their roles and access."
        actions={
          <Button size="sm" onClick={() => setInviteOpen((v) => !v)}>
            <UserPlus size={15} aria-hidden="true" />
            Invite member
          </Button>
        }
      />

      {error && (
        <div className="mb-5">
          <Alert tone="error">{error}</Alert>
        </div>
      )}

      {/* Invite panel */}
      {inviteOpen && (
        <div className="mb-6 rounded-lg border border-border bg-surface p-5">
          {inviteResult ? (
            <div>
              <div className="flex items-center gap-2 text-sm font-semibold text-ink">
                <Check size={16} className="text-success" aria-hidden="true" />
                Invitation created
              </div>
              <p className="mt-1.5 text-sm text-muted">
                Share this single-use link with your teammate — it expires in 7 days.
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <input
                  readOnly
                  value={inviteResult}
                  aria-label="Invitation link"
                  className="h-10 min-w-0 flex-1 rounded-md border border-border bg-background px-3 font-mono text-xs text-muted"
                  onFocus={(e) => e.currentTarget.select()}
                />
                <Button variant="secondary" size="sm" onClick={copyInvite}>
                  {copied ? <Check size={14} /> : <Copy size={14} />}
                  {copied ? 'Copied' : 'Copy'}
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setInviteResult(null);
                    setInviteOpen(false);
                  }}
                >
                  Done
                </Button>
              </div>
              <p className="mt-3 text-xs text-muted">
                In development, the invitation email is printed to the API server console.
              </p>
            </div>
          ) : (
            <form onSubmit={sendInvite} noValidate>
              <div className="flex flex-wrap items-end gap-4">
                <div className="min-w-52 flex-1">
                  <Field id="invite-email" label="Email address" error={inviteError ?? undefined}>
                    <Input
                      id="invite-email"
                      type="email"
                      value={inviteEmail}
                      onChange={(e) => setInviteEmail(e.target.value)}
                      placeholder="teammate@company.com"
                    />
                  </Field>
                </div>
                <div className="min-w-44">
                  <label
                    htmlFor="invite-role"
                    className="block text-sm font-medium text-ink"
                  >
                    Role
                  </label>
                  <select
                    id="invite-role"
                    value={inviteRole}
                    onChange={(e) => setInviteRole(e.target.value as UserRole)}
                    className="mt-1.5 h-11 w-full rounded-md border border-border bg-background px-3 text-sm text-ink"
                  >
                    {editableRoles.map((role) => (
                      <option key={role} value={role}>
                        {roleLabels[role]}
                      </option>
                    ))}
                  </select>
                </div>
                <Button type="submit" loading={inviteSubmitting}>
                  Send invite
                </Button>
                <Button type="button" variant="ghost" onClick={() => setInviteOpen(false)}>
                  Cancel
                </Button>
              </div>
            </form>
          )}
        </div>
      )}

      {/* Search */}
      <div className="mb-4 max-w-sm">
        <Input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by name or email…"
          aria-label="Search members"
        />
      </div>

      {/* Member list */}
      <div className="overflow-hidden rounded-lg border border-border bg-background">
        {loading ? (
          <div className="space-y-3 p-5">
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
          </div>
        ) : items.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={<Users size={26} />}
              title={search ? 'No members match your search' : 'No members yet'}
              description={
                search
                  ? 'Try a different name or email address.'
                  : 'Invite your teammates to collaborate in this workspace.'
              }
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left">
              <thead className="border-b border-border bg-surface">
                <tr className="text-xs font-medium uppercase tracking-wide text-muted">
                  <th className="px-5 py-3">Member</th>
                  <th className="px-5 py-3">Role</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Last sign-in</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {items.map((member) => {
                  const isSelf = member.id === user?.id;
                  return (
                    <tr key={member.id} className="text-sm">
                      <td className="px-5 py-3.5">
                        <p className="font-medium text-ink">
                          {member.name}
                          {isSelf && <span className="ml-1.5 text-xs text-muted">(you)</span>}
                        </p>
                        <p className="text-xs text-muted">{member.email}</p>
                      </td>
                      <td className="px-5 py-3.5">
                        {isSelf ? (
                          <Badge tone="accent">{roleLabels[member.role]}</Badge>
                        ) : (
                          <select
                            value={member.role}
                            aria-label={`Role for ${member.name}`}
                            onChange={(e) =>
                              changeRoleOrStatus(member.id, {
                                role: e.target.value as UserRole,
                              })
                            }
                            className="h-9 rounded-md border border-border bg-background px-2 text-xs text-ink"
                          >
                            {editableRoles.map((role) => (
                              <option key={role} value={role}>
                                {roleLabels[role]}
                              </option>
                            ))}
                          </select>
                        )}
                      </td>
                      <td className="px-5 py-3.5">
                        {isSelf ? (
                          <Badge tone={statusTone[member.status]}>{member.status}</Badge>
                        ) : (
                          <select
                            value={member.status}
                            aria-label={`Status for ${member.name}`}
                            onChange={(e) =>
                              changeRoleOrStatus(member.id, {
                                status: e.target.value as UserStatus,
                              })
                            }
                            className="h-9 rounded-md border border-border bg-background px-2 text-xs text-ink"
                          >
                            <option value="active">active</option>
                            <option value="suspended">suspended</option>
                          </select>
                        )}
                      </td>
                      <td className="px-5 py-3.5 text-xs text-muted">
                        {member.lastLoginAt
                          ? new Date(member.lastLoginAt).toLocaleDateString()
                          : 'Never'}
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <Badge tone={member.emailVerified ? 'success' : 'warning'}>
                          {member.emailVerified ? 'Verified' : 'Unverified'}
                        </Badge>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <p className="mt-4 text-xs text-muted">
        Every role and status change is recorded in the audit log with your name, time and IP.
      </p>
    </>
  );
}
