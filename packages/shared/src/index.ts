export enum UserRole {
  CUSTOMER = 'CUSTOMER',
  AGENT = 'AGENT',
  OPS = 'OPS',
  ADMIN = 'ADMIN',
}

export enum SupportedLanguage {
  EN = 'en',
  HI = 'hi',
  GU = 'gu',
  BHO = 'bho',
}

export const LANGUAGE_LABELS: Record<SupportedLanguage, string> = {
  [SupportedLanguage.EN]: 'English',
  [SupportedLanguage.HI]: 'हिन्दी (Hindi)',
  [SupportedLanguage.GU]: 'ગુજરાતી (Gujarati)',
  [SupportedLanguage.BHO]: 'भोजपुरी (Bhojpuri)',
};

export enum AgentStatus {
  PENDING = 'pending',
  VERIFIED = 'verified',
  SUSPENDED = 'suspended',
  REVOKED = 'revoked',
}

export enum PolicyStatus {
  ACTIVE = 'active',
  GRACE_PERIOD = 'grace_period',
  LAPSED = 'lapsed',
  PAID_UP = 'paid_up',
  MATURED = 'matured',
}

export enum PolicyHealthStatus {
  HEALTHY = 'healthy',
  ATTENTION_REQUIRED = 'attention_required',
  AT_RISK = 'at_risk',
}

export enum ClaimStatus {
  DRAFT = 'draft',
  DOCUMENTS_PENDING = 'documents_pending',
  SUBMITTED = 'submitted',
  UNDER_REVIEW = 'under_review',
  ADDITIONAL_INFO_REQUIRED = 'additional_info_required',
  APPROVED = 'approved',
  REJECTED = 'rejected',
  SETTLED = 'settled',
}

export enum ApplicationStatus {
  DRAFT = 'draft',
  SUBMITTED = 'submitted',
  UNDER_REVIEW = 'under_review',
  APPROVED = 'approved',
  REJECTED = 'rejected',
}

export const DEMO_DISCLAIMER =
  'Demo Mode: Educational illustration and simulated workflow. Not an issued SBI Life policy, confirmed premium, or regulated financial advice.';

export * from './health-score';

