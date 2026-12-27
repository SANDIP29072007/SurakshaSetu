'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  FilePlus2,
  Upload,
  CheckCircle2,
  ShieldCheck,
  ScanText,
  UserCheck,
  MessageCircle,
  FileText,
  Clock,
  Check,
  AlertCircle,
} from 'lucide-react';
import { PortalShell } from '@/components/layout/PortalShell';
import { CUSTOMER_NAV } from '@/components/layout/customer-nav';
import { Badge, Button, Card, Input } from '@/components/ui/primitives';
import { apiFetch } from '@/lib/api';
import { useLanguage } from '@/lib/language';

interface ClaimRecord {
  id: string;
  claimRef: string;
  policyNumber: string;
  deceasedName: string;
  dateOfDeath: string;
  status: string;
  insurerMode: string;
  history: { status: string; note: string; timestamp: string }[];
}

function getClaimStepIndex(status: string): number {
  if (status === 'settled' || status === 'approved') return 3;
  if (status === 'additional_info_required') return 2;
  if (status === 'under_review') return 1;
  return 0;
}

export default function ClaimsPage() {
  const { tr } = useLanguage();
  const [claims, setClaims] = useState<ClaimRecord[]>([]);
  const [policies, setPolicies] = useState<{ id: string; policyNumber: string; productName: string }[]>([]);
  const [policyId, setPolicyId] = useState('');
  const [fileName, setFileName] = useState('death_certificate_sample.jpg');
  const [deceasedName, setDeceasedName] = useState('');
  const [dateOfDeath, setDateOfDeath] = useState('');
  const [regNo, setRegNo] = useState('');
  const [authority, setAuthority] = useState('');
  const [missingDocs, setMissingDocs] = useState<string[]>([]);
  const [verified, setVerified] = useState(false);
  const [ocrDone, setOcrDone] = useState(false);
  const [extracting, setExtracting] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  async function loadClaims() {
    const [data, pols] = await Promise.all([
      apiFetch<ClaimRecord[]>('/claims'),
      apiFetch<{ id: string; policyNumber: string; productName: string }[]>('/policies'),
    ]);
    setClaims(data);
    setPolicies(pols);
    if (!policyId && pols.length > 0) setPolicyId(pols[0].id);
  }

  useEffect(() => {
    loadClaims().catch((err: Error) => setError(err.message));
  }, []);

  async function handleOcrExtract() {
    setError('');
    setMessage('');
    setExtracting(true);
    try {
      const res = await apiFetch<{
        deceasedName: string;
        dateOfDeath: string;
        registrationNumber: string;
        issuingAuthority: string;
        missingDocuments: string[];
      }>('/claims/ocr-extract', {
        method: 'POST',
        body: JSON.stringify({ fileName }),
      });
      setDeceasedName(res.deceasedName);
      setDateOfDeath(res.dateOfDeath);
      setRegNo(res.registrationNumber);
      setAuthority(res.issuingAuthority);
      setMissingDocs(res.missingDocuments);
      setOcrDone(true);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setExtracting(false);
    }
  }

  async function handleSubmitClaim(e: React.FormEvent) {
    e.preventDefault();
    if (!verified) return;
    setError('');
    setMessage('');
    setSubmitting(true);
    try {
      const res = await apiFetch<{ claim: { claimRef: string } }>('/claims', {
        method: 'POST',
        body: JSON.stringify({
          policyId,
          deceasedName,
          dateOfDeath,
          deathCertRegNo: regNo,
          issuingAuthority: authority,
          claimantVerifiedData: verified,
          fileName,
        }),
      });
      setMessage(
        `Claim draft submitted (${res.claim.claimRef}) — awaiting authorized human review.`,
      );
      setOcrDone(false);
      setVerified(false);
      await loadClaims();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <PortalShell portalName="Customer Portal" navItems={CUSTOMER_NAV}>
      <div className="space-y-5">
        {error && (
          <Card className="border-status-danger bg-status-dangerBg py-3 text-[13px] text-status-danger">
            {error}{' '}
            <Link href="/login" className="font-semibold underline">
              Sign in
            </Link>{' '}
            with a demo Customer account if required.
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
                <FilePlus2 className="h-4 w-4" strokeWidth={2} />
                {tr('Claim in One Photo')}
              </div>
              <h1 className="mt-3 text-[28px] font-bold leading-tight tracking-tight text-ink-primary sm:text-[34px]">
                {tr('Start & Track a Claim')}
              </h1>
              <p className="mt-1 text-[14.5px] text-ink-secondary">
                {tr('Upload a death certificate photo to pre-fill details with OCR, verify them yourself, and follow every step clearly.')}
              </p>

              <div className="mt-5 flex flex-wrap items-center gap-5 text-[12.5px] font-medium text-ink-primary">
                <span className="inline-flex items-center gap-2">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#FDF0E6] text-[#F27024]">
                    <ScanText className="h-4 w-4" strokeWidth={2} />
                  </span>
                  <span>
                    AI-Assisted
                    <br />
                    OCR Reading
                  </span>
                </span>
                <span className="hidden h-7 w-px bg-hairline sm:block" />
                <span className="inline-flex items-center gap-2">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#E8F5EC] text-[#1F6E43]">
                    <UserCheck className="h-4 w-4" strokeWidth={2} />
                  </span>
                  <span>
                    Human Officer
                    <br />
                    Review
                  </span>
                </span>
                <span className="hidden h-7 w-px bg-hairline sm:block" />
                <span className="inline-flex items-center gap-2">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#FDF0E6] text-[#F27024]">
                    <MessageCircle className="h-4 w-4" strokeWidth={2} />
                  </span>
                  <span>
                    WhatsApp
                    <br />
                    Tracking Updates
                  </span>
                </span>
              </div>
            </div>

            <div className="hidden items-center justify-center md:col-span-4 md:flex">
              <div className="flex h-28 w-28 items-center justify-center rounded-3xl border border-[#F3CEBA] bg-white text-[#F27024] shadow-elevated">
                <FileText className="h-14 w-14" strokeWidth={1.6} />
              </div>
            </div>
          </div>
        </div>

        {/* 4-Step Guided Flow Strip */}
        <div className="grid grid-cols-2 gap-3 rounded-2xl border border-hairline bg-white p-4 shadow-card sm:grid-cols-4">
          {[
            { num: '1', title: 'Upload Photo', sub: 'Death certificate image/PDF' },
            { num: '2', title: 'OCR Extracts', sub: 'Reads key certificate fields' },
            { num: '3', title: 'You Verify', sub: 'Confirm details are accurate' },
            { num: '4', title: 'Officer Reviews', sub: 'Authorized human decision' },
          ].map((s) => (
            <div key={s.num} className="flex items-center gap-3 px-1">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#F27024] text-[12px] font-bold text-white">
                {s.num}
              </span>
              <div className="min-w-0">
                <p className="truncate text-[13px] font-bold text-ink-primary">{s.title}</p>
                <p className="truncate text-[11.5px] text-ink-muted">{s.sub}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Upload Workspace + Checklist */}
        <div className="grid gap-5 lg:grid-cols-12">
          <Card className="space-y-5 p-6 lg:col-span-7">
            <div>
              <h2 className="text-[17px] font-bold text-ink-primary">
                Step 1: Upload Death Certificate &amp; Run OCR
              </h2>
              <p className="mt-0.5 text-[13px] text-ink-secondary">
                Choose a clear photograph or PDF of the official death certificate.
              </p>
            </div>

            <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed border-[#F3CEBA] bg-[#FDF8F4] p-6 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-[#F27024] shadow-sm">
                <Upload className="h-6 w-6" strokeWidth={1.85} />
              </div>
              <div>
                <p className="text-[14px] font-semibold text-ink-primary">
                  Selected file: <span className="font-mono text-[#D95D1E]">{fileName}</span>
                </p>
                <p className="mt-0.5 text-[12px] text-ink-muted">
                  Supports JPG, PNG, or PDF (sandbox OCR extractor)
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                <Input
                  type="file"
                  accept="image/*,.pdf"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) setFileName(f.name);
                  }}
                  className="h-10 max-w-[230px] cursor-pointer pt-1.5 text-[12px]"
                />
                <Button type="button" onClick={handleOcrExtract} disabled={extracting}>
                  <ScanText className="h-4 w-4" strokeWidth={1.9} />
                  {extracting ? '...' : tr('Run OCR Extraction')}
                </Button>
              </div>
            </div>

            {ocrDone && (
              <form
                onSubmit={handleSubmitClaim}
                className="space-y-4 border-t border-hairline pt-5"
              >
                <h3 className="text-[15px] font-bold text-ink-primary">
                  Step 2: Verify Extracted Information
                </h3>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-[12.5px] font-medium text-ink-secondary">
                      Policy
                    </label>
                    <select
                      value={policyId}
                      onChange={(e) => setPolicyId(e.target.value)}
                      className="h-11 w-full rounded-lg border border-hairline bg-[#F8F9FA] px-3 text-[13.5px] font-medium outline-none focus:border-[#F27024] focus:bg-white"
                      required
                    >
                      {policies.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.policyNumber} ({p.productName.replace(/\s+Illustration$/i, '')})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-[12.5px] font-medium text-ink-secondary">
                      Deceased Name
                    </label>
                    <Input
                      value={deceasedName}
                      onChange={(e) => setDeceasedName(e.target.value)}
                      required
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[12.5px] font-medium text-ink-secondary">
                      Date of Death
                    </label>
                    <Input
                      type="date"
                      value={dateOfDeath}
                      onChange={(e) => setDateOfDeath(e.target.value)}
                      required
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[12.5px] font-medium text-ink-secondary">
                      Registration Number
                    </label>
                    <Input
                      value={regNo}
                      onChange={(e) => setRegNo(e.target.value)}
                      className="font-mono"
                      required
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="mb-1 block text-[12.5px] font-medium text-ink-secondary">
                      Issuing Authority
                    </label>
                    <Input
                      value={authority}
                      onChange={(e) => setAuthority(e.target.value)}
                      required
                    />
                  </div>
                </div>

                {missingDocs.length > 0 && (
                  <div className="rounded-xl border border-[#F3CEBA] bg-[#FDF5ED] p-3.5 text-[13px]">
                    <p className="font-semibold text-ink-primary">
                      Pending supporting documents checklist:
                    </p>
                    <ul className="mt-1.5 list-disc space-y-1 pl-5 text-ink-secondary">
                      {missingDocs.map((d) => (
                        <li key={d}>{d}</li>
                      ))}
                    </ul>
                  </div>
                )}

                <label className="flex cursor-pointer items-center gap-2.5 text-[13px] text-ink-primary">
                  <input
                    type="checkbox"
                    checked={verified}
                    onChange={(e) => setVerified(e.target.checked)}
                    className="h-4 w-4 accent-[#F27024]"
                  />
                  I verify that the extracted details match the original death certificate.
                </label>

                <Button type="submit" disabled={!verified || submitting}>
                  {submitting ? 'Submitting...' : 'Submit Claim Draft (Sandbox)'}
                </Button>
              </form>
            )}
          </Card>

          <div className="lg:col-span-5">
            <div
              className="rounded-2xl border border-[#F3CEBA] p-6 shadow-card"
              style={{
                background: 'linear-gradient(180deg, #FFF9F4 0%, #FDECE0 100%)',
              }}
            >
              <h2 className="text-[18px] font-bold text-ink-primary">
                {tr('Documents Checklist')}
              </h2>
              <p className="mt-1 text-[13px] text-ink-secondary">
                Keep these ready so the authorized operations team can verify faster.
              </p>

              <ul className="mt-4 space-y-2.5 text-[13px]">
                {[
                  'Official Death Certificate (photo or PDF)',
                  'Claimant / Nominee KYC (Aadhaar or PAN)',
                  'Cancelled cheque or bank passbook copy',
                  'Policy number or document (if available)',
                ].map((doc) => (
                  <li
                    key={doc}
                    className="flex items-center gap-2.5 rounded-xl border border-hairline bg-white px-3.5 py-2.5 font-medium text-ink-primary"
                  >
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-[#F27024]" strokeWidth={2} />
                    <span>{doc}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-4 flex items-start gap-2 rounded-xl bg-white/80 p-3 text-[12px] text-ink-secondary">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#D95D1E]" />
                <p>
                  OCR and AI assist document reading only. They never independently approve, reject, certify a death, or guarantee a settlement.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Claim Tracking Timeline */}
        <Card className="p-6">
          <div id="track" className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-[#F27024]" strokeWidth={2} />
              <h2 className="text-[18px] font-bold text-ink-primary">
                {tr('Claim Tracking Timeline')} ({claims.length})
              </h2>
            </div>
          </div>

          <div className="mt-4 space-y-4">
            {claims.length === 0 ? (
              <p className="text-[13.5px] text-ink-secondary">
                No claims submitted yet.
              </p>
            ) : (
              claims.map((c) => {
                const stepIdx = getClaimStepIndex(c.status);
                return (
                  <div
                    key={c.id}
                    className="rounded-2xl border border-hairline bg-[#FCFBF9] p-5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-hairline pb-3">
                      <div>
                        <span className="font-mono text-[15px] font-bold text-ink-primary">
                          {c.claimRef}
                        </span>
                        <span className="ml-2 text-[13px] text-ink-secondary">
                          ({c.policyNumber} · {c.deceasedName})
                        </span>
                      </div>
                      <Badge variant="saffron">{c.status.replace(/_/g, ' ')}</Badge>
                    </div>

                    {/* 4-Step Progress Bar */}
                    <div className="mt-4 grid grid-cols-4 gap-2 text-center">
                      {['Submitted', 'Under Review', 'Additional Info', 'Settled'].map(
                        (label, i) => {
                          const done = i <= stepIdx;
                          return (
                            <div key={label} className="flex flex-col items-center">
                              <span
                                className={
                                  done
                                    ? 'flex h-6 w-6 items-center justify-center rounded-full bg-[#F27024] text-white'
                                    : 'flex h-6 w-6 items-center justify-center rounded-full bg-surface-subtle text-ink-muted'
                                }
                              >
                                <Check className="h-3.5 w-3.5" strokeWidth={2.5} />
                              </span>
                              <span
                                className={
                                  done
                                    ? 'mt-1.5 text-[11.5px] font-semibold text-ink-primary'
                                    : 'mt-1.5 text-[11.5px] text-ink-muted'
                                }
                              >
                                {label}
                              </span>
                            </div>
                          );
                        },
                      )}
                    </div>

                    <div className="mt-4 space-y-2.5 border-l-2 border-[#F3CEBA] pl-4">
                      {c.history.map((h, i) => (
                        <div key={i} className="text-[13px]">
                          <div className="flex flex-wrap items-center gap-2 font-semibold text-ink-primary">
                            <CheckCircle2 className="h-3.5 w-3.5 text-[#F27024]" strokeWidth={2} />
                            <span className="capitalize">{h.status.replace(/_/g, ' ')}</span>
                            <span className="text-[11.5px] font-normal tabular-nums text-ink-muted">
                              {new Date(h.timestamp).toLocaleString()}
                            </span>
                          </div>
                          <p className="text-ink-secondary">{h.note}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })
            )}
          </div>
          <p className="mt-4 flex items-center gap-1.5 text-[12px] text-ink-muted">
            <ShieldCheck className="h-3.5 w-3.5" />
            Demo Mode: Submissions are saved in the sandbox awaiting human review.
          </p>
        </Card>
      </div>
    </PortalShell>
  );
}
