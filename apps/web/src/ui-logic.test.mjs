import test from 'node:test';
import assert from 'node:assert/strict';

test('INR currency formatting uses Indian numbering system', () => {
  const formatted = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(1000000);
  assert.equal(formatted, '₹10,00,000');
});

