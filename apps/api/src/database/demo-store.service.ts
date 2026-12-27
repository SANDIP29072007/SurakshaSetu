import { Injectable } from '@nestjs/common';
import {
  AgentStatus,
  ApplicationStatus,
  ClaimStatus,
  PolicyStatus,
  SupportedLanguage,
  UserRole,
} from '@surakshasetu/shared';

export interface DemoUserRecord {
  id: string;
  phone: string;
  email: string;
  role: UserRole;
  fullName: string;
  preferredLanguage: SupportedLanguage;
  occupation?: string;
  monthlyIncomeInr?: number;
  state?: string;
  district?: string;
  agentId?: string;
}

export interface DemoAgentRecord {
  id: string;
  userId: string;
  agentCode: string;
  fullName: string;
  registeredPhone: string;
  authorizedRegion: string;
  licenseNumber: string;
  status: AgentStatus;
  qrToken: string;
  lastVerifiedAt: string;
}

export interface DemoProductRecord {
  id: string;
  code: string;
  name: string;
  category: string;
  description: string;
  minMonthlyPremiumInr: number;
  minSumAssuredInr: number;
  maxSumAssuredInr: number;
  policyTermYears: number;
  gracePeriodDays: number;
  paymentFrequencies: string[];
  exclusions: string[];
  isDemoIllustration: boolean;
}

export interface DemoPolicyRecord {
  id: string;
  policyNumber: string;
  customerId: string;
  agentId: string;
  productId: string;
  productName: string;
  sumAssuredInr: number;
  premiumAmountInr: number;
  paymentFrequency: string;
  status: PolicyStatus;
  startDate: string;
  expiryDate: string;
  nextDueDate: string;
  paymentConsistencyPct: number;
  documentCompletenessPct: number;
  nominee?: { fullName: string; relationship: string; allocationPct: number; phone: string };
  isDemo: boolean;
}

export interface DemoClaimRecord {
  id: string;
  claimRef: string;
  policyId: string;
  policyNumber: string;
  claimantUserId: string;
  deceasedName: string;
  dateOfDeath: string;
  deathCertRegNo: string;
  issuingAuthority: string;
  claimantVerifiedData: boolean;
  status: ClaimStatus;
  fraudFlags: { code: string; label: string }[];
  documents: { id: string; docType: string; fileName: string; verifiedByOps: boolean; uploadedAt: string }[];
  history: { status: ClaimStatus; note: string; timestamp: string }[];
  insurerMode: 'sandbox' | 'live';
  submittedAt?: string;
  createdAt: string;
}

export interface DemoAuditLog {
  id: string;
  actorUserId?: string;
  actorRole?: string;
  action: string;
  entityType: string;
  entityId?: string;
  details: Record<string, unknown>;
  createdAt: string;
}

@Injectable()
export class DemoStoreService {
  readonly users: DemoUserRecord[] = [
    {
      id: '22222222-2222-2222-2222-222222222201',
      phone: '+919876543210',
      email: 'ramesh.demo@surakshasetu.in',
      role: UserRole.CUSTOMER,
      fullName: 'Ramesh Kumar',
      preferredLanguage: SupportedLanguage.HI,
      occupation: 'Delivery Partner',
      monthlyIncomeInr: 18000,
      state: 'Uttar Pradesh',
      district: 'Varanasi',
    },
    {
      id: '22222222-2222-2222-2222-222222222202',
      phone: '+919876543211',
      email: 'priya.demo@surakshasetu.in',
      role: UserRole.CUSTOMER,
      fullName: 'Priya Patel',
      preferredLanguage: SupportedLanguage.GU,
      occupation: 'Tailoring & Home Business',
      monthlyIncomeInr: 15000,
      state: 'Gujarat',
      district: 'Surat',
    },
    {
      id: '22222222-2222-2222-2222-222222222203',
      phone: '+919811112222',
      email: 'rajesh.agent@surakshasetu.in',
      role: UserRole.AGENT,
      fullName: 'Rajesh Sharma',
      preferredLanguage: SupportedLanguage.HI,
      agentId: '33333333-3333-3333-3333-333333333301',
    },
    {
      id: '22222222-2222-2222-2222-222222222204',
      phone: '+919811113333',
      email: 'vikram.agent@surakshasetu.in',
      role: UserRole.AGENT,
      fullName: 'Vikram Mehta',
      preferredLanguage: SupportedLanguage.HI,
      agentId: '33333333-3333-3333-3333-333333333302',
    },
    {
      id: '22222222-2222-2222-2222-222222222205',
      phone: '+919822224444',
      email: 'ananya.ops@surakshasetu.in',
      role: UserRole.OPS,
      fullName: 'Ananya Verma',
      preferredLanguage: SupportedLanguage.EN,
    },
    {
      id: '22222222-2222-2222-2222-222222222206',
      phone: '+919833335555',
      email: 'admin@surakshasetu.in',
      role: UserRole.ADMIN,
      fullName: 'Siddharth Rao',
      preferredLanguage: SupportedLanguage.EN,
    },
  ];

