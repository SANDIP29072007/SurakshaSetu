'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ClipboardCheck, AlertTriangle } from 'lucide-react';
import { PortalShell } from '@/components/layout/PortalShell';
import { Badge, Button, Card } from '@/components/ui/primitives';
import { apiFetch } from '@/lib/api';

const OPS_NAV = [
  { href: '/ops', label: 'Operations Queue', icon: ClipboardCheck },
];

interface OpsData {
  claims: {
    id: string;
    claimRef: string;
    policyNumber: string;
    deceasedName: string;
    status: string;
    fraudFlags: { code: string; label: string }[];
  }[];
  agents: {
    id: string;
    agentCode: string;
    fullName: string;
    authorizedRegion: string;
    status: string;
  }[];
  fraudReports: { id: string; agentCode?: string; reason: string; createdAt: string }[];
}

export default function OpsPortalPage() {
  const [data, setData] = useState<OpsData | null>(null);
  const [error, setError] = useState('');

  async function loadOps() {
    const res = await apiFetch<OpsData>('/portals/ops/overview');
    setData(res);
  }

  useEffect(() => {
    loadOps().catch((err: Error) => setError(err.message));
  }, []);

  async function reviewClaim(id: string, status: 'approved' | 'additional_info_required' | 'rejected') {
    setError('');
    try {
      await apiFetch(`/claims/${id}/review`, {
        method: 'PATCH',
        body: JSON.stringify({ status, note: `Reviewed by Operations Officer (${status})` }),
      });
      await loadOps();
    } catch (err) {
      setError((err as Error).message);
    }
  }

  return (
    <PortalShell portalName="Operations Portal" navItems={OPS_NAV}>
      <div className="max-w-6xl space-y-6">
        <div>
          <h1 className="text-[24px] font-semibold text-ink-primary">
            Operations & Claims Review Queue
          </h1>
          <p className="mt-1 text-[14px] text-ink-secondary">
            Human-in-the-loop verification for claims, fraud flags, and agent statuses.
          </p>
        </div>

        {error && (
          <Card className="border-status-warning bg-status-warningBg text-[14px] text-status-warning">
            Sign in as <Link href="/login" className="underline">Operations Officer</Link> ({error}).
          </Card>
        )}

        {data && (
          <div className="space-y-6">
            <Card>
              <h2 className="text-[16px] font-semibold text-ink-primary">
                Claims Document Review Queue ({data.claims.length})
              </h2>
              <div className="mt-4 space-y-3">
                {data.claims.map((c) => (
                  <div
                    key={c.id}
                    className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-hairline p-4"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[14px] font-semibold">{c.claimRef}</span>
                        <Badge variant="saffron">{c.status.replace('_', ' ')}</Badge>
                      </div>
                      <p className="mt-1 text-[13px] text-ink-secondary">
                        Policy {c.policyNumber} · Deceased: {c.deceasedName}
                      </p>
                      {c.fraudFlags.map((f) => (
                        <p key={f.code} className="mt-1 flex items-center gap-1 text-[12px] text-status-warning">
                          <AlertTriangle className="h-3.5 w-3.5" strokeWidth={1.5} />
                          {f.label}
                        </p>
                      ))}
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <Button size="sm" onClick={() => reviewClaim(c.id, 'approved')}>
                        Approve (Human)
                      </Button>
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => reviewClaim(c.id, 'additional_info_required')}
                      >
                        Request info
                      </Button>
                      <Button
                        size="sm"
                        variant="danger"
                        onClick={() => reviewClaim(c.id, 'rejected')}
                      >
                        Reject
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </Card>

            <Card>
              <h2 className="text-[16px] font-semibold text-ink-primary">
                Fraud Reports ({data.fraudReports.length})
              </h2>
              {data.fraudReports.length === 0 ? (
                <p className="mt-2 text-[13px] text-ink-secondary">No open fraud reports.</p>
              ) : (
                <ul className="mt-3 space-y-2 text-[13px]">
                  {data.fraudReports.map((r) => (
                    <li key={r.id} className="rounded-lg bg-surface-secondary p-3">
                      <span className="font-mono font-medium">{r.agentCode || 'Unknown'}</span>: {r.reason}
                    </li>
                  ))}
                </ul>
              )}
            </Card>
          </div>
        )}
      </div>
    </PortalShell>
  );
}

