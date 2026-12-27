'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { QRCodeSVG } from 'qrcode.react';
import {
  BarChart,
  Bar,
  ResponsiveContainer,
  XAxis,
  Tooltip,
} from 'recharts';
import {
  LayoutGrid,
  MessageCircle,
  Users,
  ShieldCheck,
  ShieldAlert,
  FileText,
  Trophy,
  Star,
  QrCode,
  CreditCard,
  Headphones,
  TrendingUp,
  Zap,
  ExternalLink,
  Compass,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';
import { PortalShell } from '@/components/layout/PortalShell';
import { AGENT_NAV } from '@/components/layout/agent-nav';
import { Badge, Card } from '@/components/ui/primitives';
import { apiFetch, getSessionUser, SessionUser } from '@/lib/api';
import { useLanguage } from '@/lib/language';
import { cn } from '@/lib/utils';

interface AuthorizedCustomer {
  id: string;
  fullName: string;
  phone: string;
  preferredLanguage: string;
  district: string;
  state: string;
  policiesCount: number;
}

interface VerifyResult {
  verified: boolean;
  agentCode: string;
  fullName: string;
  status: string;
  authorizedRegion: string;
  warning?: string;
}

const WEEKLY_BARS = [
  { day: 'M', v: 3 },
  { day: 'T', v: 5 },
  { day: 'W', v: 4 },
  { day: 'T', v: 7 },
  { day: 'F', v: 6 },
  { day: 'S', v: 8 },
  { day: 'S', v: 5 },
];

export default function AgentPortalPage() {
  const { tr } = useLanguage();
  const [customers, setCustomers] = useState<AuthorizedCustomer[]>([]);
  const [applicationsCount, setApplicationsCount] = useState(0);
  const [user, setUser] = useState<SessionUser | null>(null);
  const [error, setError] = useState('');

  const qrToken = 'SS-QR-RAJESH-1042';
  const [verifyUrl, setVerifyUrl] = useState(`/verify/${qrToken}`);
  const [shieldTab, setShieldTab] = useState<'qr' | 'id'>('qr');
  const [agentQuery, setAgentQuery] = useState('AGT-UP-1042');
  const [verifyResult, setVerifyResult] = useState<VerifyResult | null>(null);
  const [verifyError, setVerifyError] = useState('');
  const [verifying, setVerifying] = useState(false);

  useEffect(() => {
    setUser(getSessionUser());
    setVerifyUrl(`${window.location.origin}/verify/${qrToken}`);

    Promise.all([
      apiFetch<AuthorizedCustomer[]>('/portals/agent/customers'),
      apiFetch<{ id: string }[]>('/products/applications').catch(() => []),
    ])
      .then(([custList, appList]) => {
        setCustomers(custList);
        setApplicationsCount(appList.length);
      })
      .catch((err: Error) => setError(err.message));
  }, []);

  async function handleVerify(e?: React.FormEvent) {
    e?.preventDefault();
    const target = agentQuery.trim();
    if (!target) return;
    setVerifying(true);
    setVerifyError('');
    setVerifyResult(null);
    try {
      const res = await apiFetch<VerifyResult>(
        `/agents/verify/${encodeURIComponent(target)}`,
      );
      setVerifyResult(res);
    } catch (err) {
      setVerifyError((err as Error).message);
    } finally {
      setVerifying(false);
    }
  }

  const totalPolicies = customers.reduce((acc, c) => acc + c.policiesCount, 0);
  const initials = (user?.fullName || 'Rajesh Sharma')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <PortalShell portalName="Agent Portal" navItems={AGENT_NAV}>
      <div className="space-y-5">
        {error && (
          <Card className="border-status-warning bg-status-warningBg py-3 text-[13.5px] text-status-warning">
            Please <Link href="/login" className="font-semibold underline">sign in as Agent</Link> to view authorized customers ({error}).
          </Card>
        )}

        {/* Top Welcome Banner */}
        <div
          className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-hairline px-6 py-5 shadow-card"
          style={{
            background: 'linear-gradient(90deg, #FFFFFF 0%, #FDF8F4 52%, #FBDAC0 100%)',
          }}
        >
          <div className="flex items-center gap-4">
            <div className="relative flex h-16 w-16 shrink-0 items-center justify-center rounded-full border-2 border-white bg-[#1E3A5F] text-[20px] font-bold text-white shadow-sm">
              {initials}
              <span className="absolute bottom-0 right-0 flex h-5 w-5 items-center justify-center rounded-full border-2 border-white bg-[#1F9D55] text-white">
                <CheckCircle2 className="h-3 w-3" strokeWidth={3} />
              </span>
            </div>
            <div>
              <h1 className="text-[26px] font-bold leading-tight text-ink-primary sm:text-[28px]">
                Welcome, {user?.fullName || 'Agent'}!
              </h1>
              <p className="mt-0.5 text-[14px] text-ink-secondary">
                Your Agent Workspace — Verify, Assist and Grow
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-5 rounded-2xl border border-[#F3CEBA] bg-white/85 px-5 py-3 shadow-sm">
            <div className="flex items-center gap-2.5">
              <Trophy className="h-5 w-5 text-[#F27024]" strokeWidth={2} />
              <div>
                <p className="text-[11px] text-ink-muted">Authorized Customers</p>
                <p className="text-[18px] font-bold leading-none tabular-nums text-ink-primary">
                  {customers.length}
                </p>
              </div>
            </div>
            <span className="hidden h-7 w-px bg-hairline sm:block" />
            <div className="flex items-center gap-2.5">
              <FileText className="h-5 w-5 text-[#F27024]" strokeWidth={2} />
              <div>
                <p className="text-[11px] text-ink-muted">Active Policies</p>
                <p className="text-[18px] font-bold leading-none tabular-nums text-ink-primary">
                  {totalPolicies}
                </p>
              </div>
            </div>
            <span className="hidden h-7 w-px bg-hairline sm:block" />
            <div className="flex items-center gap-2.5">
              <Star className="h-5 w-5 text-[#F27024]" strokeWidth={2} />
              <div>
                <p className="text-[11px] text-ink-muted">Registry Status</p>
                <Badge variant="success" className="mt-0.5 px-2 py-0 text-[11px]">
                  VERIFIED
                </Badge>
              </div>
            </div>
          </div>
        </div>

        {/* Main 2-Column Row: Agent Fraud Shield | Authorized Customers */}
        <div className="grid gap-5 lg:grid-cols-12">
          {/* Agent Fraud Shield */}
          <Card className="p-5 lg:col-span-5">
            <div className="flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FDF0E6] text-[#F27024]">
                <ShieldCheck className="h-5 w-5" strokeWidth={2} />
              </span>
              <div>
                <h2 className="text-[17px] font-bold text-ink-primary">
                  {tr('Agent Fraud Shield')}
                </h2>
                <p className="text-[12.5px] text-ink-secondary">
                  Verify your agent ID or scan QR code to confirm authenticity
                </p>
              </div>
            </div>

            {/* Tabs */}
            <div className="mt-4 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setShieldTab('qr')}
                className={cn(
                  'inline-flex h-10 items-center justify-center gap-2 rounded-full text-[13px] font-semibold transition-colors',
                  shieldTab === 'qr'
                    ? 'bg-gradient-to-r from-[#F27024] to-[#FB923C] text-white shadow-sm'
                    : 'border border-hairline bg-white text-ink-primary hover:bg-[#FDF5ED]',
                )}
              >
                <QrCode className="h-4 w-4" /> {tr('Scan QR Code')}
              </button>
              <button
                type="button"
                onClick={() => setShieldTab('id')}
                className={cn(
                  'inline-flex h-10 items-center justify-center gap-2 rounded-full text-[13px] font-semibold transition-colors',
                  shieldTab === 'id'
                    ? 'bg-gradient-to-r from-[#F27024] to-[#FB923C] text-white shadow-sm'
                    : 'border border-hairline bg-white text-ink-primary hover:bg-[#FDF5ED]',
                )}
              >
                <CreditCard className="h-4 w-4" /> {tr('Enter Agent ID')}
              </button>
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-2 sm:items-center">
              {/* Live QR Frame with Corner Brackets */}
              <div className="flex flex-col items-center text-center">
                <div className="relative rounded-2xl border border-hairline bg-white p-3 shadow-sm">
                  <span className="absolute left-1.5 top-1.5 h-3.5 w-3.5 rounded-tl-md border-l-2 border-t-2 border-[#F27024]" />
                  <span className="absolute right-1.5 top-1.5 h-3.5 w-3.5 rounded-tr-md border-r-2 border-t-2 border-[#F27024]" />
                  <span className="absolute bottom-1.5 left-1.5 h-3.5 w-3.5 rounded-bl-md border-b-2 border-l-2 border-[#F27024]" />
                  <span className="absolute bottom-1.5 right-1.5 h-3.5 w-3.5 rounded-br-md border-b-2 border-r-2 border-[#F27024]" />
                  <QRCodeSVG value={verifyUrl} size={118} />
                </div>
                <p className="mt-2 text-[12.5px] font-bold text-ink-primary">
                  Scan to Verify Agent
                </p>
                <p className="text-[11px] text-ink-muted">Quick · Secure · Trusted</p>
                <Link
                  href={`/verify/${qrToken}`}
                  className="mt-1 inline-flex items-center gap-1 text-[11.5px] font-semibold text-[#F27024] hover:underline"
                >
                  Open public card <ExternalLink className="h-3 w-3" />
                </Link>
              </div>

              {/* Verify Form + Registry Card */}
              <form onSubmit={handleVerify} className="space-y-3">
                <input
                  value={agentQuery}
                  onChange={(e) => setAgentQuery(e.target.value)}
                  placeholder="Enter Agent ID (e.g. AGT-UP-1042)"
                  className="h-10 w-full rounded-xl border border-hairline bg-[#F8F9FA] px-3 text-[12.5px] font-medium text-ink-primary outline-none focus:border-[#F27024] focus:bg-white"
                />
                <button
                  type="submit"
                  disabled={verifying}
                  className="flex h-10 w-full items-center justify-center gap-2 rounded-full bg-[#F27024] text-[13px] font-semibold text-white shadow-sm hover:bg-[#D95D1E] disabled:opacity-60"
                >
                  <ShieldCheck className="h-4 w-4" />
                  {verifying ? 'Checking...' : 'Verify Agent'}
                </button>

                <div className="flex items-center gap-2.5 rounded-xl bg-[#E8F5EC] p-3 text-[12px]">
                  <ShieldCheck className="h-5 w-5 shrink-0 text-[#1F6E43]" strokeWidth={2} />
                  <div>
                    <p className="font-bold text-[#1F6E43]">Server-Verified Registry</p>
                    <p className="text-[11px] text-ink-secondary">
                      Anti-tamper HMAC active
                    </p>
                  </div>
                </div>
              </form>
            </div>

            {verifyResult && (
              <div
                className={cn(
                  'mt-4 flex items-center justify-between gap-2 rounded-xl p-3 text-[12.5px]',
                  verifyResult.verified
                    ? 'bg-[#E8F5EC] text-[#1F6E43]'
                    : 'bg-status-dangerBg text-status-danger',
                )}
              >
                <span className="inline-flex items-center gap-1.5 font-semibold">
                  {verifyResult.verified ? (
                    <CheckCircle2 className="h-4 w-4" />
                  ) : (
                    <AlertTriangle className="h-4 w-4" />
                  )}
                  {verifyResult.fullName} ({verifyResult.agentCode}) —{' '}
                  {verifyResult.status.toUpperCase()}
                </span>
              </div>
            )}
            {verifyError && (
              <p className="mt-3 flex items-center gap-1.5 rounded-xl bg-status-dangerBg p-2.5 text-[12px] text-status-danger">
                <ShieldAlert className="h-4 w-4 shrink-0" /> {verifyError}
              </p>
            )}
          </Card>

          {/* Authorized Customers Table */}
          <Card className="p-5 lg:col-span-7">
            <div id="customers" className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <Users className="h-5 w-5 text-[#F27024]" strokeWidth={2} />
                <h2 className="text-[17px] font-bold text-ink-primary">
                  {tr('Authorized Customers')} ({customers.length})
                </h2>
              </div>
              <Badge variant="saffron">Audit-Logged Access</Badge>
            </div>

            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-[13.5px]">
                <thead className="border-b border-hairline text-[12px] text-ink-muted">
                  <tr>
                    <th className="pb-2.5 font-semibold">Name</th>
                    <th className="pb-2.5 font-semibold">Phone</th>
                    <th className="pb-2.5 font-semibold">Region</th>
                    <th className="pb-2.5 text-center font-semibold">Policies</th>
                    <th className="pb-2.5 text-right font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-hairline">
                  {customers.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-6 text-center text-ink-muted">
                        No authorized customers assigned.
                      </td>
                    </tr>
                  ) : (
                    customers.map((c) => (
                      <tr key={c.id}>
                        <td className="py-3">
                          <div className="flex items-center gap-2.5">
                            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#EBF3FE] text-[12px] font-bold text-[#2563EB]">
                              {c.fullName.charAt(0).toUpperCase()}
                            </span>
                            <span className="font-semibold text-ink-primary">
                              {c.fullName}
                            </span>
                          </div>
                        </td>
                        <td className="py-3 tabular-nums text-ink-secondary">{c.phone}</td>
                        <td className="py-3 text-ink-secondary">
                          {c.district}, {c.state}
                        </td>
                        <td className="py-3 text-center font-bold tabular-nums text-ink-primary">
                          {c.policiesCount}
                        </td>
                        <td className="py-3 text-right">
                          <Badge variant="success">
                            <CheckCircle2 className="h-3 w-3" /> Active
                          </Badge>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            <p className="mt-4 text-[12px] text-ink-muted">
              Privacy protection: personal customer documents are never exposed to agents.
            </p>
          </Card>
        </div>

        {/* Bottom 3-Column Row */}
        <div className="grid gap-5 lg:grid-cols-12">
          {/* Need Help */}
          <div
            className="flex items-center justify-between gap-4 rounded-2xl border border-[#F3CEBA] p-5 shadow-card lg:col-span-4"
            style={{
              background: 'linear-gradient(135deg, #FFF9F4 0%, #FDECE0 100%)',
            }}
          >
            <div>
              <div className="flex items-center gap-2">
                <Headphones className="h-5 w-5 text-[#F27024]" strokeWidth={2} />
                <h2 className="text-[17px] font-bold text-ink-primary">Need Help?</h2>
              </div>
              <p className="mt-1 text-[13px] font-bold text-ink-primary">
                Call 1800-267-9090
              </p>
              <p className="text-[12px] text-ink-secondary">or Chat on WhatsApp</p>
              <Link
                href="/agent/whatsapp"
                className="mt-3 inline-flex h-9 items-center gap-2 rounded-full border border-hairline bg-white px-4 text-[13px] font-semibold text-ink-primary shadow-sm hover:bg-[#FDF5ED]"
              >
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#25D366] text-white">
                  <MessageCircle className="h-3 w-3" strokeWidth={2.5} />
                </span>
                Chat Now
              </Link>
            </div>
            <div className="hidden h-20 w-20 shrink-0 items-center justify-center rounded-full bg-white text-[#F27024] shadow-sm sm:flex">
              <Headphones className="h-10 w-10" strokeWidth={1.6} />
            </div>
          </div>

          {/* Performance */}
          <Card className="p-5 lg:col-span-4">
            <div id="performance" className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-[#1F6E43]" strokeWidth={2} />
                <h2 className="text-[16px] font-bold text-ink-primary">
                  Your Activity (Demo)
                </h2>
              </div>
              <Badge variant="neutral" className="text-[11px]">
                {applicationsCount} apps
              </Badge>
            </div>

            <div className="mt-3 grid grid-cols-12 items-end gap-3">
              <div className="col-span-7 grid grid-cols-3 gap-2 text-center">
                <div>
                  <p className="text-[11px] text-ink-muted">Customers</p>
                  <p className="text-[20px] font-bold tabular-nums text-ink-primary">
                    {customers.length}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-ink-muted">Policies</p>
                  <p className="text-[20px] font-bold tabular-nums text-ink-primary">
                    {totalPolicies}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-ink-muted">Apps</p>
                  <p className="text-[20px] font-bold tabular-nums text-ink-primary">
                    {applicationsCount}
                  </p>
                </div>
              </div>

              <div className="col-span-5 h-20">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={WEEKLY_BARS}>
                    <XAxis dataKey="day" tick={{ fontSize: 10 }} axisLine={false} tickLine={false} />
                    <Tooltip />
                    <Bar dataKey="v" fill="#F27024" radius={[3, 3, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </Card>

          {/* Quick Actions */}
          <Card className="p-5 lg:col-span-4">
            <div className="flex items-center gap-2">
              <Zap className="h-4 w-4 text-[#F27024]" strokeWidth={2} />
              <h2 className="text-[16px] font-bold text-ink-primary">{tr('Quick Actions')}</h2>
            </div>

            <div className="mt-3 grid grid-cols-2 gap-2.5">
              {[
                { href: '/agent/verify', label: 'Public QR Card', icon: QrCode },
                { href: '/agent/explore', label: 'Explore Plans', icon: Compass },
                { href: '/agent/customers', label: 'My Customers', icon: Users },
                { href: '/agent/whatsapp', label: 'Contact Support', icon: Headphones },
              ].map((q) => (
                <Link
                  key={q.label}
                  href={q.href}
                  className="flex items-center gap-2 rounded-xl border border-hairline bg-[#FCFBF9] px-3 py-2.5 text-[12.5px] font-semibold text-ink-primary transition-colors hover:border-[#F27024] hover:bg-[#FDF5ED]"
                >
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#F27024] text-white">
                    <q.icon className="h-3.5 w-3.5" strokeWidth={2} />
                  </span>
                  <span className="truncate">{q.label}</span>
                </Link>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </PortalShell>
  );
}
