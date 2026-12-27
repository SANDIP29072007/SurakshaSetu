'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ShieldCheck,
  Zap,
  Lock,
  Wallet,
  Star,
  Crown,
  Briefcase,
  CheckCircle2,
  ArrowRight,
  Hourglass,
  Heart,
  Umbrella,
  Users,
  Bike,
  X,
} from 'lucide-react';
import { PortalShell } from '@/components/layout/PortalShell';
import { CUSTOMER_NAV } from '@/components/layout/customer-nav';
import { Badge, Button, Card, Input } from '@/components/ui/primitives';
import { apiFetch } from '@/lib/api';
import { useLanguage } from '@/lib/language';
import { formatINR, cn } from '@/lib/utils';

interface Product {
  id: string;
  code: string;
  name: string;
  category: string;
  description: string;
  minMonthlyPremiumInr: number;
  minSumAssuredInr: number;
  maxSumAssuredInr: number;
  policyTermYears: number;
  gracePeriodDays: number;
  paymentFrequencies: string[];
  exclusions: string[];
  eligibleForBudget: boolean;
}

const CATEGORIES = [
  { id: 'all', label: 'Life Insurance', icon: ShieldCheck },
  { id: 'term', label: 'Term Insurance', icon: Hourglass },
  { id: 'micro_term', label: 'Micro Insurance', icon: Heart },
  { id: 'accident', label: 'Accident Riders', icon: Briefcase },
  { id: 'family', label: 'Family Protection', icon: Users },
];

function shortName(name: string): string {
  return name.replace(/\s+Illustration$/i, '');
}

function getCardMeta(category: string) {
  if (category === 'micro_term') {
    return {
      badge: 'Best for Families',
      badgeCls: 'bg-[#E8F5EC] text-[#1F6E43]',
      badgeIcon: Star,
      tagline: 'Simple plan. Strong protection.',
      visualBg: 'bg-[#EFF6FF] text-[#2563EB]',
      VisualIcon: Umbrella,
    };
  }
  if (category === 'term') {
    return {
      badge: 'Most Popular',
      badgeCls: 'bg-[#FDF0E6] text-[#D95D1E]',
      badgeIcon: Crown,
      tagline: 'Comprehensive family protection.',
      visualBg: 'bg-[#EFF6FF] text-[#0284C7]',
      VisualIcon: ShieldCheck,
    };
  }
  return {
    badge: 'For Gig Workers',
    badgeCls: 'bg-[#E8F5EC] text-[#1F6E43]',
    badgeIcon: Briefcase,
    tagline: 'Small illustration. Targeted cover.',
    visualBg: 'bg-[#FFF3EB] text-[#F27024]',
    VisualIcon: Bike,
  };
}

