'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
  Home,
  ChevronDown,
  Globe,
  User,
  ShieldCheck,
  Play,
  ArrowRight,
  Mic,
  HeartPulse,
  FileText,
  Users,
  Zap,
  CheckCircle2,
  Handshake,
  Headphones,
  X,
  BookOpen,
  Calculator,
  CreditCard,
  Bell,
  PhoneCall,
  AlertTriangle,
  MessageSquare,
  Umbrella,
  ShieldAlert,
  FolderOpen,
} from 'lucide-react';
import { SurakshaSetuLogo } from '@/components/brand/SurakshaSetuLogo';
import { LANG_OPTIONS, Lang, useLanguage } from '@/lib/language';

type NavMenuKey = 'understand' | 'explore' | 'services' | 'support';

interface NavDropdownItem {
  title: Record<Lang, string>;
  desc: Record<Lang, string>;
  href: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  external?: boolean;
}

const NAV_DROPDOWNS: Record<NavMenuKey, { headerHref: string; items: NavDropdownItem[] }> = {
  understand: {
    headerHref: '/customer/understand',
    items: [
      {
        title: { en: 'Voice AI Saathi', hi: 'वॉइस एआई साथी', gu: 'વોઇસ એઆઈ સાથી', bho: 'वॉइस एआई साथी' },
        desc: {
          en: 'Ask insurance questions in your own language.',
          hi: 'अपनी भाषा में बीमा से जुड़े सवाल पूछें।',
          gu: 'તમારી ભાષામાં વીમા અંગેના પ્રશ્નો પૂછો.',
          bho: 'अपना भाषा में बीमा से जुड़ल सवाल पूछीं।',
        },
        href: '/customer/understand',
        icon: Mic,
      },
      {
        title: { en: 'Term Insurance Basics', hi: 'टर्म इंश्योरेंस की जानकारी', gu: 'ટર્મ ઇન્શ્યોરન્સની માહિતી', bho: 'टर्म इंश्योरेंस जानकारी' },
        desc: {
          en: 'Simple guide to premium, sum assured & nominee.',
          hi: 'प्रीमियम, सम अश्योर्ड और नॉमिनी की सरल समझ।',
          gu: 'પ્રીમિયમ, સમ એશ્યોર્ડ અને નોમિનીની સરળ સમજ.',
          bho: 'प्रीमियम, सम अश्योर्ड आ नॉमिनी के सरल समझ।',
        },
        href: '/customer/understand',
        icon: BookOpen,
      },
      {
        title: { en: 'Family Needs Illustration', hi: 'परिवार सुरक्षा अनुमान', gu: 'પરિવાર સુરક્ષા અંદાજ', bho: 'परिवार सुरक्षा अनुमान' },
        desc: {
          en: 'Educational cover estimate based on income & family.',
          hi: 'आय और परिवार के अनुसार अनुमानित सुरक्षा कवच।',
          gu: 'આવક અને પરિવાર મુજબ અંદાજિત સુરક્ષા કવચ.',
          bho: 'आमदनी आ परिवार के हिसाब से सुरक्षा अनुमान।',
        },
        href: '/customer/understand',
        icon: Users,
      },
      {
        title: { en: 'Claim Process Guide', hi: 'क्लेम प्रक्रिया गाइड', gu: 'ક્લેમ પ્રક્રિયા માર્ગદર્શિકા', bho: 'क्लेम प्रक्रिया गाइड' },
        desc: {
          en: 'Step-by-step documents and claim tracking help.',
          hi: 'दस्तावेज़ और क्लेम ट्रैकिंग की चरणबद्ध जानकारी।',
          gu: 'દસ્તાવેજો અને ક્લેમ ટ્રેકિંગની તબક્કાવાર મદદ.',
          bho: 'कागज आ क्लेम ट्रैकिंग के आसान जानकारी।',
        },
        href: '/customer/claims',
        icon: FileText,
      },
    ],
  },
  explore: {
    headerHref: '/customer/explore',
    items: [
      {
        title: { en: 'Micro-Insurance Options', hi: 'माइक्रो-इंश्योरेंस विकल्प', gu: 'માઇક્રો-ઇન્શ્યોરન્સ વિકલ્પો', bho: 'माइक्रो-इंश्योरेंस विकल्प' },
        desc: {
          en: 'Affordable illustrations for gig & daily-wage workers.',
          hi: 'गिग और दैनिक कामगारों के लिए किफायती विकल्प।',
          gu: 'ગિગ અને દૈનિક કામદારો માટે પોસાય તેવા વિકલ્પો.',
          bho: 'कामगारन खातिर किफायती सुरक्षा विकल्प।',
        },
        href: '/customer/explore',
        icon: Umbrella,
      },
      {
        title: { en: 'Family Term Plans', hi: 'परिवार टर्म प्लान', gu: 'પરિવાર ટર્મ પ્લાન', bho: 'परिवार टर्म प्लान' },
        desc: {
          en: 'Compare coverage terms, eligibility & exclusions.',
          hi: 'कवरेज अवधि, पात्रता और शर्तों की तुलना करें।',
          gu: 'કવરેજ મુદત, પાત્રતા અને શરતોની સરખામણી કરો.',
          bho: 'कवरेज अवधि, पात्रता आ शर्तन के तुलना करीं।',
        },
        href: '/customer/explore',
        icon: ShieldCheck,
      },
      {
        title: { en: 'Accident Riders', hi: 'दुर्घटना सुरक्षा राइडर', gu: 'અકસ્માત સુરક્ષા રાઇડર', bho: 'दुर्घटना सुरक्षा राइडर' },
        desc: {
          en: 'Explore optional add-on protection features.',
          hi: 'अतिरिक्त सुरक्षा राइडर की जानकारी देखें।',
          gu: 'વધારાના સુરક્ષા રાઇડરની વિગતો જુઓ.',
          bho: 'अतिरिक्त सुरक्षा राइडर के जानकारी देखीं।',
        },
        href: '/customer/explore',
        icon: ShieldAlert,
      },
      {
        title: { en: 'Affordability Calculator', hi: 'बजट कैलकुलेटर', gu: 'બજેટ કેલ્ક્યુલેટર', bho: 'बजट कैलकुलेटर' },
        desc: {
          en: 'Estimate daily/monthly illustrative savings.',
          hi: 'रोज़ या मासिक बजट का अनुमानित हिसाब लगाएं।',
          gu: 'દૈનિક/માસિક બજેટનો અંદાજિત હિસાબ જુઓ.',
          bho: 'रोज या महीना के बजट के अनुमान लगाईं।',
        },
        href: '/customer/explore',
        icon: Calculator,
      },
    ],
  },
  services: {
    headerHref: '/customer/health',
    items: [
      {
        title: { en: 'My Policies', hi: 'मेरी पॉलिसियाँ', gu: 'મારી પોલિસીઓ', bho: 'हमार पॉलिसी' },
        desc: {
          en: 'View active coverage, nominees & policy papers.',
          hi: 'सक्रिय कवरेज, नॉमिनी और दस्तावेज़ देखें।',
          gu: 'સક્રિય કવરેજ, નોમિની અને દસ્તાવેજો જુઓ.',
          bho: 'सक्रिय कवरेज, नॉमिनी आ कागज देखीं।',
        },
        href: '/customer/policies',
        icon: FolderOpen,
      },
      {
        title: { en: 'Agent Fraud Shield', hi: 'एजेंट फ्रॉड शील्ड', gu: 'એજન્ટ ફ્રોડ શીલ્ડ', bho: 'एजेंट फ्रॉड शील्ड' },
        desc: {
          en: 'Verify agent QR code against official records.',
          hi: 'सरकारी रिकॉर्ड से एजेंट QR कोड की जांच करें।',
          gu: 'સત્તાવાર રેકોર્ડ સામે એજન્ટ QR કોડ ચકાસો.',
          bho: 'सरकारी रिकॉर्ड से एजेंट QR कोड जांचीं।',
        },
        href: '/customer/verify-agent',
        icon: ShieldCheck,
      },
      {
        title: { en: 'Policy Health Score', hi: 'पॉलिसी हेल्थ स्कोर', gu: 'પોલિસી હેલ્થ સ્કોર', bho: 'पॉलिसी हेल्थ स्कोर' },
        desc: {
          en: 'Track payment consistency, grace & lapse risk.',
          hi: 'प्रीमियम स्थिति, ग्रेस पीरियड और जोखिम ट्रैक करें।',
          gu: 'પ્રીમિયમ સ્થિતિ, ગ્રેસ પીરિયડ અને જોખમ ટ્રૅક કરો.',
          bho: 'प्रीमियम स्थिति आ लैप्स जोखिम ट्रैक करीं।',
        },
        href: '/customer/health',
        icon: HeartPulse,
      },
      {
        title: { en: 'Premium Payments', hi: 'प्रीमियम भुगतान', gu: 'પ્રીમિયમ ચુકવણી', bho: 'प्रीमियम भुगतान' },
        desc: {
          en: 'Upcoming dues, payment history & instructions.',
          hi: 'आगामी किस्त, भुगतान इतिहास और निर्देश देखें।',
          gu: 'આગામી હપ્તા, ચુકવણી ઇતિહાસ અને સૂચનાઓ.',
          bho: 'आवे वाला किस्त आ भुगतान इतिहास देखीं।',
        },
        href: '/customer/payments',
        icon: CreditCard,
      },
      {
        title: { en: 'Start a Claim', hi: 'क्लेम शुरू करें', gu: 'ક્લેમ શરૂ કરો', bho: 'क्लेम शुरू करीं' },
        desc: {
          en: 'Upload death certificate photo for guided OCR draft.',
          hi: 'मृत्यु प्रमाण-पत्र अपलोड कर OCR सहायता से ड्राफ्ट बनाएं।',
          gu: 'મૃત્યુ પ્રમાણપત્ર અપલોડ કરી OCR મદદથી ડ્રાફ્ટ બનાવો.',
          bho: 'कागज अपलोड करके OCR से क्लेम ड्राफ्ट बनाईं।',
        },
        href: '/customer/claims',
        icon: FileText,
      },
    ],
  },
  support: {
    headerHref: '/customer/understand',
    items: [
      {
        title: { en: 'AI Assistant 24×7', hi: 'एआई असिस्टेंट 24×7', gu: 'એઆઈ આસિસ્ટન્ટ 24×7', bho: 'एआई असिस्टेंट 24×7' },
        desc: {
          en: 'Instant voice & chat help in Hindi, Gujarati, Bhojpuri.',
          hi: 'हिंदी, गुजराती, भोजपुरी में तुरंत वॉइस व चैट मदद।',
          gu: 'હિન્દી, ગુજરાતી, ભોજપુરીમાં ત્વરિત મદદ.',
          bho: 'हिंदी, गुजराती, भोजपुरी में तुरंत मदद।',
        },
        href: '/customer/understand',
        icon: MessageSquare,
      },
      {
        title: { en: 'Toll-Free Helpline', hi: 'टोल-फ्री हेल्पलाइन', gu: 'ટોલ-ફ્રી હેલ્પલાઇન', bho: 'टोल-फ्री हेल्पलाइन' },
        desc: {
          en: 'Call 1800-267-9090 for human assistance.',
          hi: 'सहायता के लिए 1800-267-9090 पर कॉल करें।',
          gu: 'મદદ માટે 1800-267-9090 પર કૉલ કરો.',
          bho: 'मदद खातिर 1800-267-9090 पर कॉल करीं।',
        },
        href: 'tel:18002679090',
        icon: PhoneCall,
        external: true,
      },
      {
        title: { en: 'Report Agent Fraud', hi: 'एजेंट फ्रॉड रिपोर्ट करें', gu: 'એજન્ટ ફ્રોડ રિપોર્ટ કરો', bho: 'एजेंट फ्रॉड रिपोर्ट करीं' },
        desc: {
          en: 'Flag suspicious calls or unverified QR codes.',
          hi: 'संदिग्ध कॉल या फर्जी QR कोड की शिकायत करें।',
          gu: 'શંકાસ્પદ કૉલ અથવા ખોટા QR કોડની ફરિયાદ કરો.',
          bho: 'फर्जी कॉल या नकली QR कोड के शिकायत करीं।',
        },
        href: '/customer/verify-agent',
        icon: AlertTriangle,
      },
      {
        title: { en: 'Notifications & Alerts', hi: 'सूचनाएं व अलर्ट', gu: 'સૂચનાઓ અને એલર્ટ', bho: 'सूचना आ अलर्ट' },
        desc: {
          en: 'Check due reminders and claim updates.',
          hi: 'प्रीमियम रिमाइंडर और क्लेम अपडेट देखें।',
          gu: 'પ્રીમિયમ રિમાઇન્ડર અને ક્લેમ અપડેટ જુઓ.',
          bho: 'प्रीमियम रिमाइंडर आ क्लेम अपडेट देखीं।',
        },
        href: '/customer/notifications',
        icon: Bell,
      },
    ],
  },
};

