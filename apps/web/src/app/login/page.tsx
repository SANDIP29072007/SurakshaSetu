'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  User,
  UserCheck,
  Settings,
  Crown,
  Phone,
  Lock,
  Eye,
  EyeOff,
  LogIn,
  MessageCircle,
  Mic,
  ShieldCheck,
  HeartPulse,
  FileText,
  Check,
  Home,
  Globe,
} from 'lucide-react';
import { SurakshaSetuLogo } from '@/components/brand/SurakshaSetuLogo';
import { apiFetch, SessionUser, setSession } from '@/lib/api';
import { LANG_OPTIONS, Lang, useLanguage } from '@/lib/language';
import { cn } from '@/lib/utils';

type RoleTab = SessionUser['role'];

const ROLE_TABS: {
  role: RoleTab;
  label: string;
  demoPhone: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
}[] = [
  { role: 'CUSTOMER', label: 'Customer', demoPhone: '+919876543210', icon: User },
  { role: 'AGENT', label: 'Agent', demoPhone: '+919811112222', icon: UserCheck },
  { role: 'OPS', label: 'Operations', demoPhone: '+919822224444', icon: Settings },
  { role: 'ADMIN', label: 'Admin', demoPhone: '+919833335555', icon: Crown },
];

const ROLE_ROUTES: Record<RoleTab, string> = {
  CUSTOMER: '/customer',
  AGENT: '/agent',
  OPS: '/ops',
  ADMIN: '/admin',
};

