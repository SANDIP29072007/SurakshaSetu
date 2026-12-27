'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';
import { TrendingUp, Users, FileText, ShieldCheck } from 'lucide-react';
import { PortalShell } from '@/components/layout/PortalShell';
import { AGENT_NAV } from '@/components/layout/agent-nav';
import { Badge, Card } from '@/components/ui/primitives';
import { apiFetch } from '@/lib/api';

interface AppRecord {
  id: string;
  applicationRef: string;
  productName: string;
  status: string;
  sumAssuredInr: number;
}

const WEEKLY = [
  { day: 'Mon', interactions: 4 },
  { day: 'Tue', interactions: 6 },
  { day: 'Wed', interactions: 5 },
  { day: 'Thu', interactions: 8 },
  { day: 'Fri', interactions: 7 },
  { day: 'Sat', interactions: 9 },
  { day: 'Sun', interactions: 6 },
];

export default function AgentPerformancePage() {
  const [customersCount, setCustomersCount] = useState(0);
  const [policiesCount, setPoliciesCount] = useState(0);
  const [applications, setApplications] = useState<AppRecord[]>([]);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([
      apiFetch<{ policiesCount: number }[]>('/portals/agent/customers'),
      apiFetch<AppRecord[]>('/products/applications'),
    ])
      .then(([custs, apps]) => {
        setCustomersCount(custs.length);
        setPoliciesCount(custs.reduce((acc, c) => acc + c.policiesCount, 0));
        setApplications(apps);
      })
      .catch((err: Error) => setError(err.message));
  }, []);

  return (
    <PortalShell portalName="Agent Portal" navItems={AGENT_NAV}>
      <div className="space-y-5">
        {error && (
          <Card className="border-status-warning bg-status-warningBg py-3 text-[13.5px] text-status-warning">
            Please <Link href="/login" className="font-semibold underline">sign in as Agent</Link> ({error}).
          </Card>
        )}

        <div
          className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-hairline px-6 py-5 shadow-card"
          style={{ background: 'linear-gradient(90deg, #FFFFFF 0%, #FDF8F4 55%, #FCEBD8 100%)' }}
        >
          <div className="flex items-center gap-4">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E8F5EC] text-[#1F6E43]">
              <TrendingUp className="h-6 w-6" strokeWidth={2} />
            </span>
            <div>
              <h1 className="text-[28px] font-bold text-ink-primary">Performance</h1>
              <p className="text-[14px] text-ink-secondary">
                Authorized customers, active policies, and application tracking (Demo metrics).
              </p>
            </div>
          </div>
          <Badge variant="saffron">Simulated Weekly Chart</Badge>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <Card className="flex items-center gap-3.5 p-4">
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#FDF0E6] text-[#F27024]">
              <Users className="h-5 w-5" />
            </span>
            <div>
              <p className="text-[12px] text-ink-secondary">Authorized Customers</p>
              <p className="text-[24px] font-bold tabular-nums">{customersCount}</p>
            </div>
          </Card>
          <Card className="flex items-center gap-3.5 p-4">
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#E8F5EC] text-[#1F6E43]">
              <ShieldCheck className="h-5 w-5" />
            </span>
            <div>
              <p className="text-[12px] text-ink-secondary">Active Policies</p>
              <p className="text-[24px] font-bold tabular-nums">{policiesCount}</p>
            </div>
          </Card>
          <Card className="flex items-center gap-3.5 p-4">
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#EBF3FE] text-[#2563EB]">
              <FileText className="h-5 w-5" />
            </span>
            <div>
              <p className="text-[12px] text-ink-secondary">Assisted Applications</p>
              <p className="text-[24px] font-bold tabular-nums">{applications.length}</p>
            </div>
          </Card>
        </div>

        <div className="grid gap-5 lg:grid-cols-12">
          <Card className="p-6 lg:col-span-7">
            <h2 className="text-[17px] font-bold text-ink-primary">
              Weekly Customer Interactions (Simulated)
            </h2>
            <div className="mt-4 h-60">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={WEEKLY}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(26,25,23,0.08)" />
                  <XAxis dataKey="day" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Bar dataKey="interactions" fill="#F27024" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>

          <Card className="p-6 lg:col-span-5">
            <h2 className="text-[17px] font-bold text-ink-primary">
              Assisted Applications ({applications.length})
            </h2>
            <div className="mt-4 space-y-3">
              {applications.map((a) => (
                <div
                  key={a.id}
                  className="flex items-center justify-between rounded-xl border border-hairline bg-[#FCFBF9] p-3.5 text-[13px]"
                >
                  <div>
                    <p className="font-semibold text-ink-primary">{a.productName}</p>
                    <p className="text-[12px] text-ink-muted">{a.applicationRef}</p>
                  </div>
                  <Badge variant="saffron">{a.status.replace('_', ' ')}</Badge>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </PortalShell>
  );
}

