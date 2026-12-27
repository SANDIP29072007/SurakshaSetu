import test from 'node:test';
import assert from 'node:assert/strict';
import { calculatePolicyHealthScore } from './health-score';
import { PolicyHealthStatus, PolicyStatus } from './index';

test('healthy active policy scores 100', () => {
  const result = calculatePolicyHealthScore({
    paymentConsistencyPct: 100,
    daysToNextDue: 45,
    policyStatus: PolicyStatus.ACTIVE,
    documentCompletenessPct: 100,
    nomineeComplete: true,
  });
  assert.equal(result.score, 100);
  assert.equal(result.status, PolicyHealthStatus.HEALTHY);
  assert.equal(result.factors.length, 5);
});

test('lapsed policy without nominee is at risk', () => {
  const result = calculatePolicyHealthScore({
    paymentConsistencyPct: 40,
    daysToNextDue: -12,
    policyStatus: PolicyStatus.LAPSED,
    documentCompletenessPct: 50,
    nomineeComplete: false,
  });
  assert.equal(result.status, PolicyHealthStatus.AT_RISK);
  assert.ok(result.score < 50);
});

