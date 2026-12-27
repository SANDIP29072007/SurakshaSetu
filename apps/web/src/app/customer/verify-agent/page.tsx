'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  ShieldCheck,
  ShieldAlert,
  QrCode,
  Lock,
  Search,
  CheckCircle2,
  AlertTriangle,
  ExternalLink,
  Flag,
  PhoneCall,
} from 'lucide-react';
import { PortalShell } from '@/components/layout/PortalShell';
import { CUSTOMER_NAV } from '@/components/layout/customer-nav';
import { Badge, Button, Card, Input } from '@/components/ui/primitives';
import { apiFetch } from '@/lib/api';
import { useLanguage } from '@/lib/language';

interface VerifyResult {
  verified: boolean;
  agentCode: string;
  fullName: string;
  status: string;
  authorizedRegion: string;
  registeredPhone: string;
  licenseNumber: string;
  qrToken: string;
  serverSignature: string;
  lastVerifiedAt: string;
  warning?: string;
}

const DEMO_CODES = [
  { code: 'AGT-UP-1042', label: 'AGT-UP-1042 (Verified)' },
  { code: 'SS-QR-RAJESH-1042', label: 'SS-QR-RAJESH-1042 (QR Token)' },
  { code: 'AGT-GJ-2088', label: 'AGT-GJ-2088 (Suspended)' },
];

