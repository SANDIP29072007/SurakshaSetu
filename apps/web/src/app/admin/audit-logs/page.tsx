'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ClipboardList, Search, Download } from 'lucide-react';
import { PortalShell } from '@/components/layout/PortalShell';
import { ADMIN_NAV } from '@/components/layout/admin-nav';
import { Badge, Button, Card, Input } from '@/components/ui/primitives';
import { apiFetch } from '@/lib/api';
import { useLanguage } from '@/lib/language';

interface AuditLog {
  id: string;
  action: string;
  actorRole?: string;
  entityType: string;
  entityId?: string;
  createdAt: string;
}

export default function AdminAuditLogsPage() {
  const { tr } = useLanguage();
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [query, setQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [error, setError] = useState('');

  useEffect(() => {
    apiFetch<{ auditLogs: AuditLog[] }>('/portals/admin/overview')
      .then((res) => setLogs(res.auditLogs))
      .catch((err: Error) => setError(err.message));
  }, []);

  const filtered = logs.filter((l) => {
    const r = l.actorRole || 'PUBLIC';
    const okRole = roleFilter === 'all' || r === roleFilter;
    const q = query.trim().toLowerCase();
    const okQ =
      !q ||
      l.action.toLowerCase().includes(q) ||
      l.entityType.toLowerCase().includes(q) ||
      r.toLowerCase().includes(q);
    return okRole && okQ;
  });

  function exportCsv() {
    const rows = [
      'Action,Role,EntityType,EntityId,Timestamp',
      ...filtered.map(
        (l) =>
          `${l.action},${l.actorRole || 'PUBLIC'},${l.entityType},${l.entityId || ''},${l.createdAt}`,
      ),
    ].join('\n');
    const blob = new Blob([rows], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'surakshasetu-audit-logs.csv';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  return (
    <PortalShell portalName="Admin Portal" navItems={ADMIN_NAV}>
      <div className="space-y-5">
        {error && (
          <Card className="border-status-warning bg-status-warningBg py-3 text-[13.5px] text-status-warning">
            Please <Link href="/login" className="font-semibold underline">sign in as Super Admin</Link> ({error}).
          </Card>
        )}

        <div
          className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-hairline px-6 py-5 shadow-card"
          style={{ background: 'linear-gradient(90deg, #FFFFFF 0%, #FDF8F4 55%, #FCEBD8 100%)' }}
        >
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FDF0E6] text-[#F27024]">
              <ClipboardList className="h-6 w-6" strokeWidth={2} />
            </div>
            <div>
              <h1 className="text-[28px] font-bold leading-tight text-ink-primary">
                {tr('Audit Logs')}
              </h1>
              <p className="text-[14px] text-ink-secondary">
                Complete trail of logins, agent verifications, claim reviews, and status changes.
              </p>
            </div>
          </div>
          <Button variant="secondary" onClick={exportCsv}>
            <Download className="h-4 w-4" /> {tr('Export CSV')}
          </Button>
        </div>

        <Card className="p-5">
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative flex-1 min-w-[220px]">
              <Search className="absolute left-3.5 top-3.5 h-4 w-4 text-ink-muted" />
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Filter by action, role, or entity"
                className="pl-10"
              />
            </div>
            <div className="flex flex-wrap gap-2">
              {['all', 'ADMIN', 'OPS', 'AGENT', 'CUSTOMER', 'PUBLIC'].map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRoleFilter(r)}
                  className={
                    roleFilter === r
                      ? 'h-9 rounded-full bg-[#F27024] px-3.5 text-[12px] font-semibold text-white'
                      : 'h-9 rounded-full border border-hairline bg-white px-3.5 text-[12px] font-medium text-ink-primary hover:bg-[#FDF5ED]'
                  }
                >
                  {r}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-[13px]">
              <thead className="border-b border-hairline text-ink-muted">
                <tr>
                  <th className="pb-2.5 font-semibold">Action</th>
                  <th className="pb-2.5 font-semibold">Role</th>
                  <th className="pb-2.5 font-semibold">Entity</th>
                  <th className="pb-2.5 text-right font-semibold">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-hairline">
                {filtered.map((log) => (
                  <tr key={log.id}>
                    <td className="py-3 font-semibold text-ink-primary">
                      {log.action.replace(/_/g, ' ')}
                    </td>
                    <td className="py-3">
                      <Badge variant="neutral">{log.actorRole || 'PUBLIC'}</Badge>
                    </td>
                    <td className="py-3 text-ink-secondary">{log.entityType}</td>
                    <td className="py-3 text-right tabular-nums text-ink-muted">
                      {new Date(log.createdAt).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </PortalShell>
  );
}

