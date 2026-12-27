'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Bell,
  AlertTriangle,
  FileText,
  CreditCard,
  MessageCircle,
  CheckCheck,
  ArrowRight,
  Smartphone,
} from 'lucide-react';
import { PortalShell } from '@/components/layout/PortalShell';
import { CUSTOMER_NAV } from '@/components/layout/customer-nav';
import { Badge, Card } from '@/components/ui/primitives';
import { apiFetch } from '@/lib/api';
import { useLanguage } from '@/lib/language';
import { cn } from '@/lib/utils';

interface NotificationItem {
  id: string;
  channel: string;
  category: string;
  title: string;
  body: string;
  read?: boolean;
  createdAt: string;
}

const FILTERS = [
  { id: 'all', label: 'All Alerts' },
  { id: 'grace', label: 'Grace & Dues' },
  { id: 'claim', label: 'Claims' },
  { id: 'payment', label: 'Payments' },
];

function formatDateNice(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export default function NotificationsPage() {
  const { tr } = useLanguage();
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [readIds, setReadIds] = useState<Set<string>>(new Set());
  const [filter, setFilter] = useState('all');
  const [error, setError] = useState('');

  useEffect(() => {
    apiFetch<NotificationItem[]>('/policies/notifications')
      .then(setItems)
      .catch((err: Error) => setError(err.message));
  }, []);

  async function markAllRead() {
    setError('');
    try {
      await apiFetch('/policies/notifications/read-all', { method: 'POST' });
      setReadIds(new Set(items.map((n) => n.id)));
      setItems((prev) => prev.map((n) => ({ ...n, read: true })));
      window.dispatchEvent(new Event('ss-notifications-updated'));
    } catch (err) {
      setError((err as Error).message);
    }
  }

  async function markOneRead(id: string) {
    setReadIds((prev) => new Set(prev).add(id));
    setItems((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
    try {
      await apiFetch(`/policies/notifications/${id}/read`, { method: 'PATCH' });
      window.dispatchEvent(new Event('ss-notifications-updated'));
    } catch {
      // Keep optimistic state minimal; error shown if reload fails.
    }
  }

  const filtered = items.filter((n) => {
    if (filter === 'all') return true;
    return n.category.toLowerCase().includes(filter);
  });

  const unreadCount = items.filter((n) => !n.read && !readIds.has(n.id)).length;
  const urgentCount = items.filter(
    (n) => n.category.includes('grace') || n.category.includes('lapse'),
  ).length;
  const whatsappCount = items.filter((n) => n.channel === 'whatsapp').length;

  return (
    <PortalShell portalName="Customer Portal" navItems={CUSTOMER_NAV}>
      <div className="space-y-5">
        {error && (
          <Card className="border-status-warning bg-status-warningBg py-3 text-[13px] text-status-warning">
            Please <Link href="/login" className="font-semibold underline">sign in</Link> with a demo Customer account to view notifications ({error}).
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
              <div className="inline-flex items-center gap-2 rounded-full bg-[#FDF0E6] px-3 py-1 text-[12px] font-semibold text-[#D95D1E]">
                <Bell className="h-4 w-4" strokeWidth={2} />
                {tr('Alerts & Reminders')}
              </div>
              <h1 className="mt-3 text-[28px] font-bold leading-tight tracking-tight text-ink-primary sm:text-[34px]">
                {tr('Notifications')}
              </h1>
              <p className="mt-1 text-[14.5px] text-ink-secondary">
                Premium due alerts, grace-period warnings, claim updates, and payment receipts across WhatsApp and in-app.
              </p>

              <div className="mt-5 flex flex-wrap items-center gap-5 text-[12.5px] font-medium text-ink-primary">
                <span className="inline-flex items-center gap-2">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#E8F5EC] text-[#1F6E43]">
                    <MessageCircle className="h-4 w-4" strokeWidth={2} />
                  </span>
                  <span>
                    WhatsApp
                    <br />
                    Reminders
                  </span>
                </span>
                <span className="hidden h-7 w-px bg-hairline sm:block" />
                <span className="inline-flex items-center gap-2">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#FEF4E6] text-[#B45309]">
                    <AlertTriangle className="h-4 w-4" strokeWidth={2} />
                  </span>
                  <span>
                    Grace-Period
                    <br />
                    Warnings
                  </span>
                </span>
                <span className="hidden h-7 w-px bg-hairline sm:block" />
                <span className="inline-flex items-center gap-2">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#FDF0E6] text-[#F27024]">
                    <Smartphone className="h-4 w-4" strokeWidth={2} />
                  </span>
                  <span>
                    In-App
                    <br />
                    Claim Alerts
                  </span>
                </span>
              </div>
            </div>

            <div className="hidden items-center justify-center md:col-span-4 md:flex">
              <div className="relative flex h-28 w-28 items-center justify-center rounded-3xl border border-[#F3CEBA] bg-white text-[#F27024] shadow-elevated">
                <Bell className="h-14 w-14" strokeWidth={1.6} />
                {unreadCount > 0 && (
                  <span className="absolute -right-2 -top-2 flex h-8 w-8 items-center justify-center rounded-full bg-[#F27024] text-[13px] font-bold text-white shadow-sm">
                    {unreadCount}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* 3 KPI Summary Cards */}
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="flex items-center gap-3.5 rounded-2xl border border-hairline bg-white p-4 shadow-card">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#FDF0E6] text-[#F27024]">
              <Bell className="h-6 w-6" strokeWidth={1.9} />
            </div>
            <div>
              <p className="text-[12.5px] font-medium text-ink-secondary">{tr('Unread Alerts')}</p>
              <p className="text-[24px] font-bold leading-tight tracking-tight tabular-nums text-ink-primary">
                {unreadCount}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3.5 rounded-2xl border border-hairline bg-white p-4 shadow-card">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#FEF4E6] text-[#B45309]">
              <AlertTriangle className="h-6 w-6" strokeWidth={1.9} />
            </div>
            <div>
              <p className="text-[12.5px] font-medium text-ink-secondary">{tr('Action Required')}</p>
              <p className="text-[24px] font-bold leading-tight tracking-tight tabular-nums text-ink-primary">
                {urgentCount}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3.5 rounded-2xl border border-hairline bg-white p-4 shadow-card">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#E8F5EC] text-[#1F6E43]">
              <MessageCircle className="h-6 w-6" strokeWidth={1.9} />
            </div>
            <div>
              <p className="text-[12.5px] font-medium text-ink-secondary">{tr('Via WhatsApp')}</p>
              <p className="text-[24px] font-bold leading-tight tracking-tight tabular-nums text-ink-primary">
                {whatsappCount}
              </p>
            </div>
          </div>
        </div>

        {/* Filter Bar + Mark All Read */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {FILTERS.map((f) => {
              const active = filter === f.id;
              return (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setFilter(f.id)}
                  className={cn(
                    'h-9 rounded-full border px-4 text-[13px] font-medium transition-colors',
                    active
                      ? 'border-[#F27024] bg-gradient-to-r from-[#F27024] to-[#FB923C] font-semibold text-white shadow-sm'
                      : 'border-hairline bg-white text-ink-primary hover:bg-[#FDF5ED]',
                  )}
                >
                  {f.label}
                </button>
              );
            })}
          </div>

          {unreadCount > 0 && (
            <button
              type="button"
              onClick={markAllRead}
              className="inline-flex h-9 items-center gap-1.5 rounded-full border border-hairline bg-white px-4 text-[13px] font-medium text-ink-primary hover:bg-[#FDF5ED]"
            >
              <CheckCheck className="h-4 w-4 text-[#F27024]" strokeWidth={1.9} />
              {tr('Mark all read')}
            </button>
          )}
        </div>

        {/* Notifications List */}
        <div className="space-y-3">
          {filtered.length === 0 ? (
            <Card className="p-6 text-[13.5px] text-ink-secondary">
              No notifications in this category.
            </Card>
          ) : (
            filtered.map((n) => {
              const isGrace = n.category.includes('grace') || n.category.includes('lapse');
              const isClaim = n.category.includes('claim');
              const isRead = Boolean(n.read) || readIds.has(n.id);
              const Icon = isGrace ? AlertTriangle : isClaim ? FileText : CreditCard;
              const actionHref = isGrace
                ? '/customer/payments'
                : isClaim
                  ? '/customer/claims'
                  : '/customer/payments';
              const actionLabel = isGrace
                ? 'Pay Now'
                : isClaim
                  ? 'Track Claim'
                  : 'View Receipts';

              return (
                <div
                  key={n.id}
                  onClick={() => markOneRead(n.id)}
                  className={cn(
                    'flex cursor-pointer flex-col gap-4 rounded-2xl border bg-white p-5 shadow-card transition-shadow hover:shadow-elevated sm:flex-row sm:items-center sm:justify-between',
                    isRead ? 'border-hairline' : 'border-[#F3CEBA] bg-[#FFFCFA]',
                  )}
                >
                  <div className="flex items-start gap-4">
                    <div
                      className={cn(
                        'flex h-11 w-11 shrink-0 items-center justify-center rounded-xl',
                        isGrace
                          ? 'bg-[#FEF4E6] text-[#B45309]'
                          : isClaim
                            ? 'bg-[#E8F5EC] text-[#1F6E43]'
                            : 'bg-[#FDF0E6] text-[#F27024]',
                      )}
                    >
                      <Icon className="h-5 w-5" strokeWidth={1.9} />
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        {!isRead && (
                          <span className="h-2 w-2 rounded-full bg-[#F27024]" aria-label="Unread" />
                        )}
                        <h2 className="text-[15.5px] font-bold text-ink-primary">{n.title}</h2>
                        <Badge
                          variant={n.channel === 'whatsapp' ? 'success' : 'neutral'}
                          className="text-[11px] uppercase"
                        >
                          {n.channel.replace('_', ' ')}
                        </Badge>
                      </div>
                      <p className="mt-1 text-[13.5px] text-ink-secondary">{n.body}</p>
                      <p className="mt-1.5 text-[12px] tabular-nums text-ink-muted">
                        {formatDateNice(n.createdAt)}
                      </p>
                    </div>
                  </div>

                  <Link
                    href={actionHref}
                    onClick={(e) => e.stopPropagation()}
                    className={cn(
                      'inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-full px-4 text-[13px] font-semibold transition-colors',
                      isGrace
                        ? 'bg-[#F27024] text-white hover:bg-[#D95D1E]'
                        : 'border border-hairline bg-white text-ink-primary hover:bg-[#FDF5ED]',
                    )}
                  >
                    {actionLabel} <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              );
            })
          )}
        </div>
      </div>
    </PortalShell>
  );
}

