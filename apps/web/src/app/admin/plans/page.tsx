'use client';

import React, { useEffect, useState } from 'react';
import { FileText, CheckCircle2, ShieldCheck } from 'lucide-react';
import { PortalShell } from '@/components/layout/PortalShell';
import { ADMIN_NAV } from '@/components/layout/admin-nav';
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
  paymentFrequencies: string[];
  exclusions: string[];
}

export default function AdminPlansPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [error, setError] = useState('');

  useEffect(() => {
    apiFetch<Product[]>('/products')
      .then(setProducts)
      .catch((err: Error) => setError(err.message));
  }, []);

  return (
    <PortalShell portalName="Admin Portal" navItems={ADMIN_NAV}>
      <div className="space-y-5">
        {error && (
          <Card className="border-status-danger bg-status-dangerBg py-3 text-[13.5px] text-status-danger">
            {error}
          </Card>
        )}

        <div
          className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-hairline px-6 py-5 shadow-card"
          style={{ background: 'linear-gradient(90deg, #FFFFFF 0%, #FDF8F4 55%, #FCEBD8 100%)' }}
        >
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EBF3FE] text-[#2563EB]">
              <FileText className="h-6 w-6" strokeWidth={2} />
            </div>
            <div>
              <h1 className="text-[28px] font-bold leading-tight text-ink-primary">
                Insurance Plans Catalogue
              </h1>
              <p className="text-[14px] text-ink-secondary">
                Educational product illustrations powering Explore Insurance and affordability checks.
              </p>
            </div>
          </div>
          <Badge variant="saffron">{products.length} Active Illustrations</Badge>
        </div>

        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {products.map((p) => (
            <Card key={p.id} className="flex flex-col justify-between p-5">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <Badge variant="success" className="capitalize">
                    {p.category.replace('_', ' ')}
                  </Badge>
                  <span className="text-[11.5px] font-semibold text-ink-muted">{p.code}</span>
                </div>
                <h2 className="mt-3 text-[18px] font-bold text-ink-primary">{p.name}</h2>
                <p className="mt-1 text-[13px] text-ink-secondary">{p.description}</p>

                <dl className="mt-4 grid grid-cols-2 gap-3 rounded-xl bg-[#FDF8F4] p-3 text-[12.5px]">
                  <div>
                    <dt className="text-ink-muted">Min Premium</dt>
                    <dd className="font-bold tabular-nums">{formatINR(p.minMonthlyPremiumInr)}/mo</dd>
                  </div>
                  <div>
                    <dt className="text-ink-muted">Policy Term</dt>
                    <dd className="font-bold tabular-nums">{p.policyTermYears} Years</dd>
                  </div>
                  <div>
                    <dt className="text-ink-muted">Cover Range</dt>
                    <dd className="font-bold tabular-nums">
                      {formatINR(p.minSumAssuredInr)} – {formatINR(p.maxSumAssuredInr)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-ink-muted">Grace Period</dt>
                    <dd className="font-bold tabular-nums">{p.gracePeriodDays} days</dd>
                  </div>
                </dl>

                <div className="mt-3 space-y-1 text-[12px] text-ink-secondary">
                  <p className="font-semibold text-ink-primary">Frequencies: {p.paymentFrequencies.join(', ')}</p>
                  {p.exclusions.map((ex) => (
                    <p key={ex} className="flex items-start gap-1.5">
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#F27024]" />
                      <span>{ex}</span>
                    </p>
                  ))}
                </div>
              </div>

              <p className="mt-4 flex items-center gap-1.5 border-t border-hairline pt-3 text-[11.5px] text-ink-muted">
                <ShieldCheck className="h-3.5 w-3.5" />
                Demo illustration — not a confirmed insurer quote.
              </p>
            </Card>
          ))}
        </div>
      </div>
    </PortalShell>
  );
}

