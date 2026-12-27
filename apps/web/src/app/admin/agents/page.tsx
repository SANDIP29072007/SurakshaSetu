'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  UserCheck,
  ShieldCheck,
  ShieldAlert,
  Search,
  ExternalLink,
  PhoneCall,
} from 'lucide-react';
import { PortalShell } from '@/components/layout/PortalShell';
import { ADMIN_NAV } from '@/components/layout/admin-nav';
import { Badge, Button, Card, Input } from '@/components/ui/primitives';
import { apiFetch } from '@/lib/api';
import { useLanguage } from '@/lib/language';

interface AgentItem {
  id: string;
  agentCode: string;
  fullName: string;
  registeredPhone: string;
  authorizedRegion: string;
  licenseNumber: string;
  status: string;
  qrToken: string;
  lastVerifiedAt: string;
}

export default function AdminAgentsPage() {
  const { tr } = useLanguage();
  const [agents, setAgents] = useState<AgentItem[]>([]);
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  async function loadAgents() {
    const list = await apiFetch<AgentItem[]>('/agents');
    setAgents(list);
  }

  useEffect(() => {
    loadAgents().catch((err: Error) => setError(err.message));
  }, []);

  async function updateStatus(
    id: string,
    status: 'verified' | 'suspended' | 'revoked',
  ) {
    setError('');
    setMessage('');
    try {
      const updated = await apiFetch<AgentItem>(`/agents/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      setMessage(`Updated ${updated.agentCode} status to ${updated.status.toUpperCase()}.`);
      await loadAgents();
    } catch (err) {
      setError((err as Error).message);
    }
  }

  const filtered = agents.filter((a) => {
    const matchesStatus = statusFilter === 'all' || a.status === statusFilter;
    const q = query.trim().toLowerCase();
    const matchesQ =
      !q ||
      a.fullName.toLowerCase().includes(q) ||
      a.agentCode.toLowerCase().includes(q) ||
      a.authorizedRegion.toLowerCase().includes(q);
    return matchesStatus && matchesQ;
  });

  const verifiedCount = agents.filter((a) => a.status === 'verified').length;
  const flaggedCount = agents.filter((a) => a.status !== 'verified').length;

  return (
    <PortalShell portalName="Admin Portal" navItems={ADMIN_NAV}>
      <div className="space-y-5">
        {error && (
          <Card className="border-status-warning bg-status-warningBg py-3 text-[13.5px] text-status-warning">
            Please <Link href="/login" className="font-semibold underline">sign in as Super Admin</Link> ({error}).
          </Card>
        )}
        {message && (
          <Card className="border-status-success bg-status-successBg py-3 text-[13.5px] font-medium text-status-success">
            {message}
          </Card>
        )}

        <div
          className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-hairline px-6 py-5 shadow-card"
          style={{ background: 'linear-gradient(90deg, #FFFFFF 0%, #FDF8F4 55%, #FCEBD8 100%)' }}
        >
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E8F5EC] text-[#1F6E43]">
              <UserCheck className="h-6 w-6" strokeWidth={2} />
            </div>
            <div>
              <h1 className="text-[28px] font-bold leading-tight text-ink-primary">
                {tr('Agent Management')}
              </h1>
              <p className="text-[14px] text-ink-secondary">
                Approve, suspend, or revoke agents — changes apply immediately to public QR verification.
              </p>
            </div>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <Card className="flex items-center gap-3.5 p-4">
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#FDF0E6] text-[#F27024]">
              <UserCheck className="h-5 w-5" />
            </span>
            <div>
              <p className="text-[12px] text-ink-secondary">Total Agents</p>
              <p className="text-[24px] font-bold tabular-nums">{agents.length}</p>
            </div>
          </Card>
          <Card className="flex items-center gap-3.5 p-4">
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#E8F5EC] text-[#1F6E43]">
              <ShieldCheck className="h-5 w-5" />
            </span>
            <div>
              <p className="text-[12px] text-ink-secondary">Verified</p>
              <p className="text-[24px] font-bold tabular-nums">{verifiedCount}</p>
            </div>
          </Card>
          <Card className="flex items-center gap-3.5 p-4">
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-status-dangerBg text-status-danger">
              <ShieldAlert className="h-5 w-5" />
            </span>
            <div>
              <p className="text-[12px] text-ink-secondary">Pending / Suspended / Revoked</p>
              <p className="text-[24px] font-bold tabular-nums">{flaggedCount}</p>
            </div>
          </Card>
        </div>

        <Card className="p-5">
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative flex-1 min-w-[220px]">
              <Search className="absolute left-3.5 top-3.5 h-4 w-4 text-ink-muted" />
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by name, code, or region"
                className="pl-10"
              />
            </div>
            <div className="flex flex-wrap gap-2">
              {['all', 'verified', 'pending', 'suspended', 'revoked'].map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={
                    statusFilter === st
                      ? 'h-9 rounded-full bg-[#F27024] px-4 text-[12.5px] font-semibold text-white'
                      : 'h-9 rounded-full border border-hairline bg-white px-4 text-[12.5px] font-medium capitalize text-ink-primary hover:bg-[#FDF5ED]'
                  }
                >
                  {st}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-5 space-y-3">
            {filtered.map((a) => (
              <div
                key={a.id}
                className="flex flex-col gap-4 rounded-2xl border border-hairline bg-[#FCFBF9] p-4 lg:flex-row lg:items-center lg:justify-between"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-[16px] font-bold text-ink-primary">{a.fullName}</h2>
                    <span className="text-[12.5px] text-ink-muted">({a.agentCode})</span>
                    <Badge variant={a.status === 'verified' ? 'success' : 'danger'}>
                      {a.status}
                    </Badge>
                  </div>
                  <p className="mt-1 text-[13px] text-ink-secondary">
                    {a.authorizedRegion} · License: {a.licenseNumber}
                  </p>
                  <div className="mt-1.5 flex flex-wrap items-center gap-4 text-[12px] text-ink-muted">
                    <span className="inline-flex items-center gap-1">
                      <PhoneCall className="h-3.5 w-3.5" /> {a.registeredPhone}
                    </span>
                    <Link
                      href={`/verify/${encodeURIComponent(a.qrToken)}`}
                      className="inline-flex items-center gap-1 font-semibold text-[#F27024] hover:underline"
                    >
                      Public QR Card <ExternalLink className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  <Button size="sm" variant="secondary" onClick={() => updateStatus(a.id, 'verified')}>
                    {tr('Approve')}
                  </Button>
                  <Button size="sm" variant="secondary" onClick={() => updateStatus(a.id, 'suspended')}>
                    {tr('Suspend')}
                  </Button>
                  <Button size="sm" variant="danger" onClick={() => updateStatus(a.id, 'revoked')}>
                    {tr('Revoke')}
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </PortalShell>
  );
}

