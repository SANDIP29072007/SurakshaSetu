'use client';

import React, { useEffect, useState } from 'react';
import {
  Mic,
  Volume2,
  Send,
  UserCheck,
  Globe,
  Wallet,
  Users,
  Bot,
  Lightbulb,
} from 'lucide-react';
import { PortalShell } from '@/components/layout/PortalShell';
import { CUSTOMER_NAV } from '@/components/layout/customer-nav';
import { apiFetch } from '@/lib/api';
import { LANG_OPTIONS, Lang, useLanguage } from '@/lib/language';
import { formatINR } from '@/lib/utils';

interface ChatMsg {
  sender: 'user' | 'bot';
  text: string;
  isWelcome?: boolean;
  needsEstimate?: {
    recommendedCoverInr: number;
    monthlyBudgetSuggestionInr: number;
    disclaimer: string;
  };
  escalateToHuman?: boolean;
}

export default function UnderstandInsurancePage() {
  const { lang, setLang, t } = useLanguage();
  const [input, setInput] = useState('');
  const [income, setIncome] = useState('18000');
  const [dependents, setDependents] = useState('3');
  const [listening, setListening] = useState(false);
  const [sending, setSending] = useState(false);
  const [messages, setMessages] = useState<ChatMsg[]>([
    {
      sender: 'bot',
      text: t.ai.welcome,
      isWelcome: true,
    },
  ]);

  useEffect(() => {
    setMessages((prev) =>
      prev.map((m) => (m.isWelcome ? { ...m, text: t.ai.welcome } : m)),
    );
  }, [lang, t.ai.welcome]);

  async function sendMessage(text: string) {
    if (!text.trim() || sending) return;
    setMessages((prev) => [...prev, { sender: 'user', text }]);
    setInput('');
    setSending(true);

    try {
      const res = await apiFetch<{
        reply: string;
        detectedLanguage: Lang;
        escalateToHuman: boolean;
        needsEstimate?: ChatMsg['needsEstimate'];
      }>('/ai/chat', {
        method: 'POST',
        body: JSON.stringify({
          message: text,
          language: lang,
          monthlyIncomeInr: Number(income) || undefined,
          dependents: Number(dependents) || undefined,
        }),
      });

      setMessages((prev) => [
        ...prev,
        {
          sender: 'bot',
          text: res.reply,
          needsEstimate: res.needsEstimate,
          escalateToHuman: res.escalateToHuman,
        },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          sender: 'bot',
          text: `Could not reach AI Saathi (${(err as Error).message}). Please check that the API server is running.`,
        },
      ]);
    } finally {
      setSending(false);
    }
  }

  function speakText(text: string) {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = lang === 'en' ? 'en-IN' : lang === 'gu' ? 'gu-IN' : 'hi-IN';
    window.speechSynthesis.speak(utter);
  }

  function startVoiceInput() {
    const SpeechRec =
      (window as unknown as { SpeechRecognition?: new () => unknown; webkitSpeechRecognition?: new () => unknown })
        .SpeechRecognition ||
      (window as unknown as { webkitSpeechRecognition?: new () => unknown })
        .webkitSpeechRecognition;
    if (!SpeechRec) {
      setInput(t.ai.prompts[0]);
      return;
    }
    const rec = new SpeechRec() as {
      lang: string;
      onresult: (e: { results: { [i: number]: { [j: number]: { transcript: string } } } }) => void;
      onend: () => void;
      start: () => void;
    };
    rec.lang = lang === 'en' ? 'en-IN' : lang === 'gu' ? 'gu-IN' : 'hi-IN';
    setListening(true);
    rec.onresult = (e) => {
      setInput(e.results[0][0].transcript);
    };
    rec.onend = () => setListening(false);
    rec.start();
  }

  return (
    <PortalShell portalName="Customer Portal" navItems={CUSTOMER_NAV}>
      <div className="space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-[28px] font-bold leading-tight tracking-tight text-ink-primary sm:text-[32px]">
              {t.ai.title}
            </h1>
            <p className="mt-1 text-[15px] text-ink-secondary">
              <span className="border-b-2 border-[#F27024] pb-1">
                {t.ai.subtitleLead}
              </span>{' '}
              {t.ai.subtitleRest}
            </p>
          </div>

          <div className="inline-flex h-11 items-center gap-2 rounded-full border border-hairline bg-white px-4 shadow-sm">
            <Globe className="h-4 w-4 text-ink-primary" strokeWidth={1.75} />
            <select
              aria-label="Select AI Language"
              value={lang}
              onChange={(e) => setLang(e.target.value as Lang)}
              className="cursor-pointer bg-transparent pr-1 text-[13.5px] font-medium text-ink-primary outline-none"
            >
              {LANG_OPTIONS.map((o) => (
                <option key={o.code} value={o.code}>
                  {o.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid gap-5 rounded-2xl border border-hairline bg-white p-5 shadow-card sm:grid-cols-2">
          <div>
            <label className="mb-2 flex items-center gap-2 text-[13.5px] font-medium text-ink-primary">
              <Wallet className="h-5 w-5 text-[#F27024]" strokeWidth={1.75} />
              <span>{t.ai.incomeLabel}</span>
            </label>
            <input
              type="number"
              min={0}
              value={income}
              onChange={(e) => setIncome(e.target.value)}
              className="h-12 w-full rounded-xl border border-hairline bg-[#FAF9F7] px-4 text-[16px] font-bold tabular-nums text-ink-primary focus:border-[#F27024] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#F27024]/20"
            />
          </div>

          <div>
            <label className="mb-2 flex items-center gap-2 text-[13.5px] font-medium text-ink-primary">
              <Users className="h-5 w-5 text-[#F27024]" strokeWidth={1.75} />
              <span>{t.ai.dependentsLabel}</span>
            </label>
            <select
              value={dependents}
              onChange={(e) => setDependents(e.target.value)}
              className="h-12 w-full cursor-pointer rounded-xl border border-hairline bg-[#FAF9F7] px-4 text-[16px] font-bold tabular-nums text-ink-primary focus:border-[#F27024] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#F27024]/20"
            >
              {['0', '1', '2', '3', '4', '5', '6', '7', '8'].map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="space-y-6 rounded-2xl border border-hairline bg-white p-6 shadow-card">
          <div className="max-h-[380px] space-y-4 overflow-y-auto pr-1">
            {messages.map((m, idx) =>
              m.sender === 'bot' ? (
                <div key={idx} className="flex items-start gap-3.5">
                  <div className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#F27024] to-[#FB923C] text-white shadow-sm">
                    <Bot className="h-6 w-6" strokeWidth={1.9} />
                    <span className="absolute bottom-0 right-0 h-3.5 w-3.5 rounded-full border-2 border-white bg-[#1F9D55]" />
                  </div>

                  <div className="max-w-[78%] space-y-2">
                    <div className="rounded-2xl rounded-tl-md bg-[#FDF0E6] px-5 py-3.5 text-[15px] leading-relaxed text-ink-primary">
                      <p>{m.text}</p>
                      {m.needsEstimate && (
                        <div className="mt-3 rounded-xl border border-[#F3CEBA] bg-white p-3 text-[13px]">
                          <p className="font-semibold text-ink-primary">
                            {t.ai.coverLabel}{' '}
                            <span className="tabular-nums text-[#D95D1E]">
                              {formatINR(m.needsEstimate.recommendedCoverInr)}
                            </span>
                          </p>
                          <p className="mt-0.5 text-[12px] text-ink-muted">
                            {m.needsEstimate.disclaimer}
                          </p>
                        </div>
                      )}
                      {m.escalateToHuman && (
                        <div className="mt-2.5 flex items-center gap-1.5 text-[12.5px] font-semibold text-[#D95D1E]">
                          <UserCheck className="h-4 w-4" strokeWidth={1.75} />
                          Escalated to qualified human advisor
                        </div>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => speakText(m.text)}
                      className="inline-flex h-9 items-center gap-2 rounded-full border border-[#F3CEBA] bg-[#FDF5ED] px-4 text-[13px] font-semibold text-[#D95D1E] transition-colors hover:bg-[#FDECE0]"
                    >
                      <Volume2 className="h-4 w-4" strokeWidth={2} />
                      {t.ai.listen}
                    </button>
                  </div>
                </div>
              ) : (
                <div key={idx} className="flex justify-end">
                  <div className="max-w-[75%] rounded-2xl rounded-tr-md bg-[#F27024] px-5 py-3 text-[14.5px] text-white shadow-sm">
                    {m.text}
                  </div>
                </div>
              ),
            )}
          </div>

          <div className="space-y-3 border-t border-hairline pt-5">
            <p className="flex items-center gap-2 text-[14px] font-semibold text-ink-primary">
              <Lightbulb className="h-4 w-4 text-[#F27024]" strokeWidth={2} />
              <span>{t.ai.promptsTitle}</span>
            </p>
            <div className="flex flex-wrap gap-2.5">
              {t.ai.prompts.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => sendMessage(q)}
                  className="rounded-full border border-[#F3CEBA] bg-[#FDF5ED] px-4 py-2 text-[13px] font-medium text-ink-primary transition-colors hover:border-[#F27024] hover:bg-[#FDECE0]"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage(input);
            }}
            className="flex items-center gap-3 pt-1"
          >
            <button
              type="button"
              onClick={startVoiceInput}
              title="Speak"
              aria-label="Start voice input"
              className={
                listening
                  ? 'flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#F27024] text-white shadow-sm'
                  : 'flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#F7F5F2] text-ink-primary transition-colors hover:bg-[#FDF0E6] hover:text-[#D95D1E]'
              }
            >
              <Mic className="h-5 w-5" strokeWidth={1.75} />
            </button>

            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={t.ai.placeholder}
              className="h-12 flex-1 rounded-xl border border-hairline bg-[#FAF9F7] px-4 text-[14px] text-ink-primary placeholder:text-ink-muted focus:border-[#F27024] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#F27024]/20"
            />

            <button
              type="submit"
              disabled={sending}
              aria-label="Send message"
              className="flex h-12 w-16 shrink-0 items-center justify-center rounded-full bg-[#F27024] text-white shadow-sm transition-colors hover:bg-[#D95D1E] disabled:opacity-60"
            >
              <Send className="h-5 w-5" strokeWidth={2} />
            </button>
          </form>
        </div>
      </div>
    </PortalShell>
  );
}
