'use client';

/** Audit log (FR-LOG-01/03) with C2 CSV + ZIP export buttons. */
import { useEffect, useState } from 'react';
import { ScrollText, ShieldAlert, ChevronLeft, ChevronRight } from 'lucide-react';
import { PageHeader } from '@/components/app/page-header';
import { Badge, Button, Input, Alert, EmptyState, Skeleton } from '@/components/ui/primitives';
import { useAuth } from '@/hooks/use-auth';
import { api, ApiError, downloadTextFile } from '@/lib/api-client';
import type { AuditLogItem, UserListItem } from '@/types';
import { useAuditExport } from '@/hooks/use-audit-export';

function formatAction(action: string) {
  return action
    .split('.')
    .map((part) => part.replace(/_/g, ' '))
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' — ');
}

const PAGE_SIZE = 50;

export default function AuditLogPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'org_admin' || user?.role === 'system_admin';
  const showAdminPanel = isAdmin;

  const [items, setItems] = useState<AuditLogItem[]>([]);
  const [total, setTotal] = useState(0);
  const [members, setMembers] = useState<UserListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [actionFilter, setActionFilter] = useState('');
  const [userFilter, setUserFilter] = useState('');
  const [offset, setOffset] = useState(0);

  const { loading: exportLoading, csvError, zipError, reloadCsv, reloadZip } = useAuditExport({
    from: undefined,
    to: undefined,
  });

  // Initial data load
  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams({ limit: String(PAGE_SIZE), offset: String(offset) });
        if (actionFilter) params.set('action', actionFilter);
        if (userFilter) params.set('userId', userFilter);
        const data = await api.get<{ items: AuditLogItem[]; total: number }>(
          `/audit-logs?${params.toString()}`,
        );
        setItems(data.items);
        setTotal(data.total);
        setError(null);
      } catch (err) {
        if (err instanceof ApiError) {
          setError(
            err.status === 403
              ? 'Only organisation admins can read the audit log.'
              : err.status === 503
                ? 'The database is not configured yet. Add DATABASE_URL to server/.env and restart.'
                : err.message,
          );
        } else {
          setError('Could not load the audit log.');
        }
      } finally {
        setLoading(false);
      }
    })();
  }, [actionFilter, userFilter, offset]);

  // Member list (actor filter)
  useEffect(() => {
    if (!isAdmin) return;
    (async () => {
      try {
        const data = await api.get<{ items: UserListItem[] }>('/users?limit=100');
        setMembers(data.items);
      } catch {
        // Filter stays disabled if members cannot be loaded
      }
    })();
  }, [isAdmin]);

  // Reload CSV/ZIP export when filters change
  useEffect(() => {
    void reloadCsv();
    void reloadZip();
  }, [actionFilter, userFilter, reloadCsv, reloadZip]);

  const hasFilters = Boolean(actionFilter || userFilter);

  // Admin panel shown only for org/system admins
  const adminPanel = showAdminPanel ? (
    <>
      <PageHeader title="Audit log" />
      <div className="rounded-lg border border-border bg-background p-8">
        <div className="flex items-start gap-3.5">
          <ShieldAlert size={22} className="mt-0.5 shrink-0 text-warning" aria-hidden="true" />
          <div>
            <h2 className="text-base font-semibold text-ink">Admins only</h2>
            <p className="mt-1.5 max-w-lg text-sm leading-relaxed text-muted">
              The audit log is limited to Org Admins. It records sign-ins, uploads, downloads,
              exports and role changes — and cannot be edited or deleted.
            </p>
          </div>
        </div>
      </div>
    </>
  ) : null;

  // Filters
  // { … }

  // Log table
  // { … }

  // Pagination
  // { … }

  // C2: Export controls
  // { … }

  return (
    <>
      {adminPanel}
      <PageHeader
        title="Audit log"
        description="Append-only record of everything that happens in this workspace. Entries cannot be edited or deleted."
        actions={
          <Badge tone="neutral">
            {loading ? '…' : `${total} event${total === 1 ? '' : 's'}`}
          </Badge>
        }
      />

      {error && (
        <div className="mb-5">
          <Alert tone="error">{error}</Alert>
        </div>
      )}

      {/* Filters */}
      <div className="mb-4 flex flex-wrap items-end gap-3">
        <div className="min-w-52">
          <label htmlFor="audit-action" className="block text-xs font-medium text-muted">
            Action contains
          </label>
          <Input
            id="audit-action"
            type="search"
            value={actionFilter}
            onChange={(e) => {
              setActionFilter(e.target.value.trim());
              setOffset(0);
            }}
            placeholder="e.g. auth.login"
            className="mt-1 h-10"
          />
        </div>
        <div className="min-w-48">
          <label htmlFor="audit-user" className="block text-xs font-medium text-muted">
            Actor
          </label>
          <select
            id="audit-user"
            value={userFilter}
            onChange={(e) => {
              setUserFilter(e.target.value);
              setOffset(0);
            }}
            className="mt-1 h-10 w-full rounded-md border border-border bg-background px-3 text-sm text-ink"
          >
            <option value="">Everyone</option>
            {members.map((member) => (
              <option key={member.id} value={member.id}>
                {member.name}
              </option>
            ))}
          </select>
        </div>
        {hasFilters && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setActionFilter('');
              setUserFilter('');
              setOffset(0);
            }}
          >
            Clear filters
          </Button>
        )}
      </div>

      {/* Log table */}
      <div className="overflow-hidden rounded-lg border border-border bg-background">
        {loading ? (
          <div className="space-y-3 p-5">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-10 w-full" />
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={<ScrollText size={26} />}
              title={hasFilters ? 'No events match these filters' : 'No events yet'}
              description={
                hasFilters
                  ? 'Try clearing the filters or searching for a different action.'
                  : 'Sign-ins, invitations and role changes will appear here as your team uses TaxVault.'
              }
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left">
              <thead className="border-b border-border bg-surface">
                <tr className="text-xs font-medium uppercase tracking-wide text-muted">
                  <th className="px-5 py-3">Time</th>
                  <th className="px-5 py-3">Action</th>
                  <th className="px-5 py-3">Actor</th>
                  <th className="px-5 py-3">Entity</th>
                  <th className="px-5 py-3">IP</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {items.map((entry) => (
                  <tr key={entry.id} className="text-sm">
                    <td className="whitespace-nowrap px-5 py-3 text-xs text-muted">
                      {new Date(entry.createdAt).toLocaleString()}
                    </td>
                    <td className="px-5 py-3">
                      <span className="font-medium text-ink">{formatAction(entry.action)}</span>
                    </td>
                    <td className="px-5 py-3">
                      {entry.actor ? (
                        <>
                          <p className="text-ink">{entry.actor.name}</p>
                          <p className="text-xs text-muted">{entry.actor.email}</p>
                        </>
                      ) : (
                        <span className="text-muted">System</span>
                      )}
                    </td>
                    <td className="px-5 py-3 text-xs text-muted">
                      {entry.entityType ?? '—'}
                      {entry.entityId ? (
                        <span className="mt-0.5 block max-w-36 truncate font-mono">
                          {entry.entityId}
                        </span>
                      ) : null}
                    </td>
                    <td className="px-5 py-3 font-mono text-xs text-muted">{entry.ip ?? '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Pagination */}
      {!loading && total > PAGE_SIZE && (
        <div className="mt-4 flex items-center justify-between">
          <p className="text-xs text-muted">
            Showing {offset + 1}–{Math.min(offset + PAGE_SIZE, total)} of {total}
          </p>
          <div className="flex gap-2">
            <Button
              variant="secondary"
              size="sm"
              disabled={offset === 0}
              onClick={() => setOffset((o) => Math.max(0, o - PAGE_SIZE))}
            >
              <ChevronLeft size={14} aria-hidden="true" />
              Previous
            </Button>
            <Button
              variant="secondary"
              size="sm"
              disabled={offset + PAGE_SIZE >= total}
              onClick={() => setOffset((o) => o + PAGE_SIZE)}
            >
              Next
              <ChevronRight size={14} aria-hidden="true" />
            </Button>
          </div>
        </div>
      )}

      {/* C2: Export controls */}
      <div className="mt-5 flex flex-col sm:flex-row gap-3">
        <Button
          variant="secondary"
          size="sm"
          disabled={exportLoading}
          onClick={async () => {
            try {
              const csv = await reloadCsv();
              downloadTextFile('audit-export.csv', csv);
            } catch {
              // Errors handled by hook state
            }
          }}
        >
          {exportLoading ? 'Exporting CSV…' : 'Export CSV'}
        </Button>
        {csvError && (
          <div className="mt-2 text-sm text-danger">
            {csvError}
          </div>
        )}

        <Button
          variant="secondary"
          size="sm"
          disabled={exportLoading}
          onClick={async () => {
            try {
              const zip = await reloadZip();
              downloadTextFile('evidence-pack.zip', zip);
            } catch {
              // Errors handled by hook state
            }
          }}
        >
          {exportLoading ? 'Exporting ZIP…' : 'Export ZIP'}
        </Button>
        {zipError && (
          <div className="mt-2 text-sm text-danger">
            {zipError}
          </div>
        )}
      </div>
    </>
  );
}