'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  CreditCard,
  ShieldCheck,
  Calendar,
  AlertCircle,
  CheckCircle2,
  ArrowRight,
  Download,
  Receipt,
  Bell,
  Lock,
} from 'lucide-react';
import { PortalShell } from '@/components/layout/PortalShell';
import { CUSTOMER_NAV } from '@/components/layout/customer-nav';
import { Badge, Card } from '@/components/ui/primitives';
import { apiFetch } from '@/lib/api';
import { useLanguage } from '@/lib/language';
import { formatINR } from '@/lib/utils';

interface PolicyItem {
  id: string;
  policyNumber: string;
  productName: string;
  sumAssuredInr: number;
  premiumAmountInr: number;
  paymentFrequency: string;
  status: string;
  nextDueDate: string;
  daysToNextDue: number;
}

interface NotificationItem {
  id: string;
  channel: string;
  category: string;
  title: string;
  body: string;
  createdAt: string;
}

interface SandboxReceipt {
  gatewayRef: string;
  policyNumber: string;
  amountInr: number;
  status: string;
  paidAt: string;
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

export default function PremiumPaymentsPage() {
  const { tr } = useLanguage();
  const [policies, setPolicies] = useState<PolicyItem[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [recentReceipts, setRecentReceipts] = useState<SandboxReceipt[]>([]);
  const [payingId, setPayingId] = useState<string | null>(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  async function loadData() {
    const [p, n] = await Promise.all([
      apiFetch<PolicyItem[]>('/policies'),
      apiFetch<NotificationItem[]>('/policies/notifications'),
    ]);
    setPolicies(p);
    setNotifications(n);
  }

  useEffect(() => {
    loadData().catch((err: Error) => setError(err.message));
  }, []);

  async function handlePay(policy: PolicyItem) {
    setError('');
    setMessage('');
    setPayingId(policy.id);
    try {
      const res = await apiFetch<{
        receipt: {
          gatewayRef: string;
          policyNumber: string;
          amountInr: number;
          status: string;
        };
      }>(`/policies/${policy.id}/pay-sandbox`, { method: 'POST' });

      const receipt: SandboxReceipt = {
        ...res.receipt,
        paidAt: new Date().toISOString(),
      };
      setRecentReceipts((prev) => [receipt, ...prev]);
      setMessage(
        `Sandbox payment recorded for ${policy.policyNumber} (${receipt.gatewayRef}).`,
      );
      await loadData();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setPayingId(null);
    }
  }

  function downloadReceipt(r: SandboxReceipt) {
    const content = [
      'SurakshaSetu — Sandbox Payment Receipt (Demo Mode)',
      '==================================================',
      `Receipt Ref: ${r.gatewayRef}`,
      `Policy No.: ${r.policyNumber}`,
      `Amount: ${formatINR(r.amountInr)}`,
      `Status: ${r.status}`,
      `Date: ${new Date(r.paidAt).toLocaleString()}`,
      '',
      'Note: Simulated sandbox transaction only. No real funds were charged.',
    ].join('\n');

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${r.gatewayRef}.txt`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  const totalPremium = policies.reduce((acc, p) => acc + p.premiumAmountInr, 0);
  const duePolicies = policies.filter(
    (p) => p.status !== 'active' || p.daysToNextDue <= 7,
  );
  const dueAmount = duePolicies.reduce((acc, p) => acc + p.premiumAmountInr, 0);
  const earliest = [...policies].sort((a, b) =>
    a.nextDueDate.localeCompare(b.nextDueDate),
  )[0];
  const paymentNotifications = notifications.filter(
    (n) => n.category === 'payment_receipt',
  );

  return (
    <PortalShell portalName="Customer Portal" navItems={CUSTOMER_NAV}>
      <div className="space-y-5">
        {error && (
          <Card className="border-status-warning bg-status-warningBg py-3 text-[13px] text-status-warning">
            Please <Link href="/login" className="font-semibold underline">sign in</Link> with a demo Customer account to manage payments ({error}).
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
              <div className="inline-flex items-center gap-2 rounded-full bg-[#FDF0E6] px-3 py-1 text-[12px] font-semibold text-[#D95D1E]">
                <CreditCard className="h-4 w-4" strokeWidth={2} />
                {tr('Sandbox Payment Center')}
              </div>
              <h1 className="mt-3 text-[28px] font-bold leading-tight tracking-tight text-ink-primary sm:text-[34px]">
                {tr('Premium Payments')}
              </h1>
              <p className="mt-1 text-[14.5px] text-ink-secondary">
                {tr('Stay ahead of due dates, clear grace-period premiums, and track sandbox receipts in one place.')}
              </p>

              <div className="mt-5 flex flex-wrap items-center gap-5 text-[12.5px] font-medium text-ink-primary">
                <span className="inline-flex items-center gap-2">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#E8F5EC] text-[#1F6E43]">
                    <ShieldCheck className="h-4 w-4" strokeWidth={2} />
                  </span>
                  <span>
                    Zero Hidden
                    <br />
                    Charges
                  </span>
                </span>
                <span className="hidden h-7 w-px bg-hairline sm:block" />
                <span className="inline-flex items-center gap-2">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#FDF0E6] text-[#F27024]">
                    <Receipt className="h-4 w-4" strokeWidth={2} />
                  </span>
                  <span>
                    Instant Sandbox
                    <br />
                    Receipts
                  </span>
                </span>
                <span className="hidden h-7 w-px bg-hairline sm:block" />
                <span className="inline-flex items-center gap-2">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#FDF0E6] text-[#F27024]">
                    <Bell className="h-4 w-4" strokeWidth={2} />
                  </span>
                  <span>
                    Grace-Period
                    <br />
                    Reminders
                  </span>
                </span>
              </div>
            </div>

            <div className="relative hidden h-44 items-center justify-center md:col-span-4 md:flex">
              <div className="flex h-28 w-28 items-center justify-center rounded-3xl border border-[#F3CEBA] bg-white text-[#F27024] shadow-elevated">
                <CreditCard className="h-14 w-14" strokeWidth={1.6} />
              </div>
            </div>
          </div>
        </div>

        {/* 3 KPI Cards */}
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="flex items-center gap-3.5 rounded-2xl border border-hairline bg-white p-4 shadow-card">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#FDF0E6] text-[#F27024]">
              <CreditCard className="h-6 w-6" strokeWidth={1.9} />
            </div>
            <div>
              <p className="text-[12.5px] font-medium text-ink-secondary">
                {tr('Total Monthly Premium')}
              </p>
              <p className="text-[24px] font-bold leading-tight tracking-tight tabular-nums text-ink-primary">
                {formatINR(totalPremium)}
              </p>
              <p className="text-[11.5px] text-ink-muted">
                Across {policies.length} {policies.length === 1 ? 'policy' : 'policies'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3.5 rounded-2xl border border-hairline bg-white p-4 shadow-card">
            <div
              className={
                duePolicies.length > 0
                  ? 'flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#FEF4E6] text-[#B45309]'
                  : 'flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#E8F5EC] text-[#1F6E43]'
              }
            >
              {duePolicies.length > 0 ? (
                <AlertCircle className="h-6 w-6" strokeWidth={1.9} />
              ) : (
                <CheckCircle2 className="h-6 w-6" strokeWidth={1.9} />
              )}
            </div>
            <div>
              <p className="text-[12.5px] font-medium text-ink-secondary">
                {tr('Due Soon / Grace Period')}
              </p>
              <p className="text-[24px] font-bold leading-tight tracking-tight tabular-nums text-ink-primary">
                {formatINR(dueAmount)}
              </p>
              <p className="text-[11.5px] text-ink-muted">
                {duePolicies.length} {duePolicies.length === 1 ? 'policy needs' : 'policies need'} attention
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3.5 rounded-2xl border border-hairline bg-white p-4 shadow-card">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#EBF3FE] text-[#2563EB]">
              <Calendar className="h-6 w-6" strokeWidth={1.9} />
            </div>
            <div>
              <p className="text-[12.5px] font-medium text-ink-secondary">
                {tr('Next Scheduled Due')}
              </p>
              <p className="text-[20px] font-bold leading-tight tracking-tight tabular-nums text-ink-primary">
                {earliest ? formatDateNice(earliest.nextDueDate) : '—'}
              </p>
              <p className="text-[11.5px] text-ink-muted">
                {earliest ? earliest.policyNumber : 'No upcoming dues'}
              </p>
            </div>
          </div>
        </div>

        {/* Upcoming & Overdue Payments */}
        <Card className="p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-[18px] font-bold text-ink-primary">
                {tr('Policy Payment Schedule')}
              </h2>
              <p className="text-[13px] text-ink-secondary">
                Select any policy below to run a simulated sandbox payment.
              </p>
            </div>
            <Link
              href="/customer/health"
              className="inline-flex items-center gap-1 text-[13px] font-semibold text-[#F27024] hover:underline"
            >
              View Policy Health <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="mt-4 space-y-3">
            {policies.map((p) => {
              const isUrgent = p.status !== 'active' || p.daysToNextDue <= 7;
              return (
                <div
                  key={p.id}
                  className="flex flex-col gap-4 rounded-2xl border border-hairline bg-[#FCFBF9] p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex items-start gap-3.5">
                    <div
                      className={
                        isUrgent
                          ? 'flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#FEF4E6] text-[#B45309]'
                          : 'flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#E8F5EC] text-[#1F6E43]'
                      }
                    >
                      <ShieldCheck className="h-5 w-5" strokeWidth={1.9} />
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-[15.5px] font-bold text-ink-primary">
                          {displayPlanName(p.productName)}
                        </h3>
                        <Badge variant={p.status === 'active' ? 'success' : 'warning'} className="text-[11px]">
                          {p.status === 'active' ? 'Active' : 'Grace Period'}
                        </Badge>
                      </div>
                      <p className="mt-0.5 font-mono text-[12px] text-ink-muted">
                        {p.policyNumber}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-6 sm:justify-end">
                    <div>
                      <p className="text-[11.5px] text-ink-muted">Due Date</p>
                      <p className="text-[14px] font-bold tabular-nums text-ink-primary">
                        {formatDateNice(p.nextDueDate)}
                      </p>
                      <p className="text-[11px] text-ink-secondary">
                        {p.daysToNextDue < 0
                          ? `Overdue by ${Math.abs(p.daysToNextDue)} days`
                          : `In ${p.daysToNextDue} days`}
                      </p>
                    </div>

                    <div>
                      <p className="text-[11.5px] text-ink-muted">Amount</p>
                      <p className="text-[18px] font-bold tabular-nums text-ink-primary">
                        {formatINR(p.premiumAmountInr)}
                      </p>
                      <p className="text-[11px] capitalize text-ink-secondary">
                        {p.paymentFrequency}
                      </p>
                    </div>

                    <button
                      type="button"
                      disabled={payingId === p.id}
                      onClick={() => handlePay(p)}
                      className="inline-flex h-10 shrink-0 items-center gap-2 rounded-full bg-[#F27024] px-5 text-[13px] font-semibold text-white shadow-sm transition-colors hover:bg-[#D95D1E] disabled:opacity-60"
                    >
                      <CreditCard className="h-4 w-4" strokeWidth={1.9} />
                      {payingId === p.id ? '...' : tr('Pay Now')}
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>

        {/* Payment Receipts & History */}
        <Card className="p-6">
          <div className="flex items-center gap-2">
            <Receipt className="h-4 w-4 text-[#F27024]" strokeWidth={2} />
            <h2 className="text-[16px] font-bold text-ink-primary">
              {tr('Sandbox Payment History & Receipts')}
            </h2>
          </div>

          {recentReceipts.length === 0 && paymentNotifications.length === 0 ? (
            <p className="mt-3 text-[13.5px] text-ink-secondary">
              No sandbox payments recorded yet in this session. Use <strong>Pay Now</strong> above to test a simulated payment and generate a receipt.
            </p>
          ) : (
            <div className="mt-4 divide-y divide-hairline">
              {recentReceipts.map((r) => (
                <div
                  key={r.gatewayRef}
                  className="flex flex-wrap items-center justify-between gap-3 py-3 text-[13px]"
                >
                  <div>
                    <p className="font-mono font-semibold text-ink-primary">
                      {r.gatewayRef}
                    </p>
                    <p className="text-[12px] text-ink-secondary">
                      Policy {r.policyNumber} · {new Date(r.paidAt).toLocaleString()}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-bold tabular-nums text-ink-primary">
                      {formatINR(r.amountInr)}
                    </span>
                    <Badge variant="success">Completed</Badge>
                    <button
                      type="button"
                      onClick={() => downloadReceipt(r)}
                      className="inline-flex h-8 items-center gap-1.5 rounded-full border border-hairline bg-white px-3 text-[12px] font-medium text-ink-primary hover:bg-[#FDF5ED]"
                    >
                      <Download className="h-3.5 w-3.5" />
                      Receipt
                    </button>
                  </div>
                </div>
              ))}

              {paymentNotifications.map((n) => (
                <div
                  key={n.id}
                  className="flex flex-wrap items-center justify-between gap-3 py-3 text-[13px]"
                >
                  <div>
                    <p className="font-semibold text-ink-primary">{n.title}</p>
                    <p className="text-[12px] text-ink-secondary">{n.body}</p>
                  </div>
                  <Badge variant="neutral">{formatDateNice(n.createdAt)}</Badge>
                </div>
              ))}
            </div>
          )}

          <p className="mt-4 flex items-center gap-1.5 border-t border-hairline pt-3 text-[12px] text-ink-muted">
            <Lock className="h-3.5 w-3.5" />
            Demo Mode: Simulated sandbox transactions only — no real money is debited and no actual policy is modified.
          </p>
        </Card>
      </div>
    </PortalShell>
  );
}

