'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  LayoutGrid,
  Users,
  UserCheck,
  ShieldCheck,
  FileText,
  BarChart3,
  Settings,
  ClipboardList,
  Calendar,
  MapPin,
  MessageCircle,
  Activity,
  ArrowRight,
} from 'lucide-react';
import { PortalShell } from '@/components/layout/PortalShell';
import { ADMIN_NAV } from '@/components/layout/admin-nav';
import { Badge, Card } from '@/components/ui/primitives';
import { apiFetch } from '@/lib/api';
import { useLanguage } from '@/lib/language';
import { cn } from '@/lib/utils';
import {
  AreaChart,
  Area,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';

interface AdminData {
  isSimulatedAnalytics: boolean;
  kpis: {
    registeredCustomers: number;
    verifiedAgents: number;
    applicationsCount: number;
    policiesMonitored: number;
    atRiskPolicies: number;
    claimsInitiated: number;
    claimsAwaitingReview: number;
  };
  charts: {
    languageUsage: { language: string; users: number }[];
    monthlyGrowth: { month: string; customers: number; claims: number }[];
  };
  auditLogs: {
    id: string;
    action: string;
    actorRole?: string;
    entityType: string;
    createdAt: string;
  }[];
}

const PIE_COLORS = ['#F27024', '#2563EB', '#1F9D55', '#8B5CF6'];

const REGIONS = [
  { name: 'Gujarat', pct: 38.4 },
  { name: 'Maharashtra', pct: 24.7 },
  { name: 'Madhya Pradesh', pct: 18.9 },
  { name: 'Rajasthan', pct: 12.6 },
  { name: 'Others', pct: 5.4 },
];

const SPARK_SETS = {
  customers: [{ v: 12 }, { v: 18 }, { v: 22 }, { v: 21 }, { v: 29 }, { v: 36 }],
  policies: [{ v: 10 }, { v: 14 }, { v: 16 }, { v: 19 }, { v: 25 }, { v: 31 }],
  claims: [{ v: 8 }, { v: 11 }, { v: 10 }, { v: 15 }, { v: 14 }, { v: 22 }],
  agents: [{ v: 5 }, { v: 7 }, { v: 9 }, { v: 12 }, { v: 15 }, { v: 19 }],
};

export default function AdminPortalPage() {
  const { tr } = useLanguage();
  const [data, setData] = useState<AdminData | null>(null);
  const [agentCount, setAgentCount] = useState(0);
  const [range, setRange] = useState<'month' | 'last_month' | 'year'>('month');
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([
      apiFetch<AdminData>('/portals/admin/overview'),
      apiFetch<{ id: string }[]>('/agents'),
    ])
      .then(([overview, agents]) => {
        setData(overview);
        setAgentCount(agents.length);
      })
      .catch((err: Error) => setError(err.message));
  }, []);

  const multiplier = range === 'month' ? 1 : range === 'last_month' ? 0.85 : 1.35;
  const growthSeries = (data?.charts.monthlyGrowth || []).map((pt) => ({
    month: pt.month,
    customers: Math.round(pt.customers * multiplier),
    policies: Math.round(pt.customers * 0.72 * multiplier),
    claims: Math.round(pt.claims * 18 * multiplier),
  }));

  const totalLangUsers = (data?.charts.languageUsage || []).reduce(
    (acc, item) => acc + item.users,
    0,
  );
  const topLang = data?.charts.languageUsage?.[0];
  const topLangPct =
    topLang && totalLangUsers > 0
      ? Math.round((topLang.users / totalLangUsers) * 100)
      : 0;

  return (
    <PortalShell portalName="Admin Portal" navItems={ADMIN_NAV}>
      <div className="space-y-5">
        {error && (
          <Card className="border-status-warning bg-status-warningBg py-3 text-[13.5px] text-status-warning">
            Please <Link href="/login" className="font-semibold underline">sign in as Super Admin</Link> ({error}).
          </Card>
        )}

        {/* Header Banner */}
        <div
          className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-hairline px-6 py-5 shadow-card"
          style={{
            background: 'linear-gradient(90deg, #FFFFFF 0%, #FDF8F4 55%, #FCEBD8 100%)',
          }}
        >
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#FDF0E6] text-[#F27024]">
              <BarChart3 className="h-6 w-6" strokeWidth={2} />
            </div>
            <div>
              <h1 className="text-[28px] font-bold leading-tight tracking-tight text-ink-primary">
                {tr('Admin Dashboard')}
              </h1>
              <p className="text-[14px] text-ink-secondary">
                {tr('Monitor, manage and grow the SurakshaSetu ecosystem')}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <Badge variant="saffron">{tr('Simulated Analytics')}</Badge>
            <div className="inline-flex h-10 items-center gap-2 rounded-full border border-hairline bg-white px-4 text-[13px] font-medium text-ink-primary shadow-sm">
              <Calendar className="h-4 w-4 text-ink-secondary" strokeWidth={1.75} />
              <select
                aria-label="Date range"
                value={range}
                onChange={(e) => setRange(e.target.value as typeof range)}
                className="cursor-pointer bg-transparent outline-none"
              >
                <option value="month">Last 30 Days</option>
                <option value="last_month">Last Month</option>
                <option value="year">This Year</option>
              </select>
            </div>
          </div>
        </div>

        {data && (
          <>
            {/* 4 KPI Cards with Mini Sparklines */}
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {[
                {
                  label: 'Registered Customers',
                  val: data.kpis.registeredCustomers,
                  sub: 'Live demo store',
                  href: '/admin/operations',
                  icon: Users,
                  bg: 'bg-[#FDF0E6] text-[#F27024]',
                  color: '#F27024',
                  spark: SPARK_SETS.customers,
                },
                {
                  label: 'Policies Monitored',
                  val: data.kpis.policiesMonitored,
                  sub: `${data.kpis.atRiskPolicies} at risk`,
                  href: '/admin/plans',
                  icon: ShieldCheck,
                  bg: 'bg-[#E8F5EC] text-[#1F6E43]',
                  color: '#1F9D55',
                  spark: SPARK_SETS.policies,
                },
                {
                  label: 'Claims Initiated',
                  val: data.kpis.claimsInitiated,
                  sub: `${data.kpis.claimsAwaitingReview} awaiting review`,
                  href: '/admin/operations',
                  icon: FileText,
                  bg: 'bg-[#EBF3FE] text-[#2563EB]',
                  color: '#2563EB',
                  spark: SPARK_SETS.claims,
                },
                {
                  label: 'Verified Agents',
                  val: data.kpis.verifiedAgents,
                  sub: `${agentCount} total registered`,
                  href: '/admin/agents',
                  icon: UserCheck,
                  bg: 'bg-[#F3EEFE] text-[#7C3AED]',
                  color: '#7C3AED',
                  spark: SPARK_SETS.agents,
                },
              ].map((k) => (
                <Link
                  key={k.label}
                  href={k.href}
                  className="overflow-hidden rounded-2xl border border-hairline bg-white pt-4 shadow-card transition-shadow hover:shadow-elevated"
                >
                  <div className="flex items-start justify-between px-4">
                    <div className="flex items-center gap-3">
                      <span
                        className={cn(
                          'flex h-11 w-11 shrink-0 items-center justify-center rounded-full',
                          k.bg,
                        )}
                      >
                        <k.icon className="h-5 w-5" strokeWidth={2} />
                      </span>
                      <div>
                        <p className="text-[12px] font-medium text-ink-secondary">
                          {tr(k.label)}
                        </p>
                        <p className="text-[24px] font-bold leading-tight tabular-nums text-ink-primary">
                          {k.val}
                        </p>
                        <p className="text-[11px] text-ink-muted">{k.sub}</p>
                      </div>
                    </div>
                  </div>

                  <div className="mt-2 h-11 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={k.spark} margin={{ top: 4, right: 0, left: 0, bottom: 0 }}>
                        <Area
                          type="monotone"
                          dataKey="v"
                          stroke={k.color}
                          strokeWidth={1.8}
                          fill={k.color}
                          fillOpacity={0.12}
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </Link>
              ))}
            </div>

            {/* Growth Overview + Language Donut */}
            <div className="grid gap-5 lg:grid-cols-12">
              <Card className="p-5 lg:col-span-8">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <Activity className="h-4 w-4 text-[#F27024]" strokeWidth={2} />
                    <h2 className="text-[17px] font-bold text-ink-primary">
                      {tr('Growth Overview (Simulated)')}
                    </h2>
                  </div>

                  <div className="flex items-center gap-1 rounded-full border border-hairline bg-[#FAF8F5] p-1 text-[12px] font-medium">
                    {[
                      { id: 'month', label: 'This Month' },
                      { id: 'last_month', label: 'Last Month' },
                      { id: 'year', label: 'This Year' },
                    ].map((tab) => (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setRange(tab.id as typeof range)}
                        className={cn(
                          'rounded-full px-3 py-1 transition-colors',
                          range === tab.id
                            ? 'bg-[#F27024] font-semibold text-white shadow-sm'
                            : 'text-ink-secondary hover:text-ink-primary',
                        )}
                      >
                        {tr(tab.label)}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="mt-4 h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={growthSeries}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(26,25,23,0.08)" />
                      <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                      <YAxis tick={{ fontSize: 12 }} />
                      <Tooltip />
                      <Line type="monotone" dataKey="customers" name="Customers" stroke="#F27024" strokeWidth={2.5} dot={{ r: 3.5 }} />
                      <Line type="monotone" dataKey="policies" name="Policies" stroke="#2563EB" strokeWidth={2.5} dot={{ r: 3.5 }} />
                      <Line type="monotone" dataKey="claims" name="Claims (×18)" stroke="#1F9D55" strokeWidth={2.5} dot={{ r: 3.5 }} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </Card>

              <Card className="p-5 lg:col-span-4">
                <div className="flex items-center gap-2">
                  <BarChart3 className="h-4 w-4 text-[#F27024]" strokeWidth={2} />
                  <h2 className="text-[17px] font-bold text-ink-primary">
                    {tr('Language Distribution')}
                  </h2>
                </div>

                <div className="relative mt-3 h-48">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={data.charts.languageUsage}
                        dataKey="users"
                        nameKey="language"
                        innerRadius={52}
                        outerRadius={78}
                        paddingAngle={2}
                      >
                        {data.charts.languageUsage.map((entry, idx) => (
                          <Cell key={entry.language} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-[22px] font-bold tabular-nums text-ink-primary">
                      {topLangPct}%
                    </span>
                    <span className="text-[11.5px] text-ink-muted">
                      {topLang?.language || '—'}
                    </span>
                  </div>
                </div>

                <ul className="mt-2 space-y-1.5 text-[12.5px]">
                  {data.charts.languageUsage.map((item, idx) => {
                    const pct =
                      totalLangUsers > 0
                        ? Math.round((item.users / totalLangUsers) * 100)
                        : 0;
                    return (
                      <li key={item.language} className="flex items-center justify-between">
                        <span className="inline-flex items-center gap-2 text-ink-primary">
                          <span
                            className="h-2.5 w-2.5 rounded-full"
                            style={{ backgroundColor: PIE_COLORS[idx % PIE_COLORS.length] }}
                          />
                          {item.language}
                        </span>
                        <span className="font-semibold tabular-nums text-ink-secondary">
                          {pct}% ({item.users})
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </Card>
            </div>

            {/* Bottom 3-Column Bento Row */}
            <div className="grid gap-5 lg:grid-cols-12">
              <Card className="p-5 lg:col-span-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-[16px] font-bold text-ink-primary">
                    {tr('Recent Audit Logs')}
                  </h2>
                  <Link
                    href="/admin/audit-logs"
                    className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#F27024] hover:underline"
                  >
                    {tr('View All')} <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
                <div className="mt-4 space-y-3">
                  {data.auditLogs.length === 0 ? (
                    <p className="text-[13px] text-ink-secondary">
                      No audit events logged yet.
                    </p>
                  ) : (
                    data.auditLogs.slice(0, 5).map((log) => (
                      <div key={log.id} className="flex items-start gap-2.5 text-[12.5px]">
                        <span className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full bg-[#F27024]" />
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-ink-primary">
                            {log.action.replace(/_/g, ' ')}
                          </p>
                          <p className="text-[11.5px] text-ink-muted">
                            {log.actorRole || 'PUBLIC'} · {log.entityType} ·{' '}
                            {new Date(log.createdAt).toLocaleTimeString()}
                          </p>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </Card>

              <Card className="p-5 lg:col-span-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-[16px] font-bold text-ink-primary">
                    {tr('Top Regions (Simulated)')}
                  </h2>
                  <MapPin className="h-4 w-4 text-[#F27024]" strokeWidth={2} />
                </div>
                <div className="mt-4 space-y-3">
                  {REGIONS.map((r) => (
                    <div key={r.name} className="flex items-center gap-3 text-[13px]">
                      <span className="w-28 shrink-0 font-medium text-ink-primary">
                        {r.name}
                      </span>
                      <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-[#F3EFE9]">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-[#F27024] to-[#FB923C]"
                          style={{ width: `${r.pct * 2.2}%` }}
                        />
                      </div>
                      <span className="w-11 text-right font-semibold tabular-nums text-ink-secondary">
                        {r.pct}%
                      </span>
                    </div>
                  ))}
                </div>
              </Card>

              <Card className="p-5 lg:col-span-4">
                <h2 className="text-[16px] font-bold text-ink-primary">
                  {tr('Quick Actions')}
                </h2>
                <div className="mt-4 grid grid-cols-2 gap-2.5">
                  {[
                    { href: '/admin/agents', label: 'Manage Agents', icon: UserCheck, cls: 'text-[#1F6E43]' },
                    { href: '/admin/operations', label: 'Operations Queue', icon: ShieldCheck, cls: 'text-[#F27024]' },
                    { href: '/admin/plans', label: 'Insurance Plans', icon: FileText, cls: 'text-[#2563EB]' },
                    { href: '/admin/whatsapp', label: 'WhatsApp Hub', icon: MessageCircle, cls: 'text-[#1F6E43]' },
                    { href: '/admin/audit-logs', label: 'Audit Logs', icon: ClipboardList, cls: 'text-[#F27024]' },
                    { href: '/login', label: 'Switch Role', icon: Settings, cls: 'text-ink-secondary' },
                  ].map((q) => (
                    <Link
                      key={q.label}
                      href={q.href}
                      className="flex items-center gap-2 rounded-xl border border-hairline bg-[#FCFBF9] px-3 py-2.5 text-[12.5px] font-semibold text-ink-primary transition-colors hover:border-[#F27024] hover:bg-[#FDF5ED]"
                    >
                      <q.icon className={cn('h-4 w-4 shrink-0', q.cls)} strokeWidth={2} />
                      <span className="truncate">{q.label}</span>
                    </Link>
                  ))}
                </div>
              </Card>
            </div>
          </>
        )}
      </div>
    </PortalShell>
  );
}
