import { PolicyHealthStatus, PolicyStatus } from './index';

export interface PolicyHealthInput {
  /** Percentage of due premiums paid on time (0-100) */
  paymentConsistencyPct: number;
  /** Days until next premium due (negative if overdue) */
  daysToNextDue: number;
  /** Whether policy is in grace period or lapsed */
  policyStatus: PolicyStatus;
  /** Percentage of required KYC/policy docs uploaded (0-100) */
  documentCompletenessPct: number;
  /** Whether at least one valid nominee with allocation=100% is recorded */
  nomineeComplete: boolean;
}

export interface PolicyHealthFactor {
  key: string;
  label: string;
  weight: number;
  score: number;
  maxScore: number;
  detail: string;
}

export interface PolicyHealthResult {
  score: number;
  status: PolicyHealthStatus;
  factors: PolicyHealthFactor[];
  disclaimer: string;
}

const clamp = (val: number, min: number, max: number) =>
  Math.max(min, Math.min(max, val));

/**
 * Transparent 0-100 Policy Health Score.
 * Not a credit score or guarantee of continued coverage.
 */
export function calculatePolicyHealthScore(
  input: PolicyHealthInput,
): PolicyHealthResult {
  const consistencyScore = Math.round(
    clamp(input.paymentConsistencyPct, 0, 100) * 0.35,
  );

  let upcomingScore = 20;
  let upcomingDetail = 'Next due date is more than 15 days away';
  if (input.daysToNextDue < 0) {
    upcomingScore = 0;
    upcomingDetail = `Overdue by ${Math.abs(input.daysToNextDue)} days`;
  } else if (input.daysToNextDue <= 7) {
    upcomingScore = 10;
    upcomingDetail = `Due in ${input.daysToNextDue} days`;
  } else if (input.daysToNextDue <= 15) {
    upcomingScore = 15;
    upcomingDetail = `Due in ${input.daysToNextDue} days`;
  }

  let statusScore = 20;
  let statusDetail = 'Policy is active';
  if (input.policyStatus === PolicyStatus.GRACE_PERIOD) {
    statusScore = 8;
    statusDetail = 'In grace period — pay soon to avoid lapse';
  } else if (input.policyStatus === PolicyStatus.LAPSED) {
    statusScore = 0;
    statusDetail = 'Policy lapsed — revival assistance required';
  }

  const docsScore = Math.round(
    clamp(input.documentCompletenessPct, 0, 100) * 0.15,
  );

  const nomineeScore = input.nomineeComplete ? 10 : 0;

  const total = clamp(
    consistencyScore + upcomingScore + statusScore + docsScore + nomineeScore,
    0,
    100,
  );

  let status = PolicyHealthStatus.HEALTHY;
  if (total < 50 || input.policyStatus === PolicyStatus.LAPSED) {
    status = PolicyHealthStatus.AT_RISK;
  } else if (
    total < 80 ||
    input.policyStatus === PolicyStatus.GRACE_PERIOD ||
    !input.nomineeComplete
  ) {
    status = PolicyHealthStatus.ATTENTION_REQUIRED;
  }

  return {
    score: total,
    status,
    factors: [
      {
        key: 'payment_consistency',
        label: 'Premium payment consistency',
        weight: 35,
        score: consistencyScore,
        maxScore: 35,
        detail: `${Math.round(clamp(input.paymentConsistencyPct, 0, 100))}% paid on time`,
      },
      {
        key: 'upcoming_due',
        label: 'Upcoming payment status',
        weight: 20,
        score: upcomingScore,
        maxScore: 20,
        detail: upcomingDetail,
      },
      {
        key: 'policy_status',
        label: 'Policy status & lapse risk',
        weight: 20,
        score: statusScore,
        maxScore: 20,
        detail: statusDetail,
      },
      {
        key: 'documents',
        label: 'Document completeness',
        weight: 15,
        score: docsScore,
        maxScore: 15,
        detail: `${Math.round(clamp(input.documentCompletenessPct, 0, 100))}% verified`,
      },
      {
        key: 'nominee',
        label: 'Nominee information',
        weight: 10,
        score: nomineeScore,
        maxScore: 10,
        detail: input.nomineeComplete
          ? 'Nominee details complete'
          : 'Nominee details missing or incomplete',
      },
    ],
    disclaimer:
      'Policy Health Score is an informational tracking indicator, not a credit score or guarantee of continued coverage.',
  };
}