export default function ExploreInsurancePage() {
  const { tr } = useLanguage();
  const [dailyBudget, setDailyBudget] = useState(5);
  const [activeCategory, setActiveCategory] = useState('all');
  const [products, setProducts] = useState<Product[]>([]);
  const [selected, setSelected] = useState<Product | null>(null);
  const [nomineeName, setNomineeName] = useState('Sunita Devi');
  const [nomineeRelation, setNomineeRelation] = useState('Spouse');
  const [submitting, setSubmitting] = useState(false);
  const [submittedRef, setSubmittedRef] = useState('');
  const [error, setError] = useState('');

  const monthlyBudget = dailyBudget * 30;
  const sliderPct = ((dailyBudget - 2) / (20 - 2)) * 100;

  useEffect(() => {
    apiFetch<Product[]>(`/products?maxMonthlyBudget=${monthlyBudget}`)
      .then(setProducts)
      .catch((err: Error) => setError(err.message));
  }, [monthlyBudget]);

  const filteredProducts = products.filter((p) => {
    if (activeCategory === 'all') return true;
    if (activeCategory === 'family') {
      return p.category === 'term' || p.category === 'micro_term';
    }
    return p.category === activeCategory;
  });

  async function handleApply(e: React.FormEvent) {
    e.preventDefault();
    if (!selected) return;
    setError('');
    setSubmitting(true);
    try {
      const res = await apiFetch<{ application: { applicationRef: string } }>(
        '/products/applications',
        {
          method: 'POST',
          body: JSON.stringify({
            productId: selected.id,
            sumAssuredInr: selected.minSumAssuredInr,
            premiumInr: selected.minMonthlyPremiumInr,
            paymentFrequency: 'monthly',
            nomineeName,
            nomineeRelationship: nomineeRelation,
          }),
        },
      );
      setSubmittedRef(res.application.applicationRef);
      setSelected(null);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <PortalShell portalName="Customer Portal" navItems={CUSTOMER_NAV}>
      <div className="space-y-5">
        {error && (
          <Card className="border-status-danger bg-status-dangerBg py-3 text-[13px] text-status-danger">
            {error}{' '}
            <Link href="/login" className="font-semibold underline">
              Sign in
            </Link>{' '}
            if submitting an application.
          </Card>
        )}

        {submittedRef && (
          <Card className="border-status-success bg-status-successBg py-3 text-[13.5px] text-status-success">
            Demo application submitted:{' '}
            <span className="font-mono font-semibold">{submittedRef}</span> (Sandbox mode — no actual policy issued).
          </Card>
        )}

        {/* Hero Banner */}
        <div
          className="relative overflow-hidden rounded-2xl border border-hairline shadow-card"
          style={{
            background: 'linear-gradient(90deg, #FFFFFF 0%, #FDF8F4 52%, #FCEBD8 100%)',
          }}
        >
          <div className="grid items-center gap-4 md:grid-cols-12">
            <div className="px-6 py-6 md:col-span-7">
              <h1 className="text-[30px] font-bold leading-tight tracking-tight text-ink-primary sm:text-[34px]">
                {tr('Explore Insurance')}
              </h1>
              <p className="mt-1 text-[15px] text-ink-secondary">
                {tr('Find the right educational plan illustration for your family and budget.')}
              </p>

              <div className="mt-5 flex flex-wrap items-center gap-5 text-[12.5px] font-medium text-ink-primary">
                <span className="inline-flex items-center gap-2">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#FDF0E6] text-[#F27024]">
                    <ShieldCheck className="h-4 w-4" strokeWidth={2} />
                  </span>
                  <span>
                    Educational Plan
                    <br />
                    Illustrations
                  </span>
                </span>
                <span className="hidden h-7 w-px bg-hairline sm:block" />
                <span className="inline-flex items-center gap-2">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#FDF0E6] text-[#F27024]">
                    <Zap className="h-4 w-4" strokeWidth={2} />
                  </span>
                  <span>
                    Simple &amp; Fast
                    <br />
                    Application
                  </span>
                </span>
                <span className="hidden h-7 w-px bg-hairline sm:block" />
                <span className="inline-flex items-center gap-2">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#FDF0E6] text-[#F27024]">
                    <Lock className="h-4 w-4" strokeWidth={2} />
                  </span>
                  <span>
                    100% Secure
                    <br />
                    Sandbox
                  </span>
                </span>
              </div>
            </div>

            <div className="relative hidden h-44 items-end justify-center md:col-span-5 md:flex">
              <div
                aria-hidden="true"
                className="absolute bottom-0 right-16 h-40 w-72 rounded-tl-full bg-gradient-to-tr from-[#F27024] to-[#FDBA74]/60"
              />
              <img
                src="/images/login-family.jpg"
                alt="Indian family"
                className="relative z-10 h-40 w-56 rounded-t-full border-4 border-white object-cover object-center shadow-sm"
              />
              <p className="relative z-10 mb-14 ml-3 text-right text-[14px] font-medium italic leading-snug text-ink-primary">
                Insurance
                <br />
                <span className="border-b-2 border-[#F27024] pb-0.5">for Every Indian</span>
              </p>
            </div>
          </div>
        </div>

        {/* Budget Slider Bar */}
        <div className="flex flex-col gap-4 rounded-2xl border border-hairline bg-white px-5 py-4 shadow-card sm:flex-row sm:items-center">
          <div className="flex shrink-0 items-center gap-3 sm:border-r sm:border-hairline sm:pr-6">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#FDF0E6] text-[#F27024]">
              <Wallet className="h-5 w-5" strokeWidth={2} />
            </div>
            <div>
              <p className="text-[12px] font-medium text-ink-secondary">{tr('Your Budget')}</p>
              <p className="text-[18px] font-bold tracking-tight tabular-nums text-ink-primary">
                ₹{dailyBudget}/day ≈ ₹{monthlyBudget}/month
              </p>
            </div>
          </div>

          <div className="flex-1 px-1">
            <input
              type="range"
              aria-label="Daily insurance budget"
              min={2}
              max={20}
              value={dailyBudget}
              onChange={(e) => setDailyBudget(Number(e.target.value))}
              className="h-2 w-full cursor-pointer appearance-none rounded-full outline-none accent-[#F27024]"
              style={{
                background: `linear-gradient(90deg, #F27024 0%, #F27024 ${sliderPct}%, #E5E7EB ${sliderPct}%, #E5E7EB 100%)`,
              }}
            />
          </div>

          <div className="shrink-0 rounded-full bg-[#FDF0E6] px-4 py-1.5 text-center text-[15px] font-bold tabular-nums text-[#D95D1E]">
            ₹{monthlyBudget}
            <span className="text-[12.5px] font-medium text-ink-secondary">/month</span>
          </div>
        </div>

        {/* Category Filter Pills */}
        <div className="flex flex-wrap items-center gap-2.5">
          {CATEGORIES.map((cat) => {
            const active = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setActiveCategory(cat.id)}
                className={cn(
                  'inline-flex h-10 items-center gap-2 rounded-full border px-4 text-[13.5px] font-medium transition-colors',
                  active
                    ? 'border-[#F27024] bg-gradient-to-r from-[#F27024] to-[#FB923C] font-semibold text-white shadow-sm'
                    : 'border-hairline bg-white text-ink-primary hover:bg-[#FDF5ED]',
                )}
              >
                <cat.icon
                  className={cn('h-4 w-4', active ? 'text-white' : 'text-[#F27024]')}
                  strokeWidth={1.85}
                />
                <span>{tr(cat.label)}</span>
              </button>
            );
          })}
        </div>

        {/* 3-Column Plan Cards */}
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {filteredProducts.map((p) => {
            const meta = getCardMeta(p.category);
            return (
              <div
                key={p.id}
                className="flex flex-col justify-between rounded-2xl border border-hairline bg-white p-5 shadow-card transition-shadow hover:shadow-elevated"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={cn(
                        'inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11.5px] font-semibold',
                        meta.badgeCls,
                      )}
                    >
                      <meta.badgeIcon className="h-3.5 w-3.5" strokeWidth={2} />
                      {meta.badge}
                    </span>
                    <Badge variant={p.eligibleForBudget ? 'success' : 'neutral'} className="text-[11px]">
                      {p.eligibleForBudget ? tr('Within budget') : tr('Above budget')}
                    </Badge>
                  </div>

                  <div className="mt-4 flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h2 className="text-[18px] font-bold leading-snug text-ink-primary">
                        {shortName(p.name)}
                      </h2>
                      <p className="mt-0.5 text-[12.5px] text-ink-secondary">
                        {meta.tagline}
                      </p>

                      <ul className="mt-3.5 space-y-2 text-[12.5px] text-ink-primary">
                        <li className="flex items-center gap-2">
                          <CheckCircle2 className="h-4 w-4 shrink-0 text-[#F27024]" strokeWidth={2} />
                          <span>From {formatINR(p.minMonthlyPremiumInr)}/month (illustration)</span>
                        </li>
                        <li className="flex items-center gap-2">
                          <CheckCircle2 className="h-4 w-4 shrink-0 text-[#F27024]" strokeWidth={2} />
                          <span>Cover up to {formatINR(p.maxSumAssuredInr)}</span>
                        </li>
                        <li className="flex items-center gap-2">
                          <CheckCircle2 className="h-4 w-4 shrink-0 text-[#F27024]" strokeWidth={2} />
                          <span>{p.gracePeriodDays}-day standard grace period</span>
                        </li>
                      </ul>
                    </div>

                    <div
                      className={cn(
                        'flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl',
                        meta.visualBg,
                      )}
                    >
                      <meta.VisualIcon className="h-10 w-10" strokeWidth={1.6} />
                    </div>
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-between gap-3 border-t border-hairline pt-4">
                  <div>
                    <p className="text-[20px] font-bold leading-none tabular-nums text-ink-primary">
                      {formatINR(p.minMonthlyPremiumInr)}
                      <span className="text-[12.5px] font-normal text-ink-secondary">/month</span>
                    </p>
                    <p className="mt-1 text-[11.5px] tabular-nums text-ink-muted">
                      Cover: {formatINR(p.minSumAssuredInr)} | Term: {p.policyTermYears} yrs
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setSelected(p)}
                    className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full bg-[#F27024] px-4 text-[13px] font-semibold text-white shadow-sm transition-colors hover:bg-[#D95D1E]"
                  >
                    {tr('View Details')} <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        <p className="text-[12px] text-ink-muted">
          Demo Mode: Affordability illustrations only — not confirmed SBI Life premiums or regulated financial advice. Policy issuance happens only through authorized insurer APIs.
        </p>
      </div>

      {/* Plan Details & Sandbox Application Modal */}
      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <Badge variant="saffron">Educational Illustration</Badge>
                <h2 className="mt-2 text-[20px] font-bold text-ink-primary">
                  {shortName(selected.name)}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="rounded-lg p-1 text-ink-muted hover:bg-surface-secondary"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <p className="mt-2 text-[13.5px] text-ink-secondary">{selected.description}</p>

            <dl className="mt-4 grid grid-cols-2 gap-3 rounded-xl bg-[#FDF8F4] p-3.5 text-[13px]">
              <div>
                <dt className="text-ink-muted">Illustrative Premium</dt>
                <dd className="font-bold tabular-nums">{formatINR(selected.minMonthlyPremiumInr)}/mo</dd>
              </div>
              <div>
                <dt className="text-ink-muted">Cover Range</dt>
                <dd className="font-bold tabular-nums">
                  {formatINR(selected.minSumAssuredInr)} – {formatINR(selected.maxSumAssuredInr)}
                </dd>
              </div>
              <div>
                <dt className="text-ink-muted">Payment Frequencies</dt>
                <dd className="font-medium capitalize">{selected.paymentFrequencies.join(', ')}</dd>
              </div>
              <div>
                <dt className="text-ink-muted">Grace Period</dt>
                <dd className="font-medium">{selected.gracePeriodDays} days</dd>
              </div>
            </dl>

            <p className="mt-3 text-[12px] text-ink-muted">
              <strong className="text-ink-secondary">Exclusions:</strong>{' '}
              {selected.exclusions.join('; ')}
            </p>

            <form onSubmit={handleApply} className="mt-4 space-y-3 border-t border-hairline pt-4">
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-[12.5px] font-medium">Nominee name</label>
                  <Input
                    value={nomineeName}
                    onChange={(e) => setNomineeName(e.target.value)}
                    required
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[12.5px] font-medium">Relationship</label>
                  <Input
                    value={nomineeRelation}
                    onChange={(e) => setNomineeRelation(e.target.value)}
                    required
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-1">
                <Button type="button" variant="secondary" onClick={() => setSelected(null)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={submitting}>
                  {submitting ? 'Submitting...' : 'Submit to sandbox'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </PortalShell>
  );
}
