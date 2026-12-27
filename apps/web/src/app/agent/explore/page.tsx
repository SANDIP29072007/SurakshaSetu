'use client';

import React, { useEffect, useState } from 'react';
import { Compass, Wallet, CheckCircle2, ShieldCheck } from 'lucide-react';
import { PortalShell } from '@/components/layout/PortalShell';
import { AGENT_NAV } from '@/components/layout/agent-nav';
import { Badge, Card } from '@/components/ui/primitives';
import { apiFetch } from '@/lib/api';
import { formatINR } from '@/lib/utils';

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
  eligibleForBudget: boolean;
}

export default function AgentExplorePage() {
  const [dailyBudget, setDailyBudget] = useState(5);
  const [products, setProducts] = useState<Product[]>([]);
  const [error, setError] = useState('');
  const monthlyBudget = dailyBudget * 30;

  useEffect(() => {
    apiFetch<Product[]>(`/products?maxMonthlyBudget=${monthlyBudget}`)
      .then(setProducts)
      .catch((err: Error) => setError(err.message));
  }, [monthlyBudget]);

  return (
    <PortalShell portalName="Agent Portal" navItems={AGENT_NAV}>
      <div className="space-y-5">
        <div
          className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-hairline px-6 py-5 shadow-card"
          style={{ background: 'linear-gradient(90deg, #FFFFFF 0%, #FDF8F4 55%, #FCEBD8 100%)' }}
        >
          <div className="flex items-center gap-4">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FDF0E6] text-[#F27024]">
              <Compass className="h-6 w-6" strokeWidth={2} />
            </span>
            <div>
              <h1 className="text-[28px] font-bold text-ink-primary">Explore Plans</h1>
              <p className="text-[14px] text-ink-secondary">
                Compare educational micro-insurance illustrations with your customers.
              </p>
            </div>
          </div>
          <Badge variant="saffron">Educational Illustrations</Badge>
        </div>

        {error && (
          <Card className="border-status-danger bg-status-dangerBg py-3 text-[13px] text-status-danger">
            {error}
          </Card>
        )}

        <Card className="flex flex-wrap items-center justify-between gap-4 p-5">
          <div className="flex items-center gap-3">
            <Wallet className="h-5 w-5 text-[#F27024]" />
            <p className="text-[17px] font-bold tabular-nums text-ink-primary">
              Customer Budget: ₹{dailyBudget}/day ≈ ₹{monthlyBudget}/month
            </p>
          </div>
          <input
            type="range"
            min={2}
            max={20}
            value={dailyBudget}
            onChange={(e) => setDailyBudget(Number(e.target.value))}
            className="w-64 accent-[#F27024]"
          />
        </Card>

        <div className="grid gap-5 md:grid-cols-3">
          {products.map((p) => (
            <Card key={p.id} className="p-5">
              <div className="flex items-center justify-between gap-2">
                <Badge variant={p.eligibleForBudget ? 'success' : 'neutral'}>
                  {p.eligibleForBudget ? 'Within budget' : 'Above budget'}
                </Badge>
                <span className="text-[12px] text-ink-muted">{p.policyTermYears} yrs</span>
              </div>
              <h2 className="mt-3 text-[17px] font-bold text-ink-primary">{p.name}</h2>
              <p className="mt-1 text-[13px] text-ink-secondary">{p.description}</p>
              <ul className="mt-3 space-y-1.5 text-[12.5px]">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[#F27024]" />
                  From {formatINR(p.minMonthlyPremiumInr)}/month
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[#F27024]" />
                  Cover {formatINR(p.minSumAssuredInr)} – {formatINR(p.maxSumAssuredInr)}
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[#F27024]" />
                  {p.gracePeriodDays}-day grace period
                </li>
              </ul>
              <p className="mt-4 flex items-center gap-1.5 border-t border-hairline pt-3 text-[11px] text-ink-muted">
                <ShieldCheck className="h-3.5 w-3.5" /> Not a confirmed insurer premium.
              </p>
            </Card>
          ))}
        </div>
      </div>
    </PortalShell>
  );
}

