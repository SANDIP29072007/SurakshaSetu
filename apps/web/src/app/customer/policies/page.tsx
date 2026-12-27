'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Umbrella,
  ShieldCheck,
  HeartPulse,
  Calendar,
  Users,
  ArrowRight,
  CreditCard,
  Eye,
  Download,
  MoreVertical,
  CheckCircle2,
  AlertCircle,
  Lightbulb,
  Bell,
  FilePlus2,
  X,
} from 'lucide-react';
import { PortalShell } from '@/components/layout/PortalShell';
import { CUSTOMER_NAV } from '@/components/layout/customer-nav';
import { Badge, Card } from '@/components/ui/primitives';
import { apiFetch } from '@/lib/api';
import { useLanguage } from '@/lib/language';
import { formatINR } from '@/lib/utils';

interface HealthFactor {
  key: string;
  label: string;
  weight: number;
  score: number;
  maxScore: number;
  detail: string;
}

interface PolicyRecord {
  id: string;
  policyNumber: string;
  productName: string;
  sumAssuredInr: number;
  premiumAmountInr: number;
  paymentFrequency: string;
  status: string;
  startDate: string;
  expiryDate: string;
  nextDueDate: string;
  nominee?: {
    fullName: string;
    relationship: string;
    allocationPct: number;
    phone: string;
  };
  health: {
    score: number;
    status: string;
    factors: HealthFactor[];
    disclaimer: string;
  };
}

interface ClaimRecord {
  id: string;
  claimRef: string;
  status: string;
  createdAt?: string;
}