export default function HomePage() {
  const { lang, setLang, t } = useLanguage();
  const [showVideoModal, setShowVideoModal] = useState(false);
  const [openMenu, setOpenMenu] = useState<NavMenuKey | null>(null);
  const navRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (navRef.current && !navRef.current.contains(event.target as Node)) {
        setOpenMenu(null);
      }
    }
    function handleEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setOpenMenu(null);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  const menuConfig: { key: NavMenuKey; label: string }[] = [
    { key: 'understand', label: t.nav.understand },
    { key: 'explore', label: t.nav.explore },
    { key: 'services', label: t.nav.services },
    { key: 'support', label: t.nav.support },
  ];

  return (
    <div className="min-h-screen bg-white text-ink-primary">
      {/* Top Navigation */}
      <header className="sticky top-0 z-30 border-b border-hairline bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex h-[70px] max-w-[1280px] items-center justify-between px-4 sm:px-6">
          <Link href="/">
            <SurakshaSetuLogo showTagline />
          </Link>

          <nav ref={navRef} className="hidden items-center gap-6 lg:flex">
            <Link
              href="/"
              className="inline-flex h-[70px] items-center gap-1.5 border-b-2 border-[#F27024] text-[14px] font-semibold text-[#F27024]"
            >
              <Home className="h-4 w-4" strokeWidth={1.75} />
              {t.nav.home}
            </Link>
            {menuConfig.map(({ key, label }) => {
              const isOpen = openMenu === key;
              const menu = NAV_DROPDOWNS[key];
              return (
                <div key={key} className="relative">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenMenu(isOpen ? null : key)}
                    className={`inline-flex h-[70px] items-center gap-1 text-[14px] font-medium transition-colors ${
                      isOpen ? 'text-[#F27024]' : 'text-ink-primary hover:text-[#F27024]'
                    }`}
                  >
                    {label}
                    <ChevronDown
                      className={`h-3.5 w-3.5 text-ink-muted transition-transform ${
                        isOpen ? 'rotate-180 text-[#F27024]' : ''
                      }`}
                    />
                  </button>

                  {isOpen && (
                    <div className="absolute left-0 top-[64px] z-50 w-[330px] rounded-2xl border border-hairline bg-white p-2 shadow-elevated">
                      <div className="space-y-0.5">
                        {menu.items.map((item) => {
                          const Icon = item.icon;
                          const inner = (
                            <>
                              <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#FDF0E6] text-[#F27024]">
                                <Icon className="h-4 w-4" strokeWidth={1.75} />
                              </span>
                              <span className="min-w-0">
                                <span className="block text-[13.5px] font-semibold text-ink-primary">
                                  {item.title[lang]}
                                </span>
                                <span className="mt-0.5 block text-[12px] leading-snug text-ink-secondary">
                                  {item.desc[lang]}
                                </span>
                              </span>
                            </>
                          );

                          if (item.external) {
                            return (
                              <a
                                key={item.title.en}
                                href={item.href}
                                onClick={() => setOpenMenu(null)}
                                className="flex items-start gap-3 rounded-xl p-2.5 transition-colors hover:bg-surface-secondary"
                              >
                                {inner}
                              </a>
                            );
                          }

                          return (
                            <Link
                              key={item.title.en}
                              href={item.href}
                              onClick={() => setOpenMenu(null)}
                              className="flex items-start gap-3 rounded-xl p-2.5 transition-colors hover:bg-surface-secondary"
                            >
                              {inner}
                            </Link>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </nav>

          <div className="flex items-center gap-3">
            <div className="relative flex items-center rounded-full border border-hairline bg-white px-3 py-1.5 text-[13px] font-medium text-ink-primary shadow-sm">
              <Globe className="mr-1.5 h-4 w-4 text-ink-secondary" strokeWidth={1.5} />
              <select
                aria-label="Select Language"
                value={lang}
                onChange={(e) => setLang(e.target.value as Lang)}
                className="cursor-pointer bg-transparent pr-1 outline-none"
              >
                {LANG_OPTIONS.map((o) => (
                  <option key={o.code} value={o.code}>
                    {o.short}
                  </option>
                ))}
              </select>
            </div>

            <Link
              href="/login"
              className="inline-flex items-center gap-2 rounded-full bg-[#F27024] px-5 py-2 text-[14px] font-semibold text-white shadow-sm transition-colors hover:bg-[#D95D1E]"
            >
              <User className="h-4 w-4" strokeWidth={1.75} />
              {t.nav.login}
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-white">
        <div className="relative mx-auto max-w-[1280px]">
          <div className="relative min-h-[460px] w-full">
            {/* Family Photo positioned right, preserving heads/faces */}
            <img
              src="/images/hero-family.jpg"
              alt="Happy Indian family checking insurance on smartphone"
              className="absolute inset-0 h-full w-full object-cover object-[85%_18%]"
            />
            {/* Smooth left-to-right white fade */}
            <div
              className="absolute inset-0"
              style={{
                background:
                  'linear-gradient(90deg, #FFFFFF 0%, #FFFFFF 30%, rgba(255,255,255,0.92) 44%, rgba(255,255,255,0.35) 62%, rgba(255,255,255,0) 78%)',
              }}
            />
            {/* Subtle bottom fade into the 4 cards */}
            <div
              className="absolute inset-x-0 bottom-0 h-16"
              style={{
                background: 'linear-gradient(180deg, rgba(255,255,255,0) 0%, #FFFFFF 100%)',
              }}
            />

            {/* Top-right italic tagline with soft light halo for legibility */}
            <p className="absolute right-6 top-5 hidden rounded-xl bg-white/75 px-3 py-1.5 text-right font-sans text-[17px] font-medium italic leading-snug text-ink-primary shadow-sm backdrop-blur-[2px] md:block">
              {t.hero.cornerTag1}
              <br />
              {t.hero.cornerTag2}
            </p>

            {/* Left Hero Copy */}
            <div className="relative z-10 max-w-xl px-4 pb-24 pt-9 sm:px-6 lg:pt-11">
              <div className="inline-flex items-center gap-2 rounded-full bg-[#E8F5EC] px-3.5 py-1.5 text-[12px] font-medium text-[#1F6E43]">
                <ShieldCheck className="h-4 w-4 text-[#1F6E43]" strokeWidth={1.75} />
                <span>{t.hero.badgeLeft}</span>
                <span className="text-[#1F6E43]/40">|</span>
                <span>{t.hero.badgeRight}</span>
              </div>

              <h1 className="mt-4 text-[46px] font-bold leading-none tracking-tight sm:text-[56px]">
                <span className="text-ink-primary">Suraksha</span>
                <span className="text-[#F27024]">Setu</span>
              </h1>

              <p className="mt-3 text-[22px] font-bold leading-snug text-ink-primary sm:text-[26px]">
                {t.hero.line1}
                <span className="block text-[#F27024]">
                  {t.hero.line2}
                </span>
              </p>

              <p className="mt-3 max-w-md text-[15px] leading-relaxed text-ink-secondary">
                {t.hero.sub}
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-3.5">
                <Link
                  href="/customer/understand"
                  className="inline-flex h-12 items-center gap-2.5 rounded-full bg-[#F27024] px-6 text-[14px] font-semibold text-white shadow-sm transition-colors hover:bg-[#D95D1E]"
                >
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#25D366] ring-1 ring-white/80">
                    <svg
                      viewBox="0 0 24 24"
                      className="h-3.5 w-3.5 fill-white"
                      aria-hidden="true"
                    >
                      <path d="M20.52 3.48A11.86 11.86 0 0 0 12.06 0C5.47 0 .11 5.36.11 11.95c0 2.1.55 4.16 1.6 5.97L0 24l6.24-1.64a11.9 11.9 0 0 0 5.82 1.49h.01c6.59 0 11.95-5.36 11.95-11.95 0-3.19-1.24-6.19-3.5-8.42ZM12.07 21.8h-.01a9.84 9.84 0 0 1-5.02-1.38l-.36-.21-3.7.97.99-3.6-.23-.37a9.83 9.83 0 0 1-1.51-5.26c0-5.44 4.42-9.86 9.86-9.86 2.63 0 5.11 1.03 6.97 2.89a9.8 9.8 0 0 1 2.88 6.97c0 5.44-4.42 9.85-9.87 9.85Zm5.41-7.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.48-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.07-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.22 3.08c.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.63.71.22 1.36.19 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.13-.27-.2-.57-.35Z" />
                    </svg>
                  </span>
                  {t.hero.ctaWa}
                  <ArrowRight className="h-4 w-4" strokeWidth={2} />
                </Link>
                <button
                  type="button"
                  onClick={() => setShowVideoModal(true)}
                  className="inline-flex h-12 items-center gap-2 rounded-full border border-ink-primary/20 bg-white px-5 text-[14px] font-semibold text-ink-primary shadow-sm transition-colors hover:bg-surface-secondary"
                >
                  <Play className="h-4 w-4 fill-ink-primary" />
                  {t.hero.ctaVideo}
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4 Overlapping Stage Cards */}
      <section className="relative z-20 mx-auto -mt-14 max-w-[1280px] px-4 sm:px-6">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {/* Card 1: Samjho */}
          <div className="flex flex-col justify-between rounded-2xl border border-hairline bg-white p-5 shadow-elevated">
            <div className="flex items-start gap-3.5">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#FDF0E6] text-[#F27024]">
                <Mic className="h-6 w-6" strokeWidth={1.75} />
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#F27024] text-[11px] font-bold text-white">
                    1
                  </span>
                  <h2 className="text-[18px] font-bold text-ink-primary">{t.stages.samjhoTitle}</h2>
                </div>
                <p className="text-[13px] font-semibold text-ink-secondary">
                  {t.stages.samjhoSub}
                </p>
                <p className="mt-1.5 text-[12.5px] leading-relaxed text-ink-secondary">
                  {t.stages.samjhoDesc}
                </p>
              </div>
            </div>
            <div className="mt-4 flex justify-center">
              <Link
                href="/customer/understand"
                className="inline-flex items-center gap-1.5 rounded-full border border-[#F27024]/70 px-4 py-1.5 text-[13px] font-semibold text-[#D95D1E] transition-colors hover:bg-[#FDF0E6]"
              >
                {t.stages.samjhoCta} <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>

          {/* Card 2: Kharido */}
          <div className="flex flex-col justify-between rounded-2xl border border-hairline bg-white p-5 shadow-elevated">
            <div className="flex items-start gap-3.5">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#E8F5EC] text-[#1F6E43]">
                <ShieldCheck className="h-6 w-6" strokeWidth={1.75} />
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#F27024] text-[11px] font-bold text-white">
                    2
                  </span>
                  <h2 className="text-[18px] font-bold text-ink-primary">{t.stages.kharidoTitle}</h2>
                </div>
                <p className="text-[13px] font-semibold text-ink-secondary">
                  {t.stages.kharidoSub}
                </p>
                <p className="mt-1.5 text-[12.5px] leading-relaxed text-ink-secondary">
                  {t.stages.kharidoDesc}
                </p>
              </div>
            </div>
            <div className="mt-4 flex justify-center">
              <Link
                href="/customer/verify-agent"
                className="inline-flex items-center gap-1.5 rounded-full border border-[#F27024]/70 px-4 py-1.5 text-[13px] font-semibold text-[#D95D1E] transition-colors hover:bg-[#FDF0E6]"
              >
                {t.stages.kharidoCta} <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>

          {/* Card 3: Bharosa */}
          <div className="flex flex-col justify-between rounded-2xl border border-hairline bg-white p-5 shadow-elevated">
            <div className="flex items-start gap-3.5">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#FDECE6] text-[#F27024]">
                <HeartPulse className="h-6 w-6" strokeWidth={1.75} />
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#F27024] text-[11px] font-bold text-white">
                    3
                  </span>
                  <h2 className="text-[18px] font-bold text-ink-primary">{t.stages.bharosaTitle}</h2>
                </div>
                <p className="text-[13px] font-semibold text-ink-secondary">
                  {t.stages.bharosaSub}
                </p>
                <p className="mt-1.5 text-[12.5px] leading-relaxed text-ink-secondary">
                  {t.stages.bharosaDesc}
                </p>
              </div>
            </div>
            <div className="mt-4 flex justify-center">
              <Link
                href="/customer/health"
                className="inline-flex items-center gap-1.5 rounded-full border border-[#F27024]/70 px-4 py-1.5 text-[13px] font-semibold text-[#D95D1E] transition-colors hover:bg-[#FDF0E6]"
              >
                {t.stages.bharosaCta} <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>

          {/* Card 4: Claim */}
          <div className="flex flex-col justify-between rounded-2xl border border-hairline bg-white p-5 shadow-elevated">
            <div className="flex items-start gap-3.5">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#FDF0E6] text-[#F27024]">
                <FileText className="h-6 w-6" strokeWidth={1.75} />
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#F27024] text-[11px] font-bold text-white">
                    4
                  </span>
                  <h2 className="text-[18px] font-bold text-ink-primary">{t.stages.claimTitle}</h2>
                </div>
                <p className="text-[13px] font-semibold text-ink-secondary">
                  {t.stages.claimSub}
                </p>
                <p className="mt-1.5 text-[12.5px] leading-relaxed text-ink-secondary">
                  {t.stages.claimDesc}
                </p>
              </div>
            </div>
            <div className="mt-4 flex justify-center">
              <Link
                href="/customer/claims"
                className="inline-flex items-center gap-1.5 rounded-full border border-[#F27024]/70 px-4 py-1.5 text-[13px] font-semibold text-[#D95D1E] transition-colors hover:bg-[#FDF0E6]"
              >
                {t.stages.claimCta} <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Our Impact (Left Peach Panel + 3D Shield) & Why Choose SurakshaSetu (Right White) */}
      <section className="mx-auto mt-10 max-w-[1280px] px-4 sm:px-6">
        <div className="grid items-center gap-8 lg:grid-cols-12">
          {/* Left Warm Peach Impact Card + 3D Shield */}
          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#FDECE0] via-[#FDF4EC] to-[#FFFDFB] p-6 sm:p-7 lg:col-span-6">
            <div className="grid items-center gap-4 sm:grid-cols-12">
              <div className="sm:col-span-8">
                <h2 className="text-[22px] font-bold text-ink-primary">{t.impact.title}</h2>
                <p className="text-[14px] font-medium text-ink-secondary">
                  {t.impact.sub}
                </p>

                <div className="mt-5 grid grid-cols-3 gap-3">
                  <div className="flex items-start gap-2">
                    <Users className="mt-0.5 h-5 w-5 shrink-0 text-[#F27024]" strokeWidth={1.75} />
                    <div>
                      <p className="text-[22px] font-bold leading-none tracking-tight tabular-nums text-ink-primary">
                        1Cr+
                      </p>
                      <p className="mt-1 text-[12px] text-ink-secondary">{t.impact.families}</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-2">
                    <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#F27024]" strokeWidth={1.75} />
                    <div>
                      <p className="text-[22px] font-bold leading-none tracking-tight tabular-nums text-ink-primary">
                        99.9%
                      </p>
                      <p className="mt-1 text-[12px] text-ink-secondary">{t.impact.secureData}</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-2">
                    <Zap className="mt-0.5 h-5 w-5 shrink-0 text-[#F27024]" strokeWidth={1.75} />
                    <div>
                      <p className="text-[20px] font-bold leading-none tracking-tight tabular-nums text-ink-primary">
                        &lt; 5 min
                      </p>
                      <p className="mt-1 text-[12px] text-ink-secondary">{t.impact.quickSupport}</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex justify-center sm:col-span-4">
                <img
                  src="/images/impact-shield.jpg"
                  alt="SurakshaSetu Family Protection Shield"
                  className="h-40 w-auto object-contain mix-blend-multiply brightness-105 [mask-image:radial-gradient(closest-side,black_65%,transparent_100%)]"
                />
              </div>
            </div>
          </div>

          {/* Right White Checklist + Get Started CTA */}
          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center lg:col-span-6">
            <div>
              <h2 className="text-[20px] font-bold text-ink-primary">
                {t.impact.whyTitle}
              </h2>
              <ul className="mt-3 space-y-2 text-[13.5px] font-medium text-ink-primary">
                {t.impact.reasons.map((point) => (
                  <li key={point} className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-[#F27024]" strokeWidth={2} />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="shrink-0 text-center">
              <Link
                href="/login"
                className="inline-flex items-center gap-2 rounded-full bg-[#F27024] px-6 py-3 text-[14px] font-semibold text-white shadow-sm transition-colors hover:bg-[#D95D1E]"
              >
                {t.impact.getStarted} <ArrowRight className="h-4 w-4" />
              </Link>
              <p className="mt-2 text-[12px] font-medium text-ink-secondary">
                {t.impact.deserves1}
                <br />
                {t.impact.deserves2}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Bottom Trust Strip with subtle corner orange wave */}
      <footer className="relative mt-10 overflow-hidden border-t border-hairline bg-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-6 -right-6 h-16 w-28 rounded-tl-[64px] bg-gradient-to-tr from-[#F27024] to-[#FB923C]"
        />
        <div className="relative mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-4 px-4 py-5 pr-24 text-[13px] font-medium text-ink-secondary sm:px-6 sm:pr-28">
          <div className="flex items-center gap-2">
            <span>{t.impact.poweredBy}</span>
            <span className="inline-flex items-center gap-1.5 font-bold leading-none text-[#253B80]">
              <img
                src="/images/sbi-logo.jpg"
                alt="SBI"
                className="h-6 w-6 shrink-0 rounded-full object-cover object-center mix-blend-multiply"
              />
              <span>
                SBI <span className="text-[#8E24AA]">Life</span>
              </span>
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-5">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-ink-primary" strokeWidth={1.75} />
              {t.impact.trusted}
            </span>
            <span className="text-hairline">|</span>
            <span className="inline-flex items-center gap-1.5">
              <Handshake className="h-4 w-4 text-ink-primary" strokeWidth={1.75} />
              {t.impact.transparent}
            </span>
            <span className="text-hairline">|</span>
            <span className="inline-flex items-center gap-1.5">
              <Headphones className="h-4 w-4 text-ink-primary" strokeWidth={1.75} />
              {t.impact.support247}
            </span>
            <span className="text-hairline">|</span>
            <span className="font-semibold text-[#F27024]">#SurakshaSetu</span>
          </div>

          <div className="text-[11px] text-ink-muted">
            {t.impact.demoNote}
          </div>
        </div>
      </footer>

      {/* Video Walkthrough Modal */}
      {showVideoModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <h3 className="text-[18px] font-bold text-ink-primary">
                SurakshaSetu — 4-Step Guide
              </h3>
              <button
                onClick={() => setShowVideoModal(false)}
                className="rounded-lg p-1 text-ink-muted hover:bg-surface-secondary"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="mt-2 text-[14px] text-ink-secondary">
              Samjho (Voice AI in Hindi/Gujarati/Bhojpuri) → Kharido (Verify Agent QR &amp; Micro-Plans) → Bharosa (Policy Health Score) → Claim (1-Photo OCR &amp; Tracking).
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <Link
                href="/customer/understand"
                className="rounded-full bg-[#F27024] px-5 py-2 text-[13px] font-semibold text-white"
              >
                Try Voice AI Saathi
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