  readonly agents: DemoAgentRecord[] = [
    {
      id: '33333333-3333-3333-3333-333333333301',
      userId: '22222222-2222-2222-2222-222222222203',
      agentCode: 'AGT-UP-1042',
      fullName: 'Rajesh Sharma',
      registeredPhone: '+919811112222',
      authorizedRegion: 'Varanasi & Purvanchal, UP',
      licenseNumber: 'IRDAI-DEMO-1042',
      status: AgentStatus.VERIFIED,
      qrToken: 'SS-QR-RAJESH-1042',
      lastVerifiedAt: new Date().toISOString(),
    },
    {
      id: '33333333-3333-3333-3333-333333333302',
      userId: '22222222-2222-2222-2222-222222222204',
      agentCode: 'AGT-GJ-2088',
      fullName: 'Vikram Mehta',
      registeredPhone: '+919811113333',
      authorizedRegion: 'Ahmedabad Urban, GJ',
      licenseNumber: 'IRDAI-DEMO-2088',
      status: AgentStatus.SUSPENDED,
      qrToken: 'SS-QR-VIKRAM-2088',
      lastVerifiedAt: new Date(Date.now() - 14 * 86400000).toISOString(),
    },
  ];

  readonly products: DemoProductRecord[] = [
    {
      id: '44444444-4444-4444-4444-444444444401',
      code: 'SARAL-SURAKSHA-90',
      name: 'Saral Micro Term Illustration',
      category: 'micro_term',
      description:
        'Educational micro-term protection illustration designed for gig workers and daily-wage earners (approx. ₹3/day illustration).',
      minMonthlyPremiumInr: 90,
      minSumAssuredInr: 200000,
      maxSumAssuredInr: 500000,
      policyTermYears: 10,
      gracePeriodDays: 30,
      paymentFrequencies: ['monthly', 'quarterly', 'annual'],
      exclusions: [
        'Suicide within first 12 months (standard clause)',
        'Undisclosed pre-existing terminal illness',
      ],
      isDemoIllustration: true,
    },
    {
      id: '44444444-4444-4444-4444-444444444402',
      code: 'PARIVAR-KAVACH-150',
      name: 'Parivar Kavach Term Illustration',
      category: 'term',
      description:
        'Educational family protection illustration with higher sum assured (approx. ₹5/day illustration).',
      minMonthlyPremiumInr: 150,
      minSumAssuredInr: 500000,
      maxSumAssuredInr: 1500000,
      policyTermYears: 15,
      gracePeriodDays: 30,
      paymentFrequencies: ['monthly', 'quarterly', 'annual'],
      exclusions: [
        'Suicide within first 12 months',
        'Hazardous adventure sports unless declared',
      ],
      isDemoIllustration: true,
    },
    {
      id: '44444444-4444-4444-4444-444444444403',
      code: 'SHRAMIK-ACCIDENT-60',
      name: 'Shramik Suraksha Rider Illustration',
      category: 'accident',
      description:
        'Educational accidental death & disability illustration for drivers and delivery partners.',
      minMonthlyPremiumInr: 60,
      minSumAssuredInr: 300000,
      maxSumAssuredInr: 1000000,
      policyTermYears: 5,
      gracePeriodDays: 15,
      paymentFrequencies: ['monthly', 'annual'],
      exclusions: ['Self-inflicted injury', 'Driving under intoxication'],
      isDemoIllustration: true,
    },
  ];