export default function CustomerVerifyAgentPage() {
  const { tr } = useLanguage();
  const [code, setCode] = useState('AGT-UP-1042');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<VerifyResult | null>(null);
  const [verifyError, setVerifyError] = useState('');

  const [reportCode, setReportCode] = useState('');
  const [reportPhone, setReportPhone] = useState('');
  const [reportReason, setReportReason] = useState('');
  const [reportMsg, setReportMsg] = useState('');
  const [reportError, setReportError] = useState('');

  async function verifyCode(target: string) {
    const trimmed = target.trim();
    if (!trimmed) return;
    setLoading(true);
    setVerifyError('');
    setResult(null);
    try {
      const res = await apiFetch<VerifyResult>(
        `/agents/verify/${encodeURIComponent(trimmed)}`,
      );
      setResult(res);
      setReportCode(res.agentCode);
    } catch (err) {
      setVerifyError((err as Error).message);
      setReportCode(trimmed);
    } finally {
      setLoading(false);
    }
  }

  function handleCheck(e: React.FormEvent) {
    e.preventDefault();
    verifyCode(code);
  }

  async function handleFraudReport(e: React.FormEvent) {
    e.preventDefault();
    if (!reportReason.trim()) return;
    setReportMsg('');
    setReportError('');
    try {
      await apiFetch('/agents/fraud-report', {
        method: 'POST',
        body: JSON.stringify({
          agentCode: reportCode.trim() || undefined,
          reporterPhone: reportPhone.trim() || undefined,
          reason: reportReason.trim(),
        }),
      });
      setReportMsg('Report logged for Operations review.');
      setReportReason('');
    } catch (err) {
      setReportError((err as Error).message);
    }
  }

  return (
    <PortalShell portalName="Customer Portal" navItems={CUSTOMER_NAV}>
      <div className="space-y-5">
        {/* Hero Banner matching Explore / My Policies */}
        <div
          className="relative overflow-hidden rounded-2xl border border-hairline shadow-card"
          style={{
            background: 'linear-gradient(90deg, #FFFFFF 0%, #FDF8F4 55%, #FCEBD8 100%)',
          }}
        >
          <div className="grid items-center gap-4 md:grid-cols-12">
            <div className="px-6 py-6 md:col-span-8">
              <div className="inline-flex items-center gap-2 rounded-full bg-[#E8F5EC] px-3 py-1 text-[12px] font-semibold text-[#1F6E43]">
                <ShieldCheck className="h-4 w-4" strokeWidth={2} />
                Kharido — Agent Fraud Shield
              </div>
              <h1 className="mt-3 text-[28px] font-bold leading-tight tracking-tight text-ink-primary sm:text-[34px]">
                {tr('Verify Agent Before You Pay')}
              </h1>
              <p className="mt-1 text-[14.5px] text-ink-secondary">
                {tr('Check any agent ID or QR token against the live server registry — never trust screenshots alone.')}
              </p>

              <div className="mt-5 flex flex-wrap items-center gap-5 text-[12.5px] font-medium text-ink-primary">
                <span className="inline-flex items-center gap-2">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#FDF0E6] text-[#F27024]">
                    <QrCode className="h-4 w-4" strokeWidth={2} />
                  </span>
                  <span>
                    Live Server
                    <br />
                    QR Registry
                  </span>
                </span>
                <span className="hidden h-7 w-px bg-hairline sm:block" />
                <span className="inline-flex items-center gap-2">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#E8F5EC] text-[#1F6E43]">
                    <ShieldCheck className="h-4 w-4" strokeWidth={2} />
                  </span>
                  <span>
                    Anti-Tamper
                    <br />
                    HMAC Check
                  </span>
                </span>
                <span className="hidden h-7 w-px bg-hairline sm:block" />
                <span className="inline-flex items-center gap-2">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#FDF0E6] text-[#F27024]">
                    <Lock className="h-4 w-4" strokeWidth={2} />
                  </span>
                  <span>
                    Audit-Logged
                    <br />
                    Verification
                  </span>
                </span>
              </div>
            </div>

            <div className="relative hidden h-44 items-center justify-center md:col-span-4 md:flex">
              <img
                src="/images/impact-shield.jpg"
                alt="SurakshaSetu verification shield"
                className="h-40 w-auto object-contain mix-blend-multiply brightness-105 [mask-image:radial-gradient(closest-side,black_68%,transparent_100%)]"
              />
            </div>
          </div>
        </div>

        {/* Search Bar Card */}
        <Card className="p-5">
          <form onSubmit={handleCheck} className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search
                className="absolute left-3.5 top-3.5 h-4 w-4 text-ink-muted"
                strokeWidth={1.75}
              />
              <Input
                value={code}
                onChange={(e) => setCode(e.target.value)}
                className="h-11 pl-10 font-mono"
                placeholder="Enter Agent ID or QR Token (e.g. AGT-UP-1042)"
                required
              />
            </div>
            <Button type="submit" size="lg" disabled={loading} className="h-11 shrink-0 px-6">
              <ShieldCheck className="h-4 w-4" strokeWidth={2} />
              {loading ? '...' : tr('Verify on Server')}
            </Button>
          </form>

          <div className="mt-4 flex flex-wrap items-center gap-2 text-[12px]">
            <span className="font-medium text-ink-muted">Try demo codes:</span>
            {DEMO_CODES.map((d) => (
              <button
                key={d.code}
                type="button"
                onClick={() => {
                  setCode(d.code);
                  verifyCode(d.code);
                }}
                className="rounded-full border border-[#F3CEBA] bg-[#FDF5ED] px-3 py-1 font-mono text-[11.5px] font-medium text-[#D95D1E] transition-colors hover:bg-[#FDECE0]"
              >
                {d.label}
              </button>
            ))}
          </div>
        </Card>

        {/* Live Verification Result + Safety Checklist */}
        <div className="grid gap-5 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-7">
            {result ? (
              <Card
                className={
                  result.verified
                    ? 'border-[#B9E2C6] bg-white p-6'
                    : 'border-status-danger/40 bg-white p-6'
                }
              >
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-hairline pb-4">
                  <div className="flex items-start gap-3.5">
                    <div
                      className={
                        result.verified
                          ? 'flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#E8F5EC] text-[#1F6E43]'
                          : 'flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-status-dangerBg text-status-danger'
                      }
                    >
                      {result.verified ? (
                        <ShieldCheck className="h-6 w-6" strokeWidth={2} />
                      ) : (
                        <ShieldAlert className="h-6 w-6" strokeWidth={2} />
                      )}
                    </div>
                    <div>
                      <p className="text-[12px] font-medium text-ink-muted">
                        Official Server Registry Record
                      </p>
                      <h2 className="text-[22px] font-bold text-ink-primary">
                        {result.fullName}
                      </h2>
                      <p className="font-mono text-[13px] text-ink-secondary">
                        {result.agentCode}
                      </p>
                    </div>
                  </div>

                  <Badge variant={result.verified ? 'success' : 'danger'}>
                    {result.verified ? (
                      <CheckCircle2 className="h-3.5 w-3.5" />
                    ) : (
                      <AlertTriangle className="h-3.5 w-3.5" />
                    )}
                    {result.status.toUpperCase()}
                  </Badge>
                </div>

                {result.warning && (
                  <div className="mt-4 rounded-xl bg-status-dangerBg p-3.5 text-[13px] font-medium text-status-danger">
                    {result.warning}
                  </div>
                )}

                <dl className="mt-4 grid grid-cols-2 gap-4 text-[13px]">
                  <div>
                    <dt className="text-ink-muted">Authorized Region</dt>
                    <dd className="mt-0.5 font-semibold text-ink-primary">
                      {result.authorizedRegion}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-ink-muted">Registered Phone</dt>
                    <dd className="mt-0.5 inline-flex items-center gap-1.5 font-mono font-semibold text-ink-primary">
                      <PhoneCall className="h-3.5 w-3.5 text-ink-muted" />
                      {result.registeredPhone}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-ink-muted">License Number</dt>
                    <dd className="mt-0.5 font-mono text-ink-primary">
                      {result.licenseNumber}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-ink-muted">Anti-Tamper Signature</dt>
                    <dd className="mt-0.5 font-mono text-ink-primary">
                      {result.serverSignature}
                    </dd>
                  </div>
                </dl>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-hairline pt-4 text-[12px] text-ink-muted">
                  <span>
                    Last verified: {new Date(result.lastVerifiedAt).toLocaleString()}
                  </span>
                  <Link
                    href={`/verify/${encodeURIComponent(result.qrToken)}`}
                    className="inline-flex items-center gap-1 font-semibold text-[#F27024] hover:underline"
                  >
                    Open public QR card <ExternalLink className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </Card>
            ) : verifyError ? (
              <Card className="border-status-danger/40 bg-status-dangerBg p-5">
                <div className="flex items-start gap-3 text-status-danger">
                  <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0" strokeWidth={2} />
                  <div>
                    <h2 className="text-[16px] font-bold">Verification Failed</h2>
                    <p className="mt-1 text-[13.5px]">{verifyError}</p>
                  </div>
                </div>
              </Card>
            ) : (
              <Card className="bg-[#FCFBF9] p-6">
                <h2 className="text-[16px] font-bold text-ink-primary">
                  Ready to verify an agent
                </h2>
                <p className="mt-1 text-[13.5px] text-ink-secondary">
                  Enter an Agent ID (like <span className="font-mono">AGT-UP-1042</span>) or QR token above, or click one of the demo chips to inspect a live server verification record.
                </p>
              </Card>
            )}

            {/* Suspicious Activity / Fraud Report Form */}
            <Card className="p-6">
              <div className="flex items-center gap-2">
                <Flag className="h-4 w-4 text-[#F27024]" strokeWidth={2} />
                <h2 className="text-[16px] font-bold text-ink-primary">
                  {tr('Report Suspicious Activity')}
                </h2>
              </div>
              <p className="mt-1 text-[13px] text-ink-secondary">
                If someone asked for cash, OTP, or showed a screenshot instead of a live QR code, report it to Operations.
              </p>

              {reportMsg && (
                <p className="mt-3 rounded-xl bg-[#E8F5EC] p-3 text-[13px] font-medium text-[#1F6E43]">
                  {reportMsg}
                </p>
              )}
              {reportError && (
                <p className="mt-3 rounded-xl bg-status-dangerBg p-3 text-[13px] text-status-danger">
                  {reportError}
                </p>
              )}

              <form onSubmit={handleFraudReport} className="mt-4 space-y-3">
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-[12px] font-medium text-ink-secondary">
                      Agent code (optional)
                    </label>
                    <Input
                      value={reportCode}
                      onChange={(e) => setReportCode(e.target.value)}
                      className="font-mono"
                      placeholder="AGT-GJ-2088"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[12px] font-medium text-ink-secondary">
                      Your phone (optional)
                    </label>
                    <Input
                      value={reportPhone}
                      onChange={(e) => setReportPhone(e.target.value)}
                      className="font-mono"
                      placeholder="+919876543210"
                    />
                  </div>
                </div>
                <div>
                  <label className="mb-1 block text-[12px] font-medium text-ink-secondary">
                    What happened?
                  </label>
                  <Input
                    value={reportReason}
                    onChange={(e) => setReportReason(e.target.value)}
                    placeholder="Describe the suspicious request or fake QR"
                    required
                  />
                </div>
                <Button type="submit" variant="secondary">
                  {tr('Submit Fraud Report')}
                </Button>
              </form>
            </Card>
          </div>

          {/* Right Column: Safety Checklist */}
          <div className="lg:col-span-5">
            <div
              className="rounded-2xl border border-[#F3CEBA] p-6 shadow-card"
              style={{
                background: 'linear-gradient(180deg, #FFF9F4 0%, #FDECE0 100%)',
              }}
            >
              <h2 className="text-[18px] font-bold text-ink-primary">
                {tr('3-Step Fraud Shield Checklist')}
              </h2>
              <p className="mt-1 text-[13px] text-ink-secondary">
                Follow these checks every time before buying a policy or sharing KYC documents.
              </p>

              <ul className="mt-5 space-y-3.5 text-[13.5px] text-ink-primary">
                {[
                  {
                    title: 'Never trust a QR screenshot',
                    desc: 'Always check the agent ID or QR token on the live SurakshaSetu server registry.',
                  },
                  {
                    title: 'Match phone & authorized region',
                    desc: 'Confirm the person in front of you matches the registered phone and region shown.',
                  },
                  {
                    title: 'Never share OTP or pay cash',
                    desc: 'Official premiums are paid only through authorized digital channels with a receipt.',
                  },
                ].map((item) => (
                  <li
                    key={item.title}
                    className="flex items-start gap-3 rounded-xl border border-hairline bg-white p-3.5"
                  >
                    <CheckCircle2
                      className="mt-0.5 h-5 w-5 shrink-0 text-[#F27024]"
                      strokeWidth={2}
                    />
                    <div>
                      <p className="font-semibold text-ink-primary">{item.title}</p>
                      <p className="mt-0.5 text-[12.5px] text-ink-secondary">{item.desc}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </PortalShell>
  );
}
