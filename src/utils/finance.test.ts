import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateGoalProgressPercent,
  calculateLoanEstimate,
  calculateSavingsProjection,
  convertCurrency,
  generateReferenceCode,
  matchesSearchQuery,
  sanitizeWhatsappHref,
  validateApplicationInput,
} from './finance';

test('convertCurrency accurately converts USD to NGN and preserves USD', () => {
  assert.equal(convertCurrency(1000, 'NGN', 1580), 1_580_000);
  assert.equal(convertCurrency(1000, 'USD', 1580), 1000);
  assert.equal(convertCurrency(-50, 'NGN', 1580), 0);
});

test('calculateSavingsProjection grows principal with compound interest', () => {
  const res = calculateSavingsProjection(10000, 500, 12, 5);
  assert.equal(res.totalContributed, 10000 + 500 * 60);
  assert.ok(res.futureValue > res.totalContributed);
  assert.equal(res.estimatedGrowth, res.futureValue - res.totalContributed);
  assert.equal(res.yearlyBreakdown.length, 5);
});

test('calculateLoanEstimate handles interest and zero-interest loans', () => {
  const zero = calculateLoanEstimate(12000, 0, 12);
  assert.equal(zero.monthlyPayment, 1000);
  assert.equal(zero.totalInterest, 0);

  const amort = calculateLoanEstimate(100000, 12, 24);
  assert.ok(amort.monthlyPayment > 4500 && amort.monthlyPayment < 4900);
  assert.ok(amort.totalInterest > 0);
});

test('calculateGoalProgressPercent caps safely at 100% and handles zero targets', () => {
  assert.equal(calculateGoalProgressPercent(50, 100), 50);
  assert.equal(calculateGoalProgressPercent(250, 100), 100);
  assert.equal(calculateGoalProgressPercent(50, 0), 0);
});

test('generateReferenceCode emits valid Firestore-safe IDs', () => {
  const code = generateReferenceCode('Loan Application', 1766345900000);
  assert.match(code, /^AFG-LON-\d{5}$/);
});

test('validateApplicationInput enforces required fields and email format', () => {
  const invalid = validateApplicationInput({
    fullName: 'A',
    email: 'not-an-email',
    phone: '123',
    purpose: 'hi',
    requestedAmount: 0,
    requiresAmount: true,
  });
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.fullName);
  assert.ok(invalid.errors.email);
  assert.ok(invalid.errors.phone);
  assert.ok(invalid.errors.purpose);
  assert.ok(invalid.errors.requestedAmount);

  const valid = validateApplicationInput({
    fullName: 'Tunde Ajala',
    email: 'tunde@example.com',
    phone: '+234 803 555 0192',
    purpose: 'Expanding commercial distribution inventory across Lagos.',
    requestedAmount: 2500000,
    requiresAmount: true,
  });
  assert.equal(valid.valid, true);
});

test('sanitizeWhatsappHref strips non-digits and encodes message safely', () => {
  const href = sanitizeWhatsappHref('+234 (803) 555-0199', 'Hello Ajala Group');
  assert.equal(href, 'https://wa.me/2348035550199?text=Hello%20Ajala%20Group');
});

test('matchesSearchQuery performs case-insensitive substring matching', () => {
  assert.equal(matchesSearchQuery('wealth', ['Personal Financial Planning', 'Wealth Management']), true);
  assert.equal(matchesSearchQuery('crypto', ['Personal Financial Planning', 'Savings Plans']), false);
  assert.equal(matchesSearchQuery('', ['Anything']), true);
});
