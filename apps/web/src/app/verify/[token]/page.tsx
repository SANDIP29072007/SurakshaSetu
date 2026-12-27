'use client';

import React, { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { ShieldCheck, ShieldAlert, AlertTriangle, Home } from 'lucide-react';
import { SurakshaSetuLogo } from '@/components/brand/SurakshaSetuLogo';
import { Badge, Button, Card, Input } from '@/components/ui/primitives';
import { apiFetch } from '@/lib/api';

interface VerifyResult {
  verified: boolean;
  agentCode: string;
  fullName: string;
  status: string;
  authorizedRegion: string;
  registeredPhone: string;
  licenseNumber: string;
  serverSignature: string;
  lastVerifiedAt: string;
  warning?: string;
}

export default function VerifyAgentPage() {
  const params = useParams<{ token: string }>();
  const [data, setData] = useState<VerifyResult | null>(null);
  const [error, setError] = useState('');
  const [reportReason, setReportReason] = useState('');
  const [reported, setReported] = useState(false);

  useEffect(() => {
    if (!params?.token) return;
    apiFetch<VerifyResult>(`/agents/verify/${encodeURIComponent(params.token)}`)
      .then(setData)
      .catch((err: Error) => setError(err.message));
  }, [params?.token]);

  async function handleFraudReport(e: React.FormEvent) {
    e.preventDefault();
    if (!reportReason.trim()) return;
    try {
      await apiFetch('/agents/fraud-report', {
        method: 'POST',
        body: JSON.stringify({
          agentCode: data?.agentCode || params?.token,
          reason: reportReason,
        }),
      });
      setReported(true);
      setReportReason('');
    } catch (err) {
      setError((err as Error).message);
    }
  }

  return (
    <div
      className="min-h-screen"
      style={{
        background: 'linear-gradient(180deg, #F8FAFC 0%, #FFFFFF 40%, #FDF5ED 100%)',
      }}
    >
      <header className="border-b border-hairline bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex h-[68px] max-w-[1280px] items-center justify-between px-4 sm:px-6">
          <Link href="/">
            <SurakshaSetuLogo showTagline />
          </Link>
          <div className="flex items-center gap-3">
            <Badge variant="saffron">Server-Verified QR</Badge>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-full border border-hairline bg-white px-3.5 py-1.5 text-[13px] font-medium text-ink-primary hover:bg-[#FDF5ED]"
            >
              <Home className="h-3.5 w-3.5 text-[#F27024]" strokeWidth={1.75} />
              Home
            </Link>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-lg space-y-5 px-4 py-10">
        <Card>
          {error ? (
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-status-danger">
                <ShieldAlert className="h-5 w-5" strokeWidth={1.5} />
                <h1 className="text-[18px] font-semibold">Verification Failed</h1>
              </div>
              <p className="text-[14px] text-ink-secondary">{error}</p>
            </div>
          ) : !data ? (
            <p className="text-[14px] text-ink-secondary">Checking server registry...</p>
          ) : (
            <div className="space-y-4">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-[12px] text-ink-muted">Official Agent Record</p>
                  <h1 className="mt-0.5 text-[22px] font-semibold text-ink-primary">
                    {data.fullName}
                  </h1>
                  <p className="font-mono text-[13px] text-ink-secondary">
                    {data.agentCode}
                  </p>
                </div>
                <Badge variant={data.verified ? 'success' : 'danger'}>
                  {data.verified ? (
                    <ShieldCheck className="h-3.5 w-3.5" strokeWidth={1.5} />
                  ) : (
                    <AlertTriangle className="h-3.5 w-3.5" strokeWidth={1.5} />
                  )}
                  {data.status.toUpperCase()}
                </Badge>
              </div>

              {data.warning && (
                <div className="rounded-xl bg-status-dangerBg p-3 text-[13px] text-status-danger">
                  {data.warning}
                </div>
              )}

              <dl className="grid grid-cols-2 gap-3 border-t border-hairline pt-4 text-[13px]">
                <div>
                  <dt className="text-ink-muted">Authorized region</dt>
                  <dd className="font-medium text-ink-primary">{data.authorizedRegion}</dd>
                </div>
                <div>
                  <dt className="text-ink-muted">Registered phone</dt>
                  <dd className="font-mono font-medium text-ink-primary">{data.registeredPhone}</dd>
                </div>
                <div>
                  <dt className="text-ink-muted">License</dt>
                  <dd className="font-mono text-ink-primary">{data.licenseNumber}</dd>
                </div>
                <div>
                  <dt className="text-ink-muted">Anti-tamper sig</dt>
                  <dd className="font-mono text-ink-primary">{data.serverSignature}</dd>
                </div>
              </dl>
            </div>
          )}
        </Card>

        <Card>
          <h2 className="text-[15px] font-semibold text-ink-primary">
            Report suspicious activity
          </h2>
          <p className="mt-1 text-[13px] text-ink-secondary">
            If someone asked for cash, OTP, or showed a screenshot instead of a live QR, report it here.
          </p>
          {reported ? (
            <p className="mt-3 text-[13px] font-medium text-status-success">
              Report logged for Operations review.
            </p>
          ) : (
            <form onSubmit={handleFraudReport} className="mt-3 flex gap-2">
              <Input
                value={reportReason}
                onChange={(e) => setReportReason(e.target.value)}
                placeholder="Describe what happened"
              />
              <Button type="submit" variant="secondary">
                Report
              </Button>
            </form>
          )}
        </Card>
      </div>
    </div>
  );
}
