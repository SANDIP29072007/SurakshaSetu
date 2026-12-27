'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  HeartPulse,
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  ArrowRight,
  CreditCard,
  SlidersHorizontal,
  LifeBuoy,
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

interface PolicyHealthItem {
  id: string;
  policyNumber: string;
  productName: string;
  premiumAmountInr: number;
  status: string;
  nextDueDate: string;
  daysToNextDue: number;
  health: {
    score: number;
    status: string;
    factors: HealthFactor[];
    disclaimer: string;
  };
}

function ScoreRing({ score, size = 84 }: { score: number; size?: number }) {
  const stroke = size >= 96 ? 10 : 7;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const pct = Math.max(0, Math.min(100, score));
  const dash = (pct / 100) * c;
  const color = pct >= 80 ? '#1F6E43' : pct >= 50 ? '#D95D1E' : '#B91C1C';

  return (
    <div className="relative inline-flex shrink-0 items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#F3EFE9" strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={`${dash} ${c}`}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span
          className="font-bold leading-none tabular-nums text-ink-primary"
          style={{ fontSize: size >= 96 ? 26 : 20 }}
        >
          {score}
        </span>
        <span className="text-[10.5px] font-medium text-ink-muted">/ 100</span>
      </div>
    </div>
  );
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

function displayPlanName(name: string): string {
  return name.replace(/\s+Illustration$/i, ' Plan');
}

export default function PolicyHealthPage() {
  const { tr } = useLanguage();
  const [policies, setPolicies] = useState<PolicyHealthItem[]>([]);
  const [payingId, setPayingId] = useState<string | null>(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  async function loadData() {
    const p = await apiFetch<PolicyHealthItem[]>('/policies');
    setPolicies(p);
  }

  useEffect(() => {
    loadData().catch((err: Error) => setError(err.message));
  }, []);

  async function handleSandboxPay(id: string) {
    setError('');
    setMessage('');
    setPayingId(id);
    try {
      const res = await apiFetch<{ receipt: { gatewayRef: string } }>(
        `/policies/${id}/pay-sandbox`,
        { method: 'POST' },
      );
      setMessage(`Sandbox payment recorded (${res.receipt.gatewayRef}). Score updated.`);
      await loadData();
    } catch (err) {
      setError(`Payment failed: ${(err as Error).message}`);
    } finally {
      setPayingId(null);
    }
  }

  const avgScore =
    policies.length > 0
      ? Math.round(policies.reduce((acc, p) => acc + p.health.score, 0) / policies.length)
      : 0;
  const healthyCount = policies.filter((p) => p.health.status === 'healthy').length;
  const riskCount = policies.length - healthyCount;

  return (
    <PortalShell portalName="Customer Portal" navItems={CUSTOMER_NAV}>
      <div className="space-y-5">
        {error && (
          <Card className="border-status-warning bg-status-warningBg py-3 text-[13px] text-status-warning">
            Please <Link href="/login" className="font-semibold underline">sign in</Link> with a demo Customer account to inspect policy health ({error}).
          </Card>
        )}

        {message && (
          <Card className="border-status-success bg-status-successBg py-3 text-[13.5px] font-medium text-status-success">
            {message}
          </Card>
        )}

        {/* Hero Banner */}
        <div
          className="relative overflow-hidden rounded-2xl border border-hairline shadow-card"
          style={{
            background: 'linear-gradient(90deg, #FFFFFF 0%, #FDF8F4 55%, #FCEBD8 100%)',
          }}
        >
          <div className="grid items-center gap-4 md:grid-cols-12">
            <div className="px-6 py-6 md:col-span-8">
              <div className="inline-flex items-center gap-2 rounded-full bg-[#E8F5EC] px-3 py-1 text-[12px] font-semibold text-[#1F6E43]">
                <HeartPulse className="h-4 w-4" strokeWidth={2} />
                Bharosa — Policy Health Monitor
              </div>
              <h1 className="mt-3 text-[28px] font-bold leading-tight tracking-tight text-ink-primary sm:text-[34px]">
                {tr('Policy Health Score')}
              </h1>
              <p className="mt-1 text-[14.5px] text-ink-secondary">
                Transparent 0–100 tracking indicator across payments, documents, and nominees. Not a credit score or coverage guarantee.
              </p>

              <div className="mt-5 flex flex-wrap items-center gap-5 text-[12.5px] font-medium text-ink-primary">
                <span className="inline-flex items-center gap-2">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#FDF0E6] text-[#F27024]">
                    <SlidersHorizontal className="h-4 w-4" strokeWidth={2} />
                  </span>
                  <span>
                    Transparent
                    <br />
                    Factor Weights
                  </span>
                </span>
                <span className="hidden h-7 w-px bg-hairline sm:block" />
                <span className="inline-flex items-center gap-2">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#FEF4E6] text-[#B45309]">
                    <AlertTriangle className="h-4 w-4" strokeWidth={2} />
                  </span>
                  <span>
                    Lapse-Risk
                    <br />
                    Warnings
                  </span>
                </span>
                <span className="hidden h-7 w-px bg-hairline sm:block" />
                <span className="inline-flex items-center gap-2">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#E8F5EC] text-[#1F6E43]">
                    <LifeBuoy className="h-4 w-4" strokeWidth={2} />
                  </span>
                  <span>
                    Revival
                    <br />
                    Guidance
                  </span>
                </span>
              </div>
            </div>

            <div className="hidden items-center justify-center md:col-span-4 md:flex">
              <div className="flex flex-col items-center rounded-3xl border border-[#F3CEBA] bg-white px-7 py-4 shadow-elevated">
                <ScoreRing score={avgScore} size={104} />
                <span className="mt-2 text-[12px] font-semibold text-ink-secondary">
                  Average Score
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* 3 KPI Summary Cards */}
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="flex items-center gap-3.5 rounded-2xl border border-hairline bg-white p-4 shadow-card">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#FDF0E6] text-[#F27024]">
              <HeartPulse className="h-6 w-6" strokeWidth={1.9} />
            </div>
            <div>
              <p className="text-[12.5px] font-medium text-ink-secondary">
                {tr('Average Health Score')}
              </p>
              <p className="text-[24px] font-bold leading-tight tracking-tight tabular-nums text-ink-primary">
                {avgScore} <span className="text-[14px] font-normal text-ink-muted">/ 100</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3.5 rounded-2xl border border-hairline bg-white p-4 shadow-card">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#E8F5EC] text-[#1F6E43]">
              <CheckCircle2 className="h-6 w-6" strokeWidth={1.9} />
            </div>
            <div>
              <p className="text-[12.5px] font-medium text-ink-secondary">
                {tr('Healthy Policies')}
              </p>
              <p className="text-[24px] font-bold leading-tight tracking-tight tabular-nums text-ink-primary">
                {healthyCount}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3.5 rounded-2xl border border-hairline bg-white p-4 shadow-card">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#FEF4E6] text-[#B45309]">
              <AlertTriangle className="h-6 w-6" strokeWidth={1.9} />
            </div>
            <div>
              <p className="text-[12.5px] font-medium text-ink-secondary">
                {tr('Attention / At Risk')}
              </p>
              <p className="text-[24px] font-bold leading-tight tracking-tight tabular-nums text-ink-primary">
                {riskCount}
              </p>
            </div>
          </div>
        </div>

        {/* Per-Policy Factor Breakdown */}
        <div className="space-y-4">
          {policies.map((p) => (
            <Card key={p.id} className="p-6">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-hairline pb-4">
                <div className="flex items-center gap-4">
                  <ScoreRing score={p.health.score} size={76} />
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-[19px] font-bold text-ink-primary">
                        {displayPlanName(p.productName)}
                      </h2>
                      <Badge
                        variant={
                          p.health.status === 'healthy'
                            ? 'success'
                            : p.health.status === 'attention_required'
                              ? 'warning'
                              : 'danger'
                        }
                      >
                        {p.health.status.replace('_', ' ')}
                      </Badge>
                    </div>
                    <p className="mt-0.5 font-mono text-[12px] text-ink-muted">
                      {p.policyNumber}
                    </p>
                    <p className="mt-1 text-[13px] text-ink-secondary">
                      Next due: <span className="font-semibold tabular-nums">{formatDateNice(p.nextDueDate)}</span> ·{' '}
                      <span className="font-semibold tabular-nums">{formatINR(p.premiumAmountInr)}</span>
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  {p.status !== 'active' ? (
                    <button
                      type="button"
                      disabled={payingId === p.id}
                      onClick={() => handleSandboxPay(p.id)}
                      className="inline-flex h-10 items-center gap-2 rounded-full bg-[#F27024] px-5 text-[13px] font-semibold text-white shadow-sm transition-colors hover:bg-[#D95D1E] disabled:opacity-60"
                    >
                      <CreditCard className="h-4 w-4" strokeWidth={1.9} />
                      {payingId === p.id ? '...' : tr('Pay Sandbox Premium')}
                    </button>
                  ) : (
                    <Link
                      href="/customer/payments"
                      className="inline-flex h-10 items-center gap-1.5 rounded-full border border-hairline bg-white px-4 text-[13px] font-medium text-ink-primary hover:bg-[#FDF5ED]"
                    >
                      {tr('Payment Schedule')} <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  )}
                </div>
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {p.health.factors.map((f) => {
                  const pct = f.maxScore > 0 ? Math.round((f.score / f.maxScore) * 100) : 0;
                  const barColor =
                    pct >= 80 ? 'bg-[#1F6E43]' : pct >= 50 ? 'bg-[#F27024]' : 'bg-[#B91C1C]';
                  return (
                    <div
                      key={f.key}
                      className="rounded-xl border border-hairline bg-[#FCFBF9] p-3.5"
                    >
                      <div className="flex items-center justify-between gap-2 text-[13px]">
                        <span className="font-semibold text-ink-primary">{f.label}</span>
                        <span className="shrink-0 font-bold tabular-nums text-ink-primary">
                          {f.score}/{f.maxScore}
                        </span>
                      </div>
                      <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-surface-subtle">
                        <div
                          className={`h-full rounded-full ${barColor}`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <p className="mt-1.5 text-[12px] text-ink-muted">{f.detail}</p>
                    </div>
                  );
                })}
              </div>

              <p className="mt-4 flex items-center gap-1.5 text-[12px] text-ink-muted">
                <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
                {p.health.disclaimer}
              </p>
            </Card>
          ))}
        </div>
      </div>
    </PortalShell>
  );
}