function formatDateNice(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

function computeTermYears(start: string, expiry: string): number {
  const s = new Date(start).getFullYear();
  const e = new Date(expiry).getFullYear();
  return Number.isFinite(e - s) && e - s > 0 ? e - s : 1;
}

function displayPlanName(name: string): string {
  return name.replace(/\s+Illustration$/i, ' Plan');
}

function ShieldPhoto({ isWorker, idSuffix }: { isWorker: boolean; idSuffix: string }) {
  const clipId = `shield-clip-${idSuffix}`;
  return (
    <svg
      viewBox="0 0 120 132"
      className="h-28 w-24 shrink-0 drop-shadow-sm"
      role="img"
      aria-label={isWorker ? 'Worker protection shield' : 'Family protection shield'}
    >
      <defs>
        <clipPath id={clipId}>
          <path d="M60 12L14 29V64C14 91 34 114 60 122C86 114 106 91 106 64V29L60 12Z" />
        </clipPath>
        <linearGradient id={`rim-${idSuffix}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FB923C" />
          <stop offset="100%" stopColor="#EA580C" />
        </linearGradient>
      </defs>
      <path
        d="M60 4L6 24V64C6 96 29 122 60 130C91 122 114 96 114 64V24L60 4Z"
        fill={`url(#rim-${idSuffix})`}
      />
      <path
        d="M60 10L12 28V64C12 92 33 116 60 124C87 116 108 92 108 64V28L60 10Z"
        fill="#FFFFFF"
      />
      <image
        href={isWorker ? '/images/policy-worker-shield.jpg' : '/images/login-family.jpg'}
        x="8"
        y="8"
        width="104"
        height="118"
        preserveAspectRatio="xMidYMid slice"
        clipPath={`url(#${clipId})`}
      />
    </svg>
  );
}

export default function MyPoliciesPage() {
  const { tr } = useLanguage();
  const [policies, setPolicies] = useState<PolicyRecord[]>([]);
  const [claims, setClaims] = useState<ClaimRecord[]>([]);
  const [selectedPolicy, setSelectedPolicy] = useState<PolicyRecord | null>(null);
  const [payingId, setPayingId] = useState<string | null>(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  async function loadData() {
    const [p, c] = await Promise.all([
      apiFetch<PolicyRecord[]>('/policies'),
      apiFetch<ClaimRecord[]>('/claims'),
    ]);
    setPolicies(p);
    setClaims(c);
  }

  useEffect(() => {
    loadData().catch((err: Error) => setError(err.message));
  }, []);

  async function handlePayment(policy: PolicyRecord) {
    setError('');
    setMessage('');
    setPayingId(policy.id);
    try {
      const res = await apiFetch<{ receipt: { gatewayRef: string } }>(
        `/policies/${policy.id}/pay-sandbox`,
        { method: 'POST' },
      );
      setMessage(
        `Sandbox payment recorded for ${policy.policyNumber} (${res.receipt.gatewayRef}).`,
      );
      await loadData();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setPayingId(null);
    }
  }

  function handleDownloadSummary(policy: PolicyRecord) {
    const term = computeTermYears(policy.startDate, policy.expiryDate);
    const content = [
      'SurakshaSetu — Policy Summary (Demo Mode)',
      '==========================================',
      `Policy Name: ${displayPlanName(policy.productName)}`,
      `Policy No.: ${policy.policyNumber}`,
      `Status: ${policy.status}`,
      `Sum Assured: ${formatINR(policy.sumAssuredInr)}`,
      `Premium: ${formatINR(policy.premiumAmountInr)} (${policy.paymentFrequency})`,
      `Policy Term: ${term} Year${term > 1 ? 's' : ''}`,
      `Start Date: ${policy.startDate}`,
      `Expiry Date: ${policy.expiryDate}`,
      `Next Due Date: ${policy.nextDueDate}`,
      `Policy Health Score: ${policy.health.score} / 100 (${policy.health.status})`,
      `Nominee: ${policy.nominee ? `${policy.nominee.fullName} (${policy.nominee.relationship})` : 'Not recorded'}`,
      '',
      'Note: Simulated sandbox summary — not an issued SBI Life policy document.',
    ].join('\n');

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${policy.policyNumber}-summary.txt`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  const totalCoverage = policies.reduce((acc, p) => acc + p.sumAssuredInr, 0);
  const avgHealth =
    policies.length > 0
      ? Math.round(policies.reduce((acc, p) => acc + p.health.score, 0) / policies.length)
      : 0;
  const nextPolicy = [...policies].sort((a, b) =>
    a.nextDueDate.localeCompare(b.nextDueDate),
  )[0];
  const latestClaim = claims[0];

  return (
    <PortalShell portalName="Customer Portal" navItems={CUSTOMER_NAV}>
      <div className="space-y-5">
        {error && (
          <Card className="border-status-warning bg-status-warningBg py-3 text-[13px] text-status-warning">
            Please <Link href="/login" className="font-semibold underline">sign in</Link> with a demo Customer account to load your policies ({error}).
          </Card>
        )}

        {message && (
          <Card className="border-status-success bg-status-successBg py-3 text-[13px] font-medium text-status-success">
            {message}
          </Card>
        )}

        {/* Sunset Hero Banner */}
        <div
          className="relative overflow-hidden rounded-2xl border border-hairline shadow-card"
          style={{
            background: 'linear-gradient(90deg, #FFF5EC 0%, #FDF8F4 42%, #F5E6D6 100%)',
          }}
        >
          <div className="relative flex min-h-[126px] items-center justify-between">
            <img
              src="/images/policies-banner.jpg"
              alt="Family walking into a golden sunset"
              className="absolute inset-0 h-full w-full object-cover object-[78%_55%]"
            />
            <div
              className="absolute inset-0"
              style={{
                background:
                  'linear-gradient(90deg, #FFF5EC 0%, rgba(255,245,236,0.94) 38%, rgba(255,245,236,0.35) 60%, rgba(255,245,236,0.05) 100%)',
              }}
            />

            {/* Right bottom corner orange wave */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-8 -right-8 h-20 w-40 rounded-tl-[80px] bg-gradient-to-tr from-[#F27024] to-[#FB923C]"
            />

            <div className="relative z-10 flex items-center gap-4 px-6 py-5">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#FDF0E6]/90 text-[#F27024]">
                <Umbrella className="h-9 w-9" strokeWidth={1.75} />
              </div>
              <div>
                <h1 className="text-[28px] font-bold leading-tight tracking-tight text-ink-primary sm:text-[32px]">
                  {tr('My Policies')}
                </h1>
                <p className="mt-0.5 text-[14px] text-ink-secondary">
                  {tr('Your active policies and protection details at one place')}
                </p>
              </div>
            </div>

            <p className="relative z-10 hidden pr-6 text-right text-[15px] font-medium italic leading-snug text-ink-primary/85 md:block">
              Surakshit Parivar
              <br />
              Sukhi Bharat
            </p>
          </div>
        </div>

        {/* 4 KPI Summary Cards */}
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <div className="flex items-center gap-3.5 rounded-2xl border border-hairline bg-white p-4 shadow-card">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#E8F5EC] text-[#1F6E43]">
              <ShieldCheck className="h-6 w-6" strokeWidth={2} />
            </div>
            <div>
              <p className="text-[12.5px] font-medium text-ink-secondary">{tr('Total Coverage')}</p>
              <p className="text-[24px] font-bold leading-tight tracking-tight tabular-nums text-ink-primary">
                {formatINR(totalCoverage)}
              </p>
              <p className="text-[11.5px] text-ink-muted">
                Across {policies.length} {policies.length === 1 ? 'Policy' : 'Policies'}
              </p>
            </div>
          </div>

          <Link
            href="/customer/health"
            className="flex items-center gap-3.5 rounded-2xl border border-hairline bg-white p-4 shadow-card transition-shadow hover:shadow-elevated"
          >
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#E8F5EC] text-[#1F6E43]">
              <HeartPulse className="h-6 w-6" strokeWidth={2} />
            </div>
            <div>
              <p className="text-[12.5px] font-medium text-ink-secondary">
                {tr('Policy Health Score')}
              </p>
              <p className="text-[24px] font-bold leading-tight tracking-tight tabular-nums text-ink-primary">
                {avgHealth} <span className="text-[14px] font-normal text-ink-muted">/ 100</span>
              </p>
              <Badge
                variant={avgHealth >= 80 ? 'success' : 'warning'}
                className="mt-0.5 px-2.5 py-0.5 text-[11px]"
              >
                {avgHealth >= 80 ? 'Healthy ↑' : avgHealth >= 60 ? 'Healthy ↑' : 'Attention'}
              </Badge>
            </div>
          </Link>

          <div className="flex items-center gap-3.5 rounded-2xl border border-hairline bg-white p-4 shadow-card">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#EBF3FE] text-[#2563EB]">
              <Calendar className="h-6 w-6" strokeWidth={2} />
            </div>
            <div>
              <p className="text-[12.5px] font-medium text-ink-secondary">
                {tr('Next Premium Due')}
              </p>
              <p className="text-[20px] font-bold leading-tight tracking-tight tabular-nums text-ink-primary">
                {nextPolicy ? formatDateNice(nextPolicy.nextDueDate) : '—'}
              </p>
              <p className="text-[12px] tabular-nums text-ink-muted">
                {nextPolicy ? formatINR(nextPolicy.premiumAmountInr) : 'No dues'}
              </p>
            </div>
          </div>

          <Link
            href="/customer"
            className="flex items-center justify-between rounded-2xl border border-hairline bg-white p-4 shadow-card transition-shadow hover:shadow-elevated"
          >
            <div className="flex items-center gap-3.5">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#FDF0E6] text-[#F27024]">
                <Users className="h-6 w-6" strokeWidth={2} />
              </div>
              <div>
                <p className="text-[12.5px] font-medium text-ink-secondary">
                  {tr('Family Protected')}
                </p>
                <p className="text-[20px] font-bold leading-tight tracking-tight tabular-nums text-ink-primary">
                  {tr('4 Members')}
                </p>
              </div>
            </div>
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#FDF0E6] text-[#F27024]">
              <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </Link>
        </div>

        {/* Full-Width Policy Cards */}
        <div className="space-y-4">
          {policies.map((p, idx) => {
            const isMicro =
              p.productName.toLowerCase().includes('micro') ||
              p.productName.toLowerCase().includes('saral');
            const termYears = computeTermYears(p.startDate, p.expiryDate);
            const isHealthy = p.health.score >= 80;
            const healthLabel =
              p.health.score >= 80
                ? 'Excellent'
                : p.health.score >= 60
                  ? 'Good'
                  : 'Needs Attention';

            return (
              <div
                key={p.id}
                className="relative overflow-hidden rounded-2xl border border-hairline bg-white p-5 shadow-card"
              >
                {/* Decorative bottom-left swoosh behind shield */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -bottom-10 -left-10 h-32 w-48 rounded-tr-[90px] bg-gradient-to-tr from-[#F27024]/80 via-[#FB923C]/40 to-transparent"
                />

                <div className="relative flex flex-col gap-5 lg:flex-row lg:items-center">
                  {/* Left: Shield Thumbnail */}
                  <div className="flex items-center gap-4 lg:w-[34%] lg:shrink-0">
                    <div className="rounded-2xl bg-[#FDF5ED] p-2">
                      <ShieldPhoto isWorker={isMicro} idSuffix={String(idx)} />
                    </div>
                    <div className="min-w-0">
                      <Badge
                        variant={p.status === 'active' ? 'success' : 'warning'}
                        className="px-2.5 py-0.5 text-[11.5px]"
                      >
                        {p.status === 'active' ? (
                          <CheckCircle2 className="h-3.5 w-3.5" />
                        ) : (
                          <AlertCircle className="h-3.5 w-3.5" />
                        )}
                        {p.status === 'active'
                          ? 'Active'
                          : p.status === 'grace_period'
                            ? 'Grace Period'
                            : p.status.replace('_', ' ')}
                      </Badge>
                      <h2 className="mt-2 text-[19px] font-bold leading-snug text-ink-primary">
                        {displayPlanName(p.productName)}
                      </h2>
                      <p className="mt-0.5 font-mono text-[12px] text-ink-secondary">
                        Policy No. : {p.policyNumber}
                      </p>
                      <p className="mt-1 text-[12.5px] text-ink-muted">
                        {isMicro
                          ? 'Affordable protection for every worker'
                          : 'Long-term financial security for your family'}
                      </p>
                    </div>
                  </div>

                  {/* Center: Metrics + Health Score Bar */}
                  <div className="flex-1 lg:border-l lg:border-hairline lg:pl-6">
                    <div className="grid grid-cols-3 gap-4">
                      <div>
                        <p className="text-[12px] font-medium text-ink-secondary">
                          {tr('Sum Assured')}
                        </p>
                        <p className="mt-0.5 text-[18px] font-bold tabular-nums text-ink-primary">
                          {formatINR(p.sumAssuredInr)}
                        </p>
                      </div>
                      <div>
                        <p className="text-[12px] font-medium text-ink-secondary">
                          {tr('Policy Term')}
                        </p>
                        <p className="mt-0.5 text-[18px] font-bold tabular-nums text-ink-primary">
                          {termYears} {termYears === 1 ? 'Year' : 'Years'}
                        </p>
                      </div>
                      <div>
                        <p className="text-[12px] font-medium text-ink-secondary">
                          {tr('Next Due Date')}
                        </p>
                        <p className="mt-0.5 inline-flex items-center gap-1.5 text-[15px] font-bold tabular-nums text-[#D95D1E]">
                          <Calendar className="h-4 w-4 text-[#F27024]" strokeWidth={2} />
                          {formatDateNice(p.nextDueDate)}
                        </p>
                      </div>
                    </div>

                    <div
                      className={
                        isHealthy
                          ? 'mt-4 flex flex-wrap items-center gap-2 rounded-xl bg-[#ECF7F0] px-3.5 py-2 text-[13px]'
                          : 'mt-4 flex flex-wrap items-center gap-2 rounded-xl bg-[#FEF4E6] px-3.5 py-2 text-[13px]'
                      }
                    >
                      {isHealthy ? (
                        <CheckCircle2 className="h-4 w-4 text-[#1F6E43]" strokeWidth={2} />
                      ) : (
                        <AlertCircle className="h-4 w-4 text-[#B45309]" strokeWidth={2} />
                      )}
                      <span className="font-medium text-ink-primary">
                        {tr('Policy Health Score')}:{' '}
                        <strong className="tabular-nums">{p.health.score} / 100</strong>
                      </span>
                      <span
                        className={
                          isHealthy
                            ? 'rounded-full bg-[#D8F0DF] px-2.5 py-0.5 text-[11.5px] font-semibold text-[#1F6E43]'
                            : 'rounded-full bg-[#FDE4BF] px-2.5 py-0.5 text-[11.5px] font-semibold text-[#B45309]'
                        }
                      >
                        {healthLabel}
                      </span>
                    </div>
                  </div>

                  {/* Right: 3 Action Buttons */}
                  <div className="relative flex w-full flex-col gap-2 sm:flex-row lg:w-[190px] lg:shrink-0 lg:flex-col">
                    <button
                      type="button"
                      disabled={payingId === p.id}
                      onClick={() => handlePayment(p)}
                      className="inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-full bg-[#F27024] px-4 text-[13px] font-semibold text-white shadow-sm transition-colors hover:bg-[#D95D1E] disabled:opacity-60"
                    >
                      <CreditCard className="h-4 w-4" strokeWidth={1.75} />
                      {payingId === p.id ? '...' : tr('Make Payment')}
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>

                    <button
                      type="button"
                      onClick={() => setSelectedPolicy(p)}
                      className="inline-flex h-9 flex-1 items-center justify-center gap-2 rounded-full border border-hairline bg-white px-4 text-[13px] font-medium text-ink-primary transition-colors hover:bg-[#FDF5ED]"
                    >
                      <Eye className="h-4 w-4 text-ink-secondary" strokeWidth={1.75} />
                      {tr('View Policy')}
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDownloadSummary(p)}
                      className="inline-flex h-9 flex-1 items-center justify-center gap-2 rounded-full border border-hairline bg-white px-4 text-[13px] font-medium text-ink-primary transition-colors hover:bg-[#FDF5ED]"
                    >
                      <Download className="h-4 w-4 text-ink-secondary" strokeWidth={1.75} />
                      {tr('Download PDF')}
                    </button>

                    <button
                      type="button"
                      onClick={() => setSelectedPolicy(p)}
                      aria-label="More policy details"
                      className="hidden text-ink-muted hover:text-ink-primary lg:absolute lg:-right-2 lg:-top-3 lg:block"
                    >
                      <MoreVertical className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Bottom 3-Column Row: Quick Actions | Important Reminders | AI Help Card */}
        <div className="grid gap-5 lg:grid-cols-12">
          {/* Quick Actions */}
          <Card className="p-5 lg:col-span-4">
            <div className="flex items-center gap-2">
              <Lightbulb className="h-4 w-4 text-[#F27024]" strokeWidth={2} />
              <h2 className="text-[16px] font-bold text-ink-primary">{tr('Quick Actions')}</h2>
            </div>

            <div className="mt-4 grid grid-cols-4 gap-2 text-center">
              {[
                {
                  href: '/customer/explore',
                  label: 'Explore Insurance',
                  icon: Umbrella,
                  cls: 'bg-[#EBF3FE] text-[#2563EB]',
                },
                {
                  href: '/customer/verify-agent',
                  label: 'Verify Agent',
                  icon: ShieldCheck,
                  cls: 'bg-[#E8F5EC] text-[#1F6E43]',
                },
                {
                  href: '/customer/claims',
                  label: 'Start a Claim',
                  icon: FilePlus2,
                  cls: 'bg-[#FDF0E6] text-[#F27024]',
                },
                {
                  href: '/customer/health',
                  label: 'Check Policy Health',
                  icon: HeartPulse,
                  cls: 'bg-[#FDECE6] text-[#EA580C]',
                },
              ].map((item) => (
                <Link
                  key={item.label}
                  href={item.href}
                  className="group flex flex-col items-center gap-2 rounded-xl p-1.5 transition-colors hover:bg-[#FDF8F4]"
                >
                  <span
                    className={`flex h-11 w-11 items-center justify-center rounded-full ${item.cls}`}
                  >
                    <item.icon className="h-5 w-5" strokeWidth={1.9} />
                  </span>
                  <span className="text-[11.5px] font-semibold leading-tight text-ink-primary">
                    {item.label}
                  </span>
                </Link>
              ))}
            </div>
          </Card>

          {/* Important Reminders */}
          <Card className="p-5 lg:col-span-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Bell className="h-4 w-4 text-[#F27024]" strokeWidth={2} />
                <h2 className="text-[16px] font-bold text-ink-primary">
                  {tr('Important Reminders')}
                </h2>
              </div>
              <Link
                href="/customer/health"
                className="inline-flex items-center gap-1 text-[12.5px] font-semibold text-[#F27024] hover:underline"
              >
                {tr('View All')} <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="mt-4 space-y-3.5">
              {nextPolicy && (
                <div className="flex items-start gap-2.5 text-[13px]">
                  <span className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full bg-[#F27024]" />
                  <div>
                    <p className="font-semibold text-ink-primary">
                      Your next premium is due on {formatDateNice(nextPolicy.nextDueDate)}
                    </p>
                    <p className="text-[12px] text-ink-secondary">
                      Keep your policy active and avoid lapse.
                    </p>
                  </div>
                </div>
              )}

              {latestClaim && (
                <div className="flex items-start gap-2.5 text-[13px]">
                  <span className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full bg-[#1F6E43]" />
                  <div>
                    <p className="font-semibold text-ink-primary">
                      Claim {latestClaim.claimRef} is{' '}
                      {latestClaim.status.replace(/_/g, ' ')}
                    </p>
                    <p className="text-[12px] text-ink-secondary">
                      {latestClaim.createdAt
                        ? `Last updated: ${formatDateNice(latestClaim.createdAt)}`
                        : 'Awaiting officer verification'}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </Card>

          {/* Need Help? AI Assistant Card */}
          <div
            className="relative flex items-center justify-between overflow-hidden rounded-2xl border border-[#F3CEBA] p-5 shadow-card lg:col-span-4"
            style={{
              background: 'linear-gradient(135deg, #FFF7EF 0%, #FDECE0 100%)',
            }}
          >
            <div className="relative z-10 max-w-[62%]">
              <h2 className="text-[20px] font-bold leading-tight text-ink-primary">
                {tr('Need Help?')}
              </h2>
              <p className="mt-0.5 text-[13.5px] font-semibold text-ink-primary">
                {tr('Talk to our AI Assistant')}
              </p>
              <p className="mt-1.5 text-[12px] leading-snug text-ink-secondary">
                Get instant answers in Hindi, Gujarati or English.
              </p>
              <Link
                href="/customer/understand"
                className="mt-4 inline-flex h-9 items-center gap-1.5 rounded-full bg-[#F27024] px-4 text-[13px] font-semibold text-white shadow-sm transition-colors hover:bg-[#D95D1E]"
              >
                {tr('Chat Now')} <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <img
              src="/images/ai-assistant-bot.jpg"
              alt="SurakshaSetu AI Assistant"
              className="h-32 w-32 shrink-0 object-contain mix-blend-multiply [mask-image:radial-gradient(closest-side,black_70%,transparent_100%)]"
            />
          </div>
        </div>
      </div>

      {/* Policy Details Modal */}
      {selectedPolicy && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-mono text-[12px] text-ink-muted">
                  {selectedPolicy.policyNumber}
                </p>
                <h3 className="text-[20px] font-bold text-ink-primary">
                  {displayPlanName(selectedPolicy.productName)}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedPolicy(null)}
                className="rounded-lg p-1 text-ink-muted hover:bg-surface-secondary"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <dl className="mt-4 grid grid-cols-2 gap-3 rounded-xl bg-[#FDF8F4] p-4 text-[13px]">
              <div>
                <dt className="text-ink-muted">Sum Assured</dt>
                <dd className="font-bold tabular-nums text-ink-primary">
                  {formatINR(selectedPolicy.sumAssuredInr)}
                </dd>
              </div>
              <div>
                <dt className="text-ink-muted">Premium</dt>
                <dd className="font-bold tabular-nums text-ink-primary">
                  {formatINR(selectedPolicy.premiumAmountInr)} / {selectedPolicy.paymentFrequency}
                </dd>
              </div>
              <div>
                <dt className="text-ink-muted">Start / Expiry</dt>
                <dd className="font-medium tabular-nums text-ink-primary">
                  {formatDateNice(selectedPolicy.startDate)} – {formatDateNice(selectedPolicy.expiryDate)}
                </dd>
              </div>
              <div>
                <dt className="text-ink-muted">Nominee</dt>
                <dd className="font-medium text-ink-primary">
                  {selectedPolicy.nominee
                    ? `${selectedPolicy.nominee.fullName} (${selectedPolicy.nominee.relationship})`
                    : 'Not recorded'}
                </dd>
              </div>
            </dl>

            <div className="mt-4 space-y-2">
              <p className="text-[13px] font-semibold text-ink-primary">
                Health Score Breakdown ({selectedPolicy.health.score}/100)
              </p>
              {selectedPolicy.health.factors.map((f) => (
                <div
                  key={f.key}
                  className="flex items-center justify-between rounded-lg border border-hairline px-3 py-2 text-[12.5px]"
                >
                  <span className="text-ink-primary">{f.label}</span>
                  <span className="font-semibold tabular-nums text-ink-secondary">
                    {f.score} / {f.maxScore}
                  </span>
                </div>
              ))}
              <p className="text-[11.5px] text-ink-muted">
                {selectedPolicy.health.disclaimer}
              </p>
            </div>

            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => handleDownloadSummary(selectedPolicy)}
                className="rounded-full border border-hairline px-4 py-2 text-[13px] font-medium text-ink-primary hover:bg-[#FDF5ED]"
              >
                Download Summary
              </button>
              <button
                type="button"
                onClick={() => setSelectedPolicy(null)}
                className="rounded-full bg-[#F27024] px-5 py-2 text-[13px] font-semibold text-white hover:bg-[#D95D1E]"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </PortalShell>
  );
}