export default function LoginPage() {
  const router = useRouter();
  const { lang, setLang, t, tr } = useLanguage();
  const [activeRole, setActiveRole] = useState<RoleTab>('CUSTOMER');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [isSignup, setIsSignup] = useState(false);
  const [loading, setLoading] = useState(false);
  const [info, setInfo] = useState('');
  const [error, setError] = useState('');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setInfo('');
    setLoading(true);
    try {
      const rawPhone = phone.replace(/[\s-]/g, '').trim();
      const cleanPhone = /^\d{10}$/.test(rawPhone) ? `+91${rawPhone}` : rawPhone;
      const cleanPass = password.trim();

      if (isSignup && cleanPhone && !cleanPass) {
        const res = await apiFetch<{ demoHint?: string }>('/auth/otp/request', {
          method: 'POST',
          body: JSON.stringify({ phone: cleanPhone }),
        });
        setInfo(res.demoHint ? `${res.demoHint} — enter it in Password/OTP to continue.` : 'OTP sent.');
        return;
      }

      if (cleanPhone && cleanPass) {
        const res = await apiFetch<{ accessToken: string; user: SessionUser }>(
          '/auth/otp/verify',
          {
            method: 'POST',
            body: JSON.stringify({ phone: cleanPhone, otp: cleanPass }),
          },
        );
        if (!isSignup && res.user.role !== activeRole) {
          const expected = ROLE_TABS.find((t) => t.role === activeRole)?.demoPhone;
          setError(
            `This number belongs to a ${res.user.role} account. Use ${expected} for ${activeRole}, or leave blank for 1-click demo login.`,
          );
          return;
        }
        setSession(res.accessToken, res.user);
        router.push(ROLE_ROUTES[res.user.role]);
      } else {
        const res = await apiFetch<{ accessToken: string; user: SessionUser }>(
          '/auth/demo-login',
          {
            method: 'POST',
            body: JSON.stringify({ role: activeRole }),
          },
        );
        setSession(res.accessToken, res.user);
        router.push(ROLE_ROUTES[res.user.role]);
      }
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }

  async function handleForgotOrOtp() {
    setError('');
    const targetPhone =
      phone.trim() ||
      ROLE_TABS.find((t) => t.role === activeRole)?.demoPhone ||
      '+919876543210';
    try {
      const res = await apiFetch<{ demoHint?: string }>('/auth/otp/request', {
        method: 'POST',
        body: JSON.stringify({ phone: targetPhone }),
      });
      setPhone(targetPhone);
      setInfo(res.demoHint || 'OTP sent to your mobile number.');
    } catch (err) {
      setError((err as Error).message);
    }
  }

  return (
    <div
      className="relative flex min-h-screen flex-col justify-between overflow-hidden"
      style={{
        background:
          'linear-gradient(180deg, #F6F9FC 0%, #FFFFFF 45%, #FDF5ED 100%)',
      }}
    >
      {/* Smooth full-width bottom orange wave SVG (no abrupt box seam) */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 220"
        preserveAspectRatio="none"
        className="pointer-events-none absolute bottom-11 left-0 h-44 w-full"
      >
        <defs>
          <linearGradient id="loginWave" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#F27024" stopOpacity="0.95" />
            <stop offset="48%" stopColor="#FB923C" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#FDECE0" stopOpacity="0.15" />
          </linearGradient>
        </defs>
        <path
          d="M0,40 C260,120 480,185 880,165 C1150,152 1320,120 1440,95 L1440,220 L0,220 Z"
          fill="url(#loginWave)"
        />
      </svg>

      {/* Top Bar */}
      <header className="relative z-10 mx-auto flex w-full max-w-[1280px] items-center justify-between px-4 pt-5 sm:px-8">
        <Link href="/">
          <SurakshaSetuLogo showTagline />
        </Link>
        <div className="flex items-center gap-3">
          <p className="hidden text-[15px] font-medium text-ink-primary md:block">
            {t.login.taglinePre}{' '}
            <span className="relative inline-block font-semibold">
              {t.login.taglineHighlight}
              <svg
                viewBox="0 0 110 10"
                className="absolute -bottom-1.5 left-0 w-full"
                fill="none"
              >
                <path
                  d="M2 7C32 2 74 1 108 5"
                  stroke="#F27024"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
              </svg>
            </span>
          </p>
          <div className="inline-flex h-9 items-center gap-1.5 rounded-full border border-hairline bg-white px-3 text-[12.5px] font-medium text-ink-primary shadow-sm">
            <Globe className="h-3.5 w-3.5 text-ink-secondary" strokeWidth={1.75} />
            <select
              aria-label="Language"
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
            href="/"
            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-hairline bg-white px-4 text-[13px] font-semibold text-ink-primary shadow-sm transition-colors hover:bg-[#FDF5ED]"
          >
            <Home className="h-3.5 w-3.5 text-[#F27024]" strokeWidth={2} />
            {t.login.goHome}
          </Link>
        </div>
      </header>

      {/* Main Split Content */}
      <main className="relative z-10 mx-auto grid w-full max-w-[1280px] flex-1 items-center gap-8 px-4 py-6 sm:px-8 lg:grid-cols-12">
        {/* Left Column: Headline, 4 Stage Icons & Family Visual */}
        <div className="flex flex-col justify-between lg:col-span-6">
          <div>
            <h1 className="text-[32px] font-bold leading-tight tracking-tight text-ink-primary sm:text-[40px]">
              {t.login.hero1}
              <span className="block text-[#F27024]">
                {t.login.hero2}
              </span>
            </h1>
            <p className="mt-2.5 max-w-md text-[15px] text-ink-secondary">
              {t.login.heroSub}
            </p>

            {/* 4 Mini Stage Pillars */}
            <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4 sm:gap-2">
              {[
                {
                  icon: Mic,
                  bg: 'bg-[#FDF0E6] text-[#F27024]',
                  title: t.stages.samjhoTitle,
                  sub: t.stages.samjhoSub,
                },
                {
                  icon: ShieldCheck,
                  bg: 'bg-[#E8F5EC] text-[#1F6E43]',
                  title: t.stages.kharidoTitle,
                  sub: t.stages.kharidoSub,
                },
                {
                  icon: HeartPulse,
                  bg: 'bg-[#FDECE6] text-[#F27024]',
                  title: t.stages.bharosaTitle,
                  sub: t.stages.bharosaSub,
                },
                {
                  icon: FileText,
                  bg: 'bg-[#FDF0E6] text-[#F27024]',
                  title: t.stages.claimTitle,
                  sub: t.stages.claimSub,
                },
              ].map((item, idx) => (
                <div
                  key={item.title}
                  className={cn(
                    'flex flex-col items-center text-center',
                    idx > 0 && 'sm:border-l sm:border-hairline sm:pl-2',
                  )}
                >
                  <div
                    className={cn(
                      'flex h-10 w-10 items-center justify-center rounded-full',
                      item.bg,
                    )}
                  >
                    <item.icon className="h-5 w-5" strokeWidth={1.75} />
                  </div>
                  <p className="mt-1.5 text-[13px] font-bold text-ink-primary">
                    {item.title}
                  </p>
                  <p className="text-[11px] text-ink-secondary">{item.sub}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Family Image + 2047 Pill */}
          <div className="relative mt-5">
            <div className="overflow-hidden rounded-2xl shadow-sm">
              <img
                src="/images/login-family.jpg"
                alt="Happy Indian family using SurakshaSetu"
                className="h-[260px] w-full object-cover object-center sm:h-[290px]"
              />
            </div>
            <div className="relative z-10 -mt-5 ml-3 inline-flex items-center gap-2 rounded-full border border-hairline bg-white/95 px-4 py-1.5 text-[12px] font-medium text-ink-primary shadow-sm">
              <ShieldCheck className="h-4 w-4 text-ink-primary" strokeWidth={2} />
              <span>Insurance for All by 2047</span>
              <span className="text-ink-muted">|</span>
              <span>Digital India ka Surakshit Kadam</span>
            </div>
          </div>
        </div>

        {/* Right Column: Login Card */}
        <div className="flex justify-center lg:col-span-6 lg:justify-end">
          <div className="w-full max-w-[460px] rounded-2xl border border-hairline bg-white p-6 shadow-elevated sm:p-8">
            <div className="text-center">
              <h2 className="text-[26px] font-bold text-ink-primary">
                {isSignup ? t.login.createAccount : t.login.welcomeBack}
              </h2>
              <p className="mt-1 text-[14px] text-ink-secondary">
                {isSignup ? t.login.subSignup : t.login.subLogin}
              </p>
            </div>

            {/* 4 Role Tabs */}
            <div className="mt-6 grid grid-cols-4 border-b border-hairline">
              {ROLE_TABS.map((tab) => {
                const active = activeRole === tab.role;
                return (
                  <button
                    key={tab.role}
                    type="button"
                    onClick={() => {
                      setActiveRole(tab.role);
                      setPhone(tab.demoPhone);
                      setPassword('123456');
                      setError('');
                      setInfo('');
                    }}
                    className={cn(
                      'flex items-center justify-center gap-1.5 pb-3 text-[13px] font-medium transition-colors',
                      active
                        ? 'border-b-2 border-[#F27024] font-semibold text-[#F27024]'
                        : 'text-ink-secondary hover:text-ink-primary',
                    )}
                  >
                    <tab.icon className="h-4 w-4" strokeWidth={1.75} />
                    <span>{tr(tab.label)}</span>
                  </button>
                );
              })}
            </div>

            {error && (
              <div className="mt-4 rounded-lg bg-status-dangerBg p-3 text-[13px] text-status-danger">
                {error}
              </div>
            )}
            {info && (
              <div className="mt-4 rounded-lg bg-status-successBg p-3 text-[13px] text-status-success">
                {info}
              </div>
            )}

            <form onSubmit={handleSubmit} autoComplete="off" className="mt-4 space-y-4">
              <div className="rounded-lg bg-[#FDF5ED] px-3 py-2 text-center text-[12px] text-ink-secondary">
                {t.login.demoPrefix} {tr(ROLE_TABS.find((tab) => tab.role === activeRole)?.label || '')}:{' '}
                <span className="font-semibold text-ink-primary">
                  {ROLE_TABS.find((tab) => tab.role === activeRole)?.demoPhone}
                </span>{' '}
                · {t.login.otpWord} <span className="font-semibold text-ink-primary">123456</span>
              </div>
              <div>
                <label className="mb-1.5 block text-[13px] font-semibold text-ink-primary">
                  {t.login.mobileLabel}
                </label>
                <div className="relative">
                  <Phone
                    className="absolute left-3.5 top-3 h-4 w-4 text-ink-secondary"
                    strokeWidth={1.75}
                  />
                  <input
                    type="text"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder={t.login.mobilePlaceholder}
                    className="h-11 w-full rounded-lg border border-hairline bg-[#F8F9FA] pl-10 pr-4 text-[14px] text-ink-primary placeholder:text-ink-muted focus:border-[#F27024] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#F27024]/20"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-[13px] font-semibold text-ink-primary">
                  {t.login.passwordLabel}
                </label>
                <div className="relative">
                  <Lock
                    className="absolute left-3.5 top-3 h-4 w-4 text-ink-secondary"
                    strokeWidth={1.75}
                  />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={t.login.passwordPlaceholder}
                    className="h-11 w-full rounded-lg border border-hairline bg-[#F8F9FA] pl-10 pr-10 text-[14px] text-ink-primary placeholder:text-ink-muted focus:border-[#F27024] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#F27024]/20"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label="Toggle password visibility"
                    className="absolute right-3 top-3 text-ink-secondary hover:text-ink-primary"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" strokeWidth={1.75} />
                    ) : (
                      <Eye className="h-4 w-4" strokeWidth={1.75} />
                    )}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between text-[13px]">
                <button
                  type="button"
                  onClick={() => setRememberMe(!rememberMe)}
                  className="inline-flex items-center gap-2 text-ink-primary"
                >
                  <span
                    className={cn(
                      'flex h-4 w-4 items-center justify-center rounded border',
                      rememberMe
                        ? 'border-[#F27024] bg-[#F27024] text-white'
                        : 'border-hairline bg-white',
                    )}
                  >
                    {rememberMe && <Check className="h-3 w-3" strokeWidth={2.5} />}
                  </span>
                  {t.login.rememberMe}
                </button>
                <button
                  type="button"
                  onClick={handleForgotOrOtp}
                  className="font-medium text-[#F27024] hover:underline"
                >
                  {t.login.forgotPassword}
                </button>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#F27024] text-[15px] font-semibold text-white shadow-sm transition-colors hover:bg-[#D95D1E] disabled:opacity-60"
              >
                <LogIn className="h-4 w-4" strokeWidth={2} />
                {loading ? t.login.signingIn : isSignup ? t.login.signupBtn : t.login.loginBtn}
              </button>
            </form>

            <div className="my-4 flex items-center gap-3">
              <div className="h-px flex-1 bg-hairline" />
              <span className="text-[12px] font-medium text-ink-muted">{t.login.or}</span>
              <div className="h-px flex-1 bg-hairline" />
            </div>

            <Link
              href="/customer/understand"
              className="flex h-11 w-full items-center justify-center gap-2.5 rounded-lg border border-hairline bg-white text-[14px] font-semibold text-ink-primary transition-colors hover:bg-surface-secondary"
            >
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#25D366] text-white">
                <MessageCircle className="h-3.5 w-3.5" strokeWidth={2} />
              </span>
              {t.login.whatsappBtn}
            </Link>

            <p className="mt-5 text-center text-[13px] text-ink-secondary">
              {isSignup ? `${t.login.haveAccount} ` : `${t.login.newUser} `}
              <button
                type="button"
                onClick={() => setIsSignup(!isSignup)}
                className="font-semibold text-[#F27024] hover:underline"
              >
                {isSignup ? t.login.loginLink : t.login.createLink}
              </button>
            </p>
          </div>
        </div>
      </main>

      {/* Bottom Footer Strip */}
      <footer className="relative z-10 border-t border-hairline bg-white/95">
        <div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-4 px-4 py-3 text-[13px] text-ink-primary sm:px-8">
          <div className="flex flex-wrap items-center gap-4">
            <SurakshaSetuLogo />
            <span className="text-hairline">|</span>
            <span className="inline-flex items-center gap-1.5 font-medium">
              <ShieldCheck className="h-4 w-4 text-ink-primary" strokeWidth={1.75} />
              {t.login.secure}
            </span>
            <span className="text-hairline">|</span>
            <span className="inline-flex items-center gap-1.5 font-medium">
              <Lock className="h-4 w-4 text-ink-primary" strokeWidth={1.75} />
              {t.login.trusted}
            </span>
            <span className="text-hairline">|</span>
            <span className="inline-flex items-center gap-1.5 font-medium">
              <ShieldCheck className="h-4 w-4 text-ink-primary" strokeWidth={1.75} />
              {t.login.inclusive}
            </span>
          </div>

          <p className="italic text-ink-secondary">
            {t.login.footerTag}
          </p>
        </div>
      </footer>
    </div>
  );
}