  readonly policies: DemoPolicyRecord[] = [
    {
      id: '55555555-5555-5555-5555-555555555501',
      policyNumber: 'SS-DEMO-2025-8841',
      customerId: '22222222-2222-2222-2222-222222222201',
      agentId: '33333333-3333-3333-3333-333333333301',
      productId: '44444444-4444-4444-4444-444444444402',
      productName: 'Parivar Kavach Term Illustration',
      sumAssuredInr: 1000000,
      premiumAmountInr: 150,
      paymentFrequency: 'monthly',
      status: PolicyStatus.ACTIVE,
      startDate: '2025-01-15',
      expiryDate: '2040-01-15',
      nextDueDate: new Date(Date.now() + 12 * 86400000).toISOString().slice(0, 10),
      paymentConsistencyPct: 95,
      documentCompletenessPct: 100,
      nominee: {
        fullName: 'Sunita Devi',
        relationship: 'Spouse',
        allocationPct: 100,
        phone: '+919876543219',
      },
      isDemo: true,
    },
    {
      id: '55555555-5555-5555-5555-555555555502',
      policyNumber: 'SS-DEMO-2024-3109',
      customerId: '22222222-2222-2222-2222-222222222201',
      agentId: '33333333-3333-3333-3333-333333333301',
      productId: '44444444-4444-4444-4444-444444444401',
      productName: 'Saral Micro Term Illustration',
      sumAssuredInr: 300000,
      premiumAmountInr: 90,
      paymentFrequency: 'monthly',
      status: PolicyStatus.GRACE_PERIOD,
      startDate: '2024-06-01',
      expiryDate: '2034-06-01',
      nextDueDate: new Date(Date.now() - 6 * 86400000).toISOString().slice(0, 10),
      paymentConsistencyPct: 72,
      documentCompletenessPct: 75,
      isDemo: true,
    },
  ];

  readonly applications: {
    id: string;
    applicationRef: string;
    customerId: string;
    agentId?: string;
    productId: string;
    productName: string;
    sumAssuredInr: number;
    premiumInr: number;
    paymentFrequency: string;
    nomineeName: string;
    nomineeRelationship: string;
    status: ApplicationStatus;
    createdAt: string;
  }[] = [
    {
      id: '77777777-7777-7777-7777-777777777701',
      applicationRef: 'APP-DEMO-2026-102',
      customerId: '22222222-2222-2222-2222-222222222202',
      agentId: '33333333-3333-3333-3333-333333333301',
      productId: '44444444-4444-4444-4444-444444444401',
      productName: 'Saral Micro Term Illustration',
      sumAssuredInr: 300000,
      premiumInr: 90,
      paymentFrequency: 'monthly',
      nomineeName: 'Kiran Patel',
      nomineeRelationship: 'Spouse',
      status: ApplicationStatus.UNDER_REVIEW,
      createdAt: new Date(Date.now() - 2 * 86400000).toISOString(),
    },
  ];

