import assert from 'node:assert/strict';
import test from 'node:test';
import {
  calculateAffordability,
  maximumLoanFromEmi,
  monthlyEmi,
  yearlyAmortization,
} from '../lib/finance';

void test('calculates a standard reducing-balance EMI', () => {
  assert.ok(Math.abs(monthlyEmi(5_000_000, 8, 20) - 41_822.01) < 1);
});

void test('supports a zero-interest edge case', () => {
  assert.equal(monthlyEmi(1_200_000, 0, 10), 10_000);
});

void test('maximum loan reverses the EMI calculation', () => {
  const emi = monthlyEmi(7_500_000, 8.25, 20);
  assert.ok(Math.abs(maximumLoanFromEmi(emi, 8.25, 20) - 7_500_000) < 1);
});

void test('affordability includes obligations and a higher-rate stress test', () => {
  const result = calculateAffordability({
    propertyPrice: 8_000_000,
    downPayment: 2_000_000,
    annualRate: 8,
    years: 20,
    monthlyIncome: 180_000,
    coApplicantIncome: 40_000,
    existingEmis: 10_000,
  });
  assert.equal(result.loanAmount, 6_000_000);
  assert.ok(result.debtRatio > 0);
  assert.ok(result.stressedEmi > result.emi);
  assert.ok(['comfortable', 'tight', 'high-risk'].includes(result.status));
});

void test('amortization reaches a near-zero balance and repays principal', () => {
  const principal = 4_000_000;
  const rows = yearlyAmortization(principal, 7.5, 15);
  const principalPaid = rows.reduce((sum, row) => sum + row.principal, 0);
  assert.equal(rows.length, 15);
  assert.ok(rows.at(-1)!.balance < 10);
  assert.ok(Math.abs(principalPaid - principal) < 15);
});
