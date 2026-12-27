'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { QRCodeSVG } from 'qrcode.react';
import { ShieldCheck, ShieldAlert, Search, ExternalLink, CheckCircle2, AlertTriangle } from 'lucide-react';
import { PortalShell } from '@/components/layout/PortalShell';
import { AGENT_NAV } from '@/components/layout/agent-nav';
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
  warning?: string;
}

export default function AgentVerifyPage() {
  const qrToken = 'SS-QR-RAJESH-1042';
  const [verifyUrl, setVerifyUrl] = useState(`/verify/${qrToken}`);
  const [code, setCode] = useState('AGT-UP-1042');
  const [result, setResult] = useState<VerifyResult | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    setVerifyUrl(`${window.location.origin}/verify/${qrToken}`);
  }, []);

  async function handleCheck(e: React.FormEvent) {
    e.preventDefault();
    if (!code.trim()) return;
    setError('');
    setResult(null);
    try {
      const res = await apiFetch<VerifyResult>(
        `/agents/verify/${encodeURIComponent(code.trim())}`,
      );
      setResult(res);
    } catch (err) {
      setError((err as Error).message);
    }
  }

  return (
    <PortalShell portalName="Agent Portal" navItems={AGENT_NAV}>
      <div className="space-y-5">
        <div
          className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-hairline px-6 py-5 shadow-card"
          style={{ background: 'linear-gradient(90deg, #FFFFFF 0%, #FDF8F4 55%, #FCEBD8 100%)' }}
        >
          <div className="flex items-center gap-4">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E8F5EC] text-[#1F6E43]">
              <ShieldCheck className="h-6 w-6" strokeWidth={2} />
            </span>
            <div>
              <h1 className="text-[28px] font-bold text-ink-primary">Verify Agent & QR</h1>
              <p className="text-[14px] text-ink-secondary">
                Share your live server-signed QR code or verify any agent code in real time.
              </p>
            </div>
          </div>
          <Badge variant="success">HMAC Verified</Badge>
        </div>

        <div className="grid gap-5 lg:grid-cols-12">
          <Card className="flex flex-col items-center p-6 text-center lg:col-span-5">
            <Badge variant="success">VERIFIED AGENT</Badge>
            <div className="mt-4 rounded-2xl border border-hairline bg-white p-4 shadow-sm">
              <QRCodeSVG value={verifyUrl} size={172} />
            </div>
            <p className="mt-3 text-[16px] font-bold text-ink-primary">AGT-UP-1042</p>
            <p className="text-[12.5px] text-ink-secondary">Rajesh Sharma · Varanasi &amp; Purvanchal, UP</p>
            <Link
              href={`/verify/${qrToken}`}
              className="mt-3 inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#F27024] hover:underline"
            >
              Open public verification card <ExternalLink className="h-3.5 w-3.5" />
            </Link>
          </Card>

          <Card className="p-6 lg:col-span-7">
            <h2 className="text-[17px] font-bold text-ink-primary">Live Registry Lookup</h2>
            <form onSubmit={handleCheck} className="mt-4 flex flex-col gap-3 sm:flex-row">
              <div className="relative flex-1">
                <Search className="absolute left-3.5 top-3.5 h-4 w-4 text-ink-muted" />
                <Input
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  className="pl-10"
                  placeholder="Enter Agent ID or QR Token"
                />
              </div>
              <Button type="submit">Verify</Button>
            </form>

            {error && (
              <div className="mt-4 flex items-center gap-2 rounded-xl bg-status-dangerBg p-3 text-[13px] text-status-danger">
                <ShieldAlert className="h-4 w-4" /> {error}
              </div>
            )}

            {result && (
              <div className="mt-4 rounded-2xl border border-hairline bg-[#FCFBF9] p-4">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="text-[17px] font-bold text-ink-primary">{result.fullName}</p>
                    <p className="text-[12.5px] text-ink-secondary">{result.agentCode} · {result.authorizedRegion}</p>
                  </div>
                  <Badge variant={result.verified ? 'success' : 'danger'}>
                    {result.verified ? <CheckCircle2 className="h-3.5 w-3.5" /> : <AlertTriangle className="h-3.5 w-3.5" />}
                    {result.status.toUpperCase()}
                  </Badge>
                </div>
                {result.warning && (
                  <p className="mt-3 rounded-xl bg-status-dangerBg p-2.5 text-[12.5px] text-status-danger">
                    {result.warning}
                  </p>
                )}
                <p className="mt-3 text-[12px] text-ink-muted">
                  Anti-tamper signature: {result.serverSignature}
                </p>
              </div>
            )}
          </Card>
        </div>
      </div>
    </PortalShell>
  );
}