  readonly claims: DemoClaimRecord[] = [
    {
      id: '66666666-6666-6666-6666-666666666601',
      claimRef: 'CLM-DEMO-2026-019',
      policyId: '55555555-5555-5555-5555-555555555502',
      policyNumber: 'SS-DEMO-2024-3109',
      claimantUserId: '22222222-2222-2222-2222-222222222201',
      deceasedName: 'Mohan Lal (Sample)',
      dateOfDeath: '2026-11-18',
      deathCertRegNo: 'UP-VNS-DC-2026-4412',
      issuingAuthority: 'Varanasi Nagar Nigam',
      claimantVerifiedData: true,
      status: ClaimStatus.UNDER_REVIEW,
      fraudFlags: [
        {
          code: 'EARLY_DURATION',
          label: 'Policy duration under 3 years — standard verification recommended',
        },
      ],
      documents: [
        {
          id: 'doc-1',
          docType: 'death_certificate',
          fileName: 'death_certificate_sample.jpg',
          verifiedByOps: true,
          uploadedAt: new Date(Date.now() - 3 * 86400000).toISOString(),
        },
        {
          id: 'doc-2',
          docType: 'claimant_id',
          fileName: 'aadhaar_masked_sample.pdf',
          verifiedByOps: false,
          uploadedAt: new Date(Date.now() - 3 * 86400000).toISOString(),
        },
      ],
      history: [
        {
          status: ClaimStatus.DRAFT,
          note: 'Claim draft created via OCR upload',
          timestamp: new Date(Date.now() - 3 * 86400000).toISOString(),
        },
        {
          status: ClaimStatus.SUBMITTED,
          note: 'Claimant verified extracted details and submitted demo claim',
          timestamp: new Date(Date.now() - 3 * 86400000 + 600000).toISOString(),
        },
        {
          status: ClaimStatus.UNDER_REVIEW,
          note: 'Assigned to Operations Officer for human review',
          timestamp: new Date(Date.now() - 2 * 86400000).toISOString(),
        },
      ],
      insurerMode: 'sandbox',
      submittedAt: new Date(Date.now() - 3 * 86400000).toISOString(),
      createdAt: new Date(Date.now() - 3 * 86400000).toISOString(),
    },
  ];

  readonly notifications: {
    id: string;
    userId: string;
    channel: string;
    category: string;
    title: string;
    body: string;
    read: boolean;
    createdAt: string;
  }[] = [
    {
      id: 'notif-1',
      userId: '22222222-2222-2222-2222-222222222201',
      channel: 'whatsapp',
      category: 'grace_period_warning',
      title: 'Grace period active on SS-DEMO-2024-3109',
      body: 'Your ₹90 monthly premium is overdue by 6 days. Pay within the 30-day grace period to avoid policy lapse.',
      read: false,
      createdAt: new Date(Date.now() - 3600000).toISOString(),
    },
    {
      id: 'notif-2',
      userId: '22222222-2222-2222-2222-222222222201',
      channel: 'in_app',
      category: 'claim_update',
      title: 'Claim CLM-DEMO-2026-019 under review',
      body: 'Operations team is reviewing uploaded documents. No action needed right now.',
      read: false,
      createdAt: new Date(Date.now() - 86400000).toISOString(),
    },
  ];

  readonly fraudReports: {
    id: string;
    agentCode?: string;
    reporterPhone?: string;
    reason: string;
    status: 'open' | 'reviewed';
    createdAt: string;
  }[] = [];

  readonly auditLogs: DemoAuditLog[] = [];

  readonly conversations: {
    id: string;
    userId?: string;
    channel: 'web' | 'whatsapp';
    phone?: string;
    language: SupportedLanguage;
    escalatedToHuman: boolean;
    messages: {
      id: string;
      sender: 'user' | 'bot' | 'agent';
      language: SupportedLanguage;
      text: string;
      createdAt: string;
    }[];
  }[] = [];

  readonly knowledgeBase = [
    {
      slug: 'term-insurance-basics',
      title: 'What is Term Life Insurance',
      category: 'basics',
      content:
        'Term life insurance is a pure protection plan (suraksha kavach). If the insured person passes away during the policy term, the nominee receives the sum assured, subject to policy terms and conditions.',
    },
    {
      slug: 'grace-period-rules',
      title: 'Grace Period and Policy Lapse',
      category: 'servicing',
      content:
        'A grace period (typically 15–30 days after the due date) allows you to pay an overdue premium without losing coverage. If unpaid after the grace period, the policy may lapse and require revival per insurer rules.',
    },
    {
      slug: 'claim-process-guide',
      title: 'How Life Insurance Claims Work',
      category: 'claims',
      content:
        'To initiate a claim, submit the death certificate, policy details, and claimant KYC/bank documents. An authorized human officer reviews the documents before any decision.',
    },
  ];

  logAudit(entry: Omit<DemoAuditLog, 'id' | 'createdAt'>) {
    this.auditLogs.unshift({
      id: `aud-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      ...entry,
      createdAt: new Date().toISOString(),
    });
  }
}

