'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Users, CheckCircle2, Search, ShieldCheck } from 'lucide-react';
import { PortalShell } from '@/components/layout/PortalShell';
import { AGENT_NAV } from '@/components/layout/agent-nav';
import { Badge, Card, Input } from '@/components/ui/primitives';
import { apiFetch } from '@/lib/api';

interface AuthorizedCustomer {
  id: string;
  fullName: string;
  phone: string;
  preferredLanguage: string;
  district: string;
  state: string;
  policiesCount: number;
}

export default function AgentCustomersPage() {
  const [customers, setCustomers] = useState<AuthorizedCustomer[]>([]);
  const [query, setQuery] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    apiFetch<AuthorizedCustomer[]>('/portals/agent/customers')
      .then(setCustomers)
      .catch((err: Error) => setError(err.message));
  }, []);

  const filtered = customers.filter((c) => {
    const q = query.trim().toLowerCase();
    return (
      !q ||
      c.fullName.toLowerCase().includes(q) ||
      c.phone.toLowerCase().includes(q) ||
      c.district.toLowerCase().includes(q)
    );
  });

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
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FDF0E6] text-[#F27024]">
              <Users className="h-6 w-6" strokeWidth={2} />
            </span>
            <div>
              <h1 className="text-[28px] font-bold text-ink-primary">My Customers</h1>
              <p className="text-[14px] text-ink-secondary">
                Only customers authorized for your agent ID are shown. Every view is audit-logged.
              </p>
            </div>
          </div>
          <Badge variant="saffron">Audit-Logged Access</Badge>
        </div>

        <Card className="p-5">
          <div className="relative max-w-sm">
            <Search className="absolute left-3.5 top-3.5 h-4 w-4 text-ink-muted" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by name, phone, or district"
              className="pl-10"
            />
          </div>

          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-[13.5px]">
              <thead className="border-b border-hairline text-[12px] text-ink-muted">
                <tr>
                  <th className="pb-2.5 font-semibold">Name</th>
                  <th className="pb-2.5 font-semibold">Phone</th>
                  <th className="pb-2.5 font-semibold">Language</th>
                  <th className="pb-2.5 font-semibold">Region</th>
                  <th className="pb-2.5 text-center font-semibold">Policies</th>
                  <th className="pb-2.5 text-right font-semibold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-hairline">
                {filtered.map((c) => (
                  <tr key={c.id}>
                    <td className="py-3 font-semibold text-ink-primary">{c.fullName}</td>
                    <td className="py-3 tabular-nums text-ink-secondary">{c.phone}</td>
                    <td className="py-3 uppercase text-ink-secondary">{c.preferredLanguage}</td>
                    <td className="py-3 text-ink-secondary">
                      {c.district}, {c.state}
                    </td>
                    <td className="py-3 text-center font-bold tabular-nums">{c.policiesCount}</td>
                    <td className="py-3 text-right">
                      <Badge variant="success">
                        <CheckCircle2 className="h-3 w-3" /> Active
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <p className="mt-4 flex items-center gap-1.5 text-[12px] text-ink-muted">
            <ShieldCheck className="h-3.5 w-3.5" />
            Personal customer documents are strictly hidden from agent accounts.
          </p>
        </Card>
      </div>
    </PortalShell>
  );
}

