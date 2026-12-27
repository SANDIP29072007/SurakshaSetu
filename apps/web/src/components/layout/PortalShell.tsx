'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Menu,
  X,
  LogOut,
  Home,
  ShieldCheck,
  Lock,
  Bell,
  Headphones,
  MessageCircle,
  Globe,
} from 'lucide-react';
import { SurakshaSetuLogo } from '@/components/brand/SurakshaSetuLogo';
import { Badge } from '@/components/ui/primitives';
import { apiFetch, clearSession, getSessionUser, SessionUser } from '@/lib/api';
import { LANG_OPTIONS, Lang, useLanguage } from '@/lib/language';
import { cn } from '@/lib/utils';

export interface NavItem {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  badge?: string;
}

interface PortalShellProps {
  portalName: string;
  navItems: NavItem[];
  children: React.ReactNode;
}

export function PortalShell({
  portalName,
  navItems,
  children,
}: PortalShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [user, setUser] = useState<SessionUser | null>(null);
  const [unreadCount, setUnreadCount] = useState(0);
  const { lang, setLang, t, tr } = useLanguage();

  useEffect(() => {
    const u = getSessionUser();
    setUser(u);
    if (!u || u.role !== 'CUSTOMER') return;

    const refresh = () => {
      apiFetch<{ read?: boolean }[]>('/policies/notifications')
        .then((list) => setUnreadCount(list.filter((n) => !n.read).length))
        .catch(() => undefined);
    };
    refresh();
    window.addEventListener('ss-notifications-updated', refresh);
    return () => window.removeEventListener('ss-notifications-updated', refresh);
  }, []);

  function handleLogout() {
    clearSession();
    router.push('/login');
  }

  return (
    <div
      className="flex min-h-screen flex-col"
      style={{
        background: 'linear-gradient(180deg, #F8FAFC 0%, #FFFFFF 35%, #FDF8F4 100%)',
      }}
    >
      {/* Top Bar */}
      <header className="sticky top-0 z-30 border-b border-hairline bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex h-[68px] max-w-[1360px] items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-4">
            <Link href="/">
              <SurakshaSetuLogo showTagline />
            </Link>
            <Badge variant="saffron" className="hidden sm:inline-flex">
              {tr(portalName)}
            </Badge>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="hidden items-center gap-1.5 rounded-full border border-hairline bg-white px-3.5 py-1.5 text-[13px] font-medium text-ink-primary hover:bg-[#FDF5ED] sm:inline-flex"
            >
              <Home className="h-3.5 w-3.5 text-[#F27024]" strokeWidth={1.75} />
              {t.shell.home}
            </Link>

            <div className="hidden items-center gap-1.5 rounded-full border border-hairline bg-white px-3 py-1.5 text-[12.5px] font-medium text-ink-primary sm:inline-flex">
              <Globe className="h-3.5 w-3.5 text-ink-secondary" strokeWidth={1.75} />
              <select
                aria-label="Global language"
                value={lang}
                onChange={(e) => setLang(e.target.value as Lang)}
                className="cursor-pointer bg-transparent outline-none"
              >
                {LANG_OPTIONS.map((o) => (
                  <option key={o.code} value={o.code}>
                    {o.short}
                  </option>
                ))}
              </select>
            </div>

            <Link
              href="/customer/notifications"
              aria-label="Notifications"
              className="relative hidden rounded-full border border-hairline p-2 text-ink-secondary hover:bg-[#FDF5ED] sm:inline-flex"
            >
              <Bell className="h-4 w-4" strokeWidth={1.75} />
              {unreadCount > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-[#F27024] text-[10px] font-bold text-white">
                  {unreadCount}
                </span>
              )}
            </Link>

            {user ? (
              <div className="flex items-center gap-2.5">
                <div className="hidden text-right sm:block">
                  <p className="text-[13px] font-semibold text-ink-primary">{user.fullName}</p>
                  <p className="font-mono text-[11px] text-ink-muted">{user.role}</p>
                </div>
                <button
                  onClick={handleLogout}
                  title={t.shell.signOut}
                  className="inline-flex items-center gap-1.5 rounded-full border border-hairline bg-white px-3 py-1.5 text-[13px] font-medium text-ink-secondary hover:bg-[#FDF5ED] hover:text-ink-primary"
                >
                  <LogOut className="h-3.5 w-3.5" strokeWidth={1.75} />
                  <span className="hidden sm:inline">{t.shell.signOut}</span>
                </button>
              </div>
            ) : (
              <Link
                href="/login"
                className="rounded-full bg-[#F27024] px-4 py-1.5 text-[13px] font-semibold text-white hover:bg-[#D95D1E]"
              >
                {t.shell.login}
              </Link>
            )}

            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="rounded-lg border border-hairline p-2 text-ink-primary lg:hidden"
              aria-label="Toggle menu"
            >
              {mobileOpen ? (
                <X className="h-5 w-5" strokeWidth={1.5} />
              ) : (
                <Menu className="h-5 w-5" strokeWidth={1.5} />
              )}
            </button>
          </div>
        </div>
      </header>

      {mobileOpen && (
        <div className="border-b border-hairline bg-white p-4 lg:hidden">
          <nav className="space-y-1">
            {navItems.map((item) => {
              const baseHref = item.href.split('#')[0];
              const active = pathname === baseHref && !item.href.includes('#');
              return (
                <Link
                  key={item.label}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    'flex h-10 items-center justify-between rounded-xl px-3 text-[14px] font-medium',
                    active
                      ? 'bg-gradient-to-r from-[#F27024] to-[#FB923C] font-semibold text-white'
                      : 'text-ink-secondary',
                  )}
                >
                  <span className="flex items-center gap-2.5">
                    <item.icon className="h-4 w-4" strokeWidth={1.75} />
                    <span>{tr(item.label)}</span>
                  </span>
                </Link>
              );
            })}
            {user && (
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  handleLogout();
                }}
                className="flex h-10 w-full items-center gap-2.5 rounded-xl px-3 text-[14px] font-medium text-status-danger hover:bg-status-dangerBg"
              >
                <LogOut className="h-4 w-4" strokeWidth={1.75} />
                <span>{t.shell.logout}</span>
              </button>
            )}
          </nav>
        </div>
      )}

      {/* Body Grid */}
      <div className="mx-auto flex w-full max-w-[1360px] flex-1 gap-5 px-4 py-5 sm:px-6">
        <aside className="hidden w-56 shrink-0 lg:block">
          <div className="sticky top-[84px] flex flex-col gap-4">
            <div className="rounded-2xl border border-hairline bg-white p-2.5 shadow-card">
              <nav className="space-y-0.5">
                {navItems.map((item) => {
                  const baseHref = item.href.split('#')[0];
                  const active = pathname === baseHref && !item.href.includes('#');
                  return (
                    <Link
                      key={item.label}
                      href={item.href}
                      className={cn(
                        'flex h-9 items-center justify-between rounded-xl px-3 text-[13px] font-medium transition-colors',
                        active
                          ? 'bg-gradient-to-r from-[#F27024] to-[#FB923C] font-semibold text-white shadow-sm'
                          : 'text-ink-secondary hover:bg-[#FDF8F4] hover:text-ink-primary',
                      )}
                    >
                      <span className="flex items-center gap-2.5 truncate">
                        <item.icon
                          className={cn('h-4 w-4 shrink-0', active ? 'text-white' : 'text-ink-secondary')}
                          strokeWidth={1.75}
                        />
                        <span className="truncate">{tr(item.label)}</span>
                      </span>
                      {item.href === '/customer/notifications' && unreadCount > 0 && (
                        <span className="flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#F27024] px-1 text-[10px] font-bold text-white">
                          {unreadCount}
                        </span>
                      )}
                    </Link>
                  );
                })}
              </nav>
              {user && (
                <div className="mt-2 border-t border-hairline pt-2">
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex h-9 w-full items-center gap-2.5 rounded-xl px-3 text-[13px] font-semibold text-status-danger transition-colors hover:bg-status-dangerBg"
                  >
                    <LogOut className="h-4 w-4 shrink-0" strokeWidth={1.75} />
                    <span>{t.shell.logout}</span>
                  </button>
                </div>
              )}
            </div>

            <Link
              href="/customer/understand"
              className="flex items-center justify-between rounded-2xl border border-[#F3CEBA] bg-[#FDF5ED] p-3.5 transition-colors hover:bg-[#FDECE0]"
            >
              <div className="flex items-center gap-2.5">
                <Headphones className="h-5 w-5 shrink-0 text-ink-primary" strokeWidth={1.75} />
                <div className="leading-tight">
                  <p className="text-[11px] font-semibold text-ink-primary">{t.shell.needHelp}</p>
                  <p className="text-[11px] font-bold text-ink-primary">{t.shell.callText}</p>
                  <p className="text-[10.5px] text-ink-secondary">{t.shell.askAi}</p>
                </div>
              </div>
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#25D366] text-white">
                <MessageCircle className="h-3.5 w-3.5" strokeWidth={2} />
              </span>
            </Link>
          </div>
        </aside>

        <main className="min-w-0 flex-1">{children}</main>
      </div>

      {/* Footer */}
      <footer className="relative mt-auto overflow-hidden border-t border-hairline bg-white/95">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-6 -right-6 h-14 w-24 rounded-tl-[56px] bg-gradient-to-tr from-[#F27024] to-[#FB923C]"
        />
        <div className="relative mx-auto flex max-w-[1360px] flex-wrap items-center justify-between gap-4 px-4 py-3.5 pr-32 text-[13px] text-ink-secondary sm:px-6 sm:pr-36">
          <div className="flex flex-wrap items-center gap-4">
            <span className="font-semibold text-ink-primary">
              Suraksha<span className="text-[#F27024]">Setu</span>
            </span>
            <span className="text-hairline">|</span>
            <span className="inline-flex items-center gap-1.5 font-medium">
              <ShieldCheck className="h-4 w-4 text-ink-primary" strokeWidth={1.75} />
              {t.shell.secure}
            </span>
            <span className="text-hairline">|</span>
            <span className="inline-flex items-center gap-1.5 font-medium">
              <Lock className="h-4 w-4 text-ink-primary" strokeWidth={1.75} />
              {t.shell.trusted}
            </span>
            <span className="text-hairline">|</span>
            <span className="text-[12px] text-ink-muted">{t.shell.demoMode}</span>
          </div>
          <p className="italic text-ink-secondary">
            {t.shell.tagline}
          </p>
        </div>
      </footer>
    </div>
  );
}
