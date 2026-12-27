'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Umbrella,
  HeartPulse,
  Calendar,
  ShieldCheck,
  ArrowRight,
  ChevronRight,
  FileText,
  Clock,
  Check,
  Mic,
  Send,
  PlusCircle,
  Bot,
} from 'lucide-react';
import { PortalShell } from '@/components/layout/PortalShell';
import { CUSTOMER_NAV } from '@/components/layout/customer-nav';
import { SurakshaSetuLogo } from '@/components/brand/SurakshaSetuLogo';
import { Badge, Card } from '@/components/ui/primitives';
import { apiFetch, getSessionUser, SessionUser } from '@/lib/api';
import { LANG_OPTIONS, Lang, useLanguage } from '@/lib/language';
import { formatINR } from '@/lib/utils';

interface PolicyItem {
  id: string;
  policyNumber: string;
  productName: string;
  sumAssuredInr: number;
  premiumAmountInr: number;
  status: string;
  nextDueDate: string;
  health: {
    score: number;
    status: string;
  };
}

interface ClaimItem {
  id: string;
  claimRef: string;
  policyNumber: string;
  status: string;
  submittedAt?: string;
  history: { status: string; note: string; timestamp: string }[];
}

export default function CustomerOverviewPage() {
  const [policies, setPolicies] = useState<PolicyItem[]>([]);
  const [claims, setClaims] = useState<ClaimItem[]>([]);
  const [user, setUser] = useState<SessionUser | null>(null);
  const [error, setError] = useState('');
  const { lang: aiLang, setLang: setAiLang, t, tr } = useLanguage();
  const [aiInput, setAiInput] = useState('');
  const [aiBubble, setAiBubble] = useState(t.ai.quickBubble);

  useEffect(() => {
    setAiBubble(t.ai.quickBubble);
  }, [aiLang, t.ai.quickBubble]);

  useEffect(() => {
    setUser(getSessionUser());
    Promise.all([
      apiFetch<PolicyItem[]>('/policies'),
      apiFetch<ClaimItem[]>('/claims'),
    ])
      .then(([p, c]) => {
        setPolicies(p);
        setClaims(c);
      })
      .catch((err: Error) => setError(err.message));
  }, []);

  async function handleQuickAi(e: React.FormEvent) {
    e.preventDefault();
    if (!aiInput.trim()) return;
    const text = aiInput.trim();
    setAiInput('');
    try {
      const res = await apiFetch<{ reply: string }>('/ai/chat', {
        method: 'POST',
        body: JSON.stringify({ message: text, language: aiLang }),
      });
      setAiBubble(res.reply);
    } catch (err) {
      setAiBubble(`Could not reach AI Saathi (${(err as Error).message}).`);
    }
  }

  const totalCoverage = policies.reduce((acc, p) => acc + p.sumAssuredInr, 0);
  const avgHealth =
    policies.length > 0
      ? Math.round(
          policies.reduce((acc, p) => acc + p.health.score, 0) / policies.length,
        )
      : 0;
  const nextPolicy = policies[0];
  const primaryClaim = claims[0];
  const claimStepIdx =
    primaryClaim?.status === 'settled'
      ? 3
      : primaryClaim?.status === 'additional_info_required'
        ? 2
        : primaryClaim?.status === 'under_review'
          ? 1
          : 0;

  return (
    <PortalShell portalName="Customer Portal" navItems={CUSTOMER_NAV}>
      <div className="space-y-5">
        {error && (
          <Card className="border-status-warning bg-status-warningBg py-3 text-[13px] text-status-warning">
            Please <Link href="/login" className="font-semibold underline">sign in</Link> with a demo Customer account to load live policy records ({error}).
          </Card>
        )}

        {/* Hero Welcome Banner */}
        <div
          className="relative overflow-hidden rounded-2xl border border-hairline shadow-card"
          style={{
            background: 'linear-gradient(90deg, #FDF8F4 0%, #FFFFFF 45%, #F8E8D8 100%)',
          }}
        >
          <div className="grid items-center md:grid-cols-12">
            <div className="relative h-40 overflow-hidden md:col-span-4 md:h-44">
              <img
                src="/images/login-family.jpg"
                alt="Protected family"
                className="h-full w-full object-cover object-center [mask-image:linear-gradient(90deg,black_65%,transparent_100%)]"
              />
            </div>

            <div className="px-5 py-4 md:col-span-5">
              <h1 className="text-[24px] font-bold leading-tight text-ink-primary sm:text-[28px]">
                {tr('Welcome Back,')}
                <span className="block">{user ? `${user.fullName}!` : 'Family Member!'}</span>
              </h1>
              <p className="mt-1 text-[14px] text-ink-secondary">
                {tr("Your family's protection is our priority")}
              </p>
              <svg viewBox="0 0 180 10" className="mt-1 h-2.5 w-36" fill="none">
                <path
                  d="M2 7C48 2 115 1 176 5"
                  stroke="#F27024"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
              </svg>
            </div>

            <div className="hidden flex-col items-center justify-center px-4 text-center md:col-span-3 md:flex">
              <SurakshaSetuLogo />
              <p className="mt-2 text-[12px] font-semibold text-ink-primary">
                {tr('Together for')}
                <br />
                {tr('a Secure Tomorrow')}
              </p>
            </div>
          </div>
        </div>

        {/* 4 KPI Summary Cards */}
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <Link
            href="/customer/health"
            className="flex items-center justify-between rounded-2xl border border-hairline bg-white p-4 shadow-card transition-shadow hover:shadow-elevated"
          >
            <div className="flex items-center gap-3.5">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#FDF0E6] text-[#F27024]">
                <Umbrella className="h-6 w-6" strokeWidth={1.75} />
              </div>
              <div>
                <p className="text-[12px] font-medium text-ink-secondary">
                  {tr('Total Active Coverage')}
                </p>
                <p className="text-[22px] font-bold tracking-tight tabular-nums text-ink-primary">
                  {formatINR(totalCoverage)}
                </p>
                <p className="text-[11.5px] text-ink-muted">
                  Across {policies.length} Policies
                </p>
              </div>
            </div>
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#FDF0E6] text-[#F27024]">
              <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </Link>

          <Link
            href="/customer/health"
            className="flex items-center justify-between rounded-2xl border border-hairline bg-white p-4 shadow-card transition-shadow hover:shadow-elevated"
          >
            <div className="flex items-center gap-3.5">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#E8F5EC] text-[#1F6E43]">
                <HeartPulse className="h-6 w-6" strokeWidth={1.75} />
              </div>
              <div>
                <p className="text-[12px] font-medium text-ink-secondary">
                  {tr('Policy Health Score')}
                </p>
                <p className="text-[22px] font-bold tracking-tight tabular-nums text-ink-primary">
                  {avgHealth} <span className="text-[13px] font-normal text-ink-muted">/ 100</span>
                </p>
                <Badge variant={avgHealth >= 80 ? 'success' : 'warning'} className="mt-0.5 px-2 py-0 text-[11px]">
                  {avgHealth >= 80 ? 'Healthy ↑' : 'Attention'}
                </Badge>
              </div>
            </div>
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#E8F5EC] text-[#1F6E43]">
              <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </Link>

          <Link
            href="/customer/health"
            className="flex items-center justify-between rounded-2xl border border-hairline bg-white p-4 shadow-card transition-shadow hover:shadow-elevated"
          >
            <div className="flex items-center gap-3.5">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#EBF3FE] text-[#2563EB]">
                <Calendar className="h-6 w-6" strokeWidth={1.75} />
              </div>
              <div>
                <p className="text-[12px] font-medium text-ink-secondary">
                  {tr('Next Premium Due')}
                </p>
                <p className="text-[19px] font-bold tracking-tight tabular-nums text-ink-primary">
                  {nextPolicy ? nextPolicy.nextDueDate : '—'}
                </p>
                <p className="text-[11px] text-ink-muted">
                  {nextPolicy
                    ? `${formatINR(nextPolicy.premiumAmountInr)} (${nextPolicy.policyNumber})`
                    : 'No upcoming dues'}
                </p>
              </div>
            </div>
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#EBF3FE] text-[#2563EB]">
              <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </Link>

          <Link
            href="/customer/explore"
            className="flex items-center justify-between rounded-2xl border border-hairline bg-white p-4 shadow-card transition-shadow hover:shadow-elevated"
          >
            <div className="flex items-center gap-3.5">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#F3EEFE] text-[#7C3AED]">
                <ShieldCheck className="h-6 w-6" strokeWidth={1.75} />
              </div>
              <div>
                <p className="text-[12px] font-medium text-ink-secondary">
                  {tr('Family Protection')}
                </p>
                <p className="text-[14px] font-bold leading-snug text-ink-primary">
                  {tr('Secure for')}
                  <br />
                  {tr('Your Loved Ones')}
                </p>
              </div>
            </div>
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#F3EEFE] text-[#7C3AED]">
              <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </Link>
        </div>

        {/* Bottom 3-Column Bento Grid: My Policies | Claim Status | Ask SurakshaSetu */}
        <div className="grid gap-5 lg:grid-cols-12">
          {/* My Policies */}
          <Card className="flex flex-col justify-between p-5 lg:col-span-5">
            <div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <FileText className="h-4 w-4 text-[#F27024]" strokeWidth={1.75} />
                  <h2 className="text-[16px] font-bold text-ink-primary">{tr('My Policies')}</h2>
                </div>
                <Link
                  href="/customer/policies"
                  className="inline-flex items-center gap-1 text-[12.5px] font-semibold text-[#F27024] hover:underline"
                >
                  {tr('View All Policies')} <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              <div className="mt-4 space-y-3">
                {policies.map((p) => (
                  <div
                    key={p.id}
                    className="rounded-xl border border-hairline bg-[#FCFBF9] p-3.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#FDF0E6] text-[#F27024]">
                          <ShieldCheck className="h-5 w-5" strokeWidth={1.75} />
                        </div>
                        <div>
                          <p className="text-[14px] font-bold text-ink-primary">
                            {p.productName}
                          </p>
                          <p className="font-mono text-[11.5px] text-ink-muted">
                            {p.policyNumber}
                          </p>
                        </div>
                      </div>
                      <Badge
                        variant={p.status === 'active' ? 'success' : 'saffron'}
                        className="shrink-0 text-[11px]"
                      >
                        {p.status === 'active' ? tr('Active') : tr('Grace Period')}
                      </Badge>
                    </div>

                    <div className="mt-3 flex items-center justify-between border-t border-hairline pt-2.5 text-[12px]">
                      <div>
                        <span className="block text-ink-muted">{tr('Sum Assured')}</span>
                        <span className="font-bold tabular-nums text-ink-primary">
                          {formatINR(p.sumAssuredInr)}
                        </span>
                      </div>
                      <div>
                        <span className="block text-ink-muted">{tr('Premium')}</span>
                        <span className="font-bold tabular-nums text-ink-primary">
                          {formatINR(p.premiumAmountInr)}/mo
                        </span>
                      </div>
                      <div>
                        <span className="block text-ink-muted">{tr('Next Due')}</span>
                        <span className="font-bold tabular-nums text-ink-primary">
                          {p.nextDueDate}
                        </span>
                      </div>
                      <Link
                        href="/customer/policies"
                        className="flex h-6 w-6 items-center justify-center rounded-full border border-hairline bg-white text-ink-secondary hover:text-[#F27024]"
                      >
                        <ChevronRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <Link
              href="/customer/explore"
              className="mt-4 flex h-10 items-center justify-center gap-2 rounded-full bg-[#FDF0E6] text-[13px] font-semibold text-[#D95D1E] transition-colors hover:bg-[#FDE4D2]"
            >
              <PlusCircle className="h-4 w-4" />
              {tr('Explore More Insurance Options')}
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </Card>

          {/* Claim Status */}
          <Card className="flex flex-col justify-between p-5 lg:col-span-4">
            <div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <FileText className="h-4 w-4 text-[#F27024]" strokeWidth={1.75} />
                  <h2 className="text-[16px] font-bold text-ink-primary">{tr('Claim Status')}</h2>
                </div>
                <Link
                  href="/customer/claims"
                  className="inline-flex items-center gap-1 text-[12.5px] font-semibold text-[#F27024] hover:underline"
                >
                  {tr('Start a Claim')} <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              {/* 4-Step Progress Stepper */}
              <div className="mt-5 grid grid-cols-4 gap-1 text-center">
                {['Submitted', 'Under Review', 'Additional Info', 'Settled'].map(
                  (step, idx) => {
                    const done = idx <= claimStepIdx;
                    return (
                      <div key={step} className="flex flex-col items-center">
                        <div
                          className={
                            done
                              ? 'flex h-6 w-6 items-center justify-center rounded-full bg-[#F27024] text-white'
                              : 'flex h-6 w-6 items-center justify-center rounded-full bg-surface-subtle text-ink-muted'
                          }
                        >
                          <Check className="h-3.5 w-3.5" strokeWidth={2.5} />
                        </div>
                        <span
                          className={
                            done
                              ? 'mt-1.5 text-[11px] font-semibold text-ink-primary'
                              : 'mt-1.5 text-[11px] text-ink-muted'
                          }
                        >
                          {tr(step)}
                        </span>
                      </div>
                    );
                  },
                )}
              </div>

              {primaryClaim ? (
                <>
                  <div className="mt-5 flex items-center justify-between gap-2 rounded-xl border border-[#F3CEBA] bg-[#FDF5ED] p-3">
                    <div className="flex items-center gap-2.5">
                      <Clock className="h-5 w-5 shrink-0 text-[#F27024]" strokeWidth={1.75} />
                      <div>
                        <p className="text-[11px] text-ink-secondary">{tr('Claim Reference No.')}</p>
                        <p className="font-mono text-[13px] font-bold text-ink-primary">
                          {primaryClaim.claimRef}
                        </p>
                      </div>
                    </div>
                    <Link
                      href="/customer/claims"
                      className="inline-flex items-center gap-1 rounded-full border border-[#F27024] bg-white px-3 py-1 text-[12px] font-semibold text-[#D95D1E] hover:bg-[#FDF0E6]"
                    >
                      {tr('Track Claim')} <ArrowRight className="h-3 w-3" />
                    </Link>
                  </div>

                  <div className="mt-4">
                    <p className="text-[12.5px] font-bold text-ink-primary">{tr('Latest Update')}</p>
                    <p className="mt-1 flex items-start gap-2 text-[12px] text-ink-secondary">
                      <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#F27024]" />
                      <span>
                        {primaryClaim.history[primaryClaim.history.length - 1]?.note ||
                          'Claim submitted and awaiting human review.'}
                      </span>
                    </p>
                  </div>
                </>
              ) : (
                <p className="mt-6 text-[13px] text-ink-secondary">
                  No active claims. Upload a death certificate photo anytime to start a guided claim.
                </p>
              )}
            </div>
          </Card>

          {/* Ask SurakshaSetu AI Saathi Widget */}
          <div
            className="flex flex-col justify-between rounded-2xl border border-[#F3CEBA] p-5 shadow-card lg:col-span-3"
            style={{
              background: 'linear-gradient(180deg, #FFF9F4 0%, #FDECE0 100%)',
            }}
          >
            <div>
              <h2 className="text-center text-[17px] font-bold text-ink-primary">
                {tr('Ask SurakshaSetu')}
              </h2>
              <p className="text-center text-[12px] font-medium text-ink-secondary">
                {tr('Your AI Insurance Saathi')}
              </p>

              <div className="mt-4 flex items-center justify-center gap-3">
                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-white text-[#F27024] shadow-sm">
                  <Bot className="h-9 w-9" strokeWidth={1.6} />
                </div>
                <div className="rounded-2xl border border-hairline bg-white px-3 py-2 text-[12px] font-medium text-ink-primary shadow-sm">
                  {aiBubble}
                </div>
              </div>
            </div>

            <div className="mt-4 space-y-2.5">
              <Link
                href="/customer/understand"
                className="flex h-10 w-full items-center justify-center gap-2 rounded-full bg-[#F27024] text-[13.5px] font-semibold text-white shadow-sm hover:bg-[#D95D1E]"
              >
                <Mic className="h-4 w-4" strokeWidth={2} />
                {t.ai.speakNow}
              </Link>

              <form onSubmit={handleQuickAi} className="relative">
                <input
                  value={aiInput}
                  onChange={(e) => setAiInput(e.target.value)}
                  placeholder={tr('or Type a Message...')}
                  className="h-10 w-full rounded-full border border-hairline bg-white pl-4 pr-10 text-[12.5px] text-ink-primary placeholder:text-ink-muted focus:border-[#F27024] focus:outline-none"
                />
                <button
                  type="submit"
                  aria-label="Send message"
                  className="absolute right-2 top-2 flex h-6 w-6 items-center justify-center rounded-full text-[#F27024] hover:bg-[#FDF0E6]"
                >
                  <Send className="h-3.5 w-3.5" />
                </button>
              </form>

              <select
                aria-label="AI Language"
                value={aiLang}
                onChange={(e) => setAiLang(e.target.value as Lang)}
                className="h-9 w-full rounded-full border border-hairline bg-white px-3 text-[12px] font-medium text-ink-primary outline-none"
              >
                {LANG_OPTIONS.map((o) => (
                  <option key={o.code} value={o.code}>
                    {o.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </div>
    </PortalShell>
  );
}
