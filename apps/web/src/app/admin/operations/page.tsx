'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ShieldCheck,
  AlertTriangle,
  FileText,
  Flag,
  Clock,
} from 'lucide-react';
import { PortalShell } from '@/components/layout/PortalShell';
import { ADMIN_NAV } from '@/components/layout/admin-nav';
import { Badge, Button, Card } from '@/components/ui/primitives';
import { apiFetch } from '@/lib/api';
import { useLanguage } from '@/lib/language';
import { formatINR } from '@/lib/utils';

interface OpsData {
  applications: {
    id: string;
    applicationRef: string;
    productName: string;
    sumAssuredInr: number;
    premiumInr: number;
    status: string;
  }[];
  claims: {
    id: string;
    claimRef: string;
    policyNumber: string;
    deceasedName: string;
    status: string;
    fraudFlags: { code: string; label: string }[];
  }[];
  fraudReports: { id: string; agentCode?: string; reason: string; createdAt: string }[];
  atRiskPolicies: {
    id: string;
    policyNumber: string;
    productName: string;
    status: string;
    nextDueDate: string;
  }[];
}

export default function AdminOperationsPage() {
  const { tr } = useLanguage();
  const [data, setData] = useState<OpsData | null>(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  async function loadOps() {
    const res = await apiFetch<OpsData>('/portals/ops/overview');
    setData(res);
  }

  useEffect(() => {
    loadOps().catch((err: Error) => setError(err.message));
  }, []);

  async function reviewClaim(
    id: string,
    status: 'approved' | 'additional_info_required' | 'rejected',
  ) {
    setError('');
    setMessage('');
    try {
      await apiFetch(`/claims/${id}/review`, {
        method: 'PATCH',
        body: JSON.stringify({
          status,
          note: `Reviewed from Admin Operations Queue (${status})`,
        }),
      });
      setMessage(`Claim status updated to ${status.replace(/_/g, ' ')}.`);
      await loadOps();
    } catch (err) {
      setError((err as Error).message);
    }
  }

  return (
    <PortalShell portalName="Admin Portal" navItems={ADMIN_NAV}>
      <div className="space-y-5">
        {error && (
          <Card className="border-status-warning bg-status-warningBg py-3 text-[13.5px] text-status-warning">
            Please <Link href="/login" className="font-semibold underline">sign in as Super Admin</Link> ({error}).
          </Card>
        )}
        {message && (
          <Card className="border-status-success bg-status-successBg py-3 text-[13.5px] font-medium text-status-success">
            {message}
          </Card>
        )}

        <div
          className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-hairline px-6 py-5 shadow-card"
          style={{ background: 'linear-gradient(90deg, #FFFFFF 0%, #FDF8F4 55%, #FCEBD8 100%)' }}
        >
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FDF0E6] text-[#F27024]">
              <ShieldCheck className="h-6 w-6" strokeWidth={2} />
            </div>
            <div>
              <h1 className="text-[28px] font-bold leading-tight text-ink-primary">
                {tr('Operations Queue')}
              </h1>
              <p className="text-[14px] text-ink-secondary">
                Human review for claims, applications, at-risk policies, and fraud reports.
              </p>
            </div>
          </div>
        </div>

        {data && (
          <>
            <div className="grid gap-4 sm:grid-cols-4">
              {[
                { label: 'Claims in Queue', val: data.claims.length, icon: FileText, cls: 'bg-[#FDF0E6] text-[#F27024]' },
                { label: 'Applications', val: data.applications.length, icon: Clock, cls: 'bg-[#EBF3FE] text-[#2563EB]' },
                { label: 'At-Risk Policies', val: data.atRiskPolicies.length, icon: AlertTriangle, cls: 'bg-[#FEF4E6] text-[#B45309]' },
                { label: 'Fraud Reports', val: data.fraudReports.length, icon: Flag, cls: 'bg-status-dangerBg text-status-danger' },
              ].map((k) => (
                <Card key={k.label} className="flex items-center gap-3 p-4">
                  <span className={`flex h-10 w-10 items-center justify-center rounded-full ${k.cls}`}>
                    <k.icon className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="text-[12px] text-ink-secondary">{k.label}</p>
                    <p className="text-[22px] font-bold tabular-nums">{k.val}</p>
                  </div>
                </Card>
              ))}
            </div>

            <Card className="p-6">
              <h2 className="text-[17px] font-bold text-ink-primary">
                {tr('Claims Document Review Queue')}
              </h2>
              <div className="mt-4 space-y-3">
                {data.claims.map((c) => (
                  <div
                    key={c.id}
                    className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-hairline bg-[#FCFBF9] p-4"
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[15px] font-bold">{c.claimRef}</span>
                        <Badge variant="saffron">{c.status.replace(/_/g, ' ')}</Badge>
                      </div>
                      <p className="mt-1 text-[13px] text-ink-secondary">
                        Policy {c.policyNumber} · Deceased: {c.deceasedName}
                      </p>
                      {c.fraudFlags.map((f) => (
                        <p key={f.code} className="mt-1 flex items-center gap-1.5 text-[12px] text-[#B45309]">
                          <AlertTriangle className="h-3.5 w-3.5" /> {f.label}
                        </p>
                      ))}
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <Button size="sm" onClick={() => reviewClaim(c.id, 'approved')}>
                        {tr('Approve (Human)')}
                      </Button>
                      <Button size="sm" variant="secondary" onClick={() => reviewClaim(c.id, 'additional_info_required')}>
                        {tr('Request info')}
                      </Button>
                      <Button size="sm" variant="danger" onClick={() => reviewClaim(c.id, 'rejected')}>
                        {tr('Reject')}
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </Card>

            <div className="grid gap-5 lg:grid-cols-2">
              <Card className="p-5">
                <h2 className="text-[16px] font-bold text-ink-primary">
                  Pending Applications ({data.applications.length})
                </h2>
                <div className="mt-3 divide-y divide-hairline text-[13px]">
                  {data.applications.map((app) => (
                    <div key={app.id} className="flex items-center justify-between py-3">
                      <div>
                        <p className="font-semibold text-ink-primary">{app.productName}</p>
                        <p className="text-[12px] text-ink-muted">{app.applicationRef}</p>
                      </div>
                      <div className="text-right">
                        <Badge variant="saffron">{app.status.replace(/_/g, ' ')}</Badge>
                        <p className="mt-1 text-[12px] tabular-nums text-ink-secondary">
                          {formatINR(app.premiumInr)}/mo · {formatINR(app.sumAssuredInr)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>

              <Card className="p-5">
                <h2 className="text-[16px] font-bold text-ink-primary">
                  At-Risk Policies & Fraud Reports
                </h2>
                <div className="mt-3 space-y-2.5 text-[13px]">
                  {data.atRiskPolicies.map((p) => (
                    <div key={p.id} className="flex items-center justify-between rounded-xl bg-[#FEF4E6] p-3">
                      <div>
                        <p className="font-semibold text-ink-primary">{p.policyNumber}</p>
                        <p className="text-[12px] text-ink-secondary">{p.productName}</p>
                      </div>
                      <Badge variant="warning">{p.status.replace(/_/g, ' ')}</Badge>
                    </div>
                  ))}
                  {data.fraudReports.length === 0 ? (
                    <p className="pt-2 text-[12.5px] text-ink-muted">No open fraud reports.</p>
                  ) : (
                    data.fraudReports.map((r) => (
                      <div key={r.id} className="rounded-xl bg-status-dangerBg p-3 text-status-danger">
                        <strong>{r.agentCode || 'Unknown'}:</strong> {r.reason}
                      </div>
                    ))
                  )}
                </div>
              </Card>
            </div>
          </>
        )}
      </div>
    </PortalShell>
  );
}

