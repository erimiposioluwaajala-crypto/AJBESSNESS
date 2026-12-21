import type { ApplicationType, CurrencyCode } from '../types';

export const DEFAULT_NGN_PER_USD = 1580;

export function convertCurrency(
  amountUsd: number,
  target: CurrencyCode,
  ngnPerUsd = DEFAULT_NGN_PER_USD,
): number {
  const safeAmount = Number.isFinite(amountUsd) ? Math.max(0, amountUsd) : 0;
  const safeRate = Number.isFinite(ngnPerUsd) && ngnPerUsd > 0 ? ngnPerUsd : DEFAULT_NGN_PER_USD;
  return target === 'NGN' ? Math.round(safeAmount * safeRate) : Math.round(safeAmount * 100) / 100;
}

export function formatMoney(amount: number, currency: CurrencyCode, compact = false): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  const symbol = currency === 'NGN' ? '₦' : '$';
  if (compact) {
    const abs = Math.abs(safe);
    const sign = safe < 0 ? '-' : '';
    if (abs >= 1_000_000_000) return `${sign}${symbol}${(abs / 1_000_000_000).toFixed(2)}B`;
    if (abs >= 1_000_000) return `${sign}${symbol}${(abs / 1_000_000).toFixed(1)}M`;
    if (abs >= 1_000) return `${sign}${symbol}${(abs / 1_000).toFixed(1)}K`;
  }
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    currencyDisplay: 'narrowSymbol',
    maximumFractionDigits: currency === 'NGN' ? 0 : 2,
    minimumFractionDigits: 0,
  }).format(safe);
}

export interface SavingsProjection {
  futureValue: number;
  totalContributed: number;
  estimatedGrowth: number;
  yearlyBreakdown: { year: number; balance: number; contributed: number }[];
}

export function calculateSavingsProjection(
  initialPrincipal: number,
  monthlyContribution: number,
  annualRatePercent: number,
  years: number,
): SavingsProjection {
  const p = Math.max(0, Number.isFinite(initialPrincipal) ? initialPrincipal : 0);
  const m = Math.max(0, Number.isFinite(monthlyContribution) ? monthlyContribution : 0);
  const r = Math.max(0, Math.min(40, Number.isFinite(annualRatePercent) ? annualRatePercent : 0)) / 100;
  const y = Math.max(1, Math.min(40, Math.floor(Number.isFinite(years) ? years : 1)));

  const monthlyRate = r / 12;
  let balance = p;
  let contributed = p;
  const yearlyBreakdown: { year: number; balance: number; contributed: number }[] = [];

  for (let year = 1; year <= y; year++) {
    for (let month = 1; month <= 12; month++) {
      balance = balance * (1 + monthlyRate) + m;
      contributed += m;
    }
    yearlyBreakdown.push({
      year,
      balance: Math.round(balance),
      contributed: Math.round(contributed),
    });
  }

  return {
    futureValue: Math.round(balance),
    totalContributed: Math.round(contributed),
    estimatedGrowth: Math.max(0, Math.round(balance - contributed)),
    yearlyBreakdown,
  };
}

export interface LoanEstimate {
  monthlyPayment: number;
  totalRepayment: number;
  totalInterest: number;
}

export function calculateLoanEstimate(
  principal: number,
  annualRatePercent: number,
  months: number,
): LoanEstimate {
  const p = Math.max(0, Number.isFinite(principal) ? principal : 0);
  const n = Math.max(1, Math.min(360, Math.floor(Number.isFinite(months) ? months : 12)));
  const monthlyRate = Math.max(0, Number.isFinite(annualRatePercent) ? annualRatePercent : 0) / 100 / 12;

  if (p === 0) {
    return { monthlyPayment: 0, totalRepayment: 0, totalInterest: 0 };
  }
  if (monthlyRate === 0) {
    const monthly = p / n;
    return {
      monthlyPayment: Math.round(monthly),
      totalRepayment: Math.round(p),
      totalInterest: 0,
    };
  }
  const factor = Math.pow(1 + monthlyRate, n);
  const monthly = (p * monthlyRate * factor) / (factor - 1);
  const totalRepayment = monthly * n;
  return {
    monthlyPayment: Math.round(monthly),
    totalRepayment: Math.round(totalRepayment),
    totalInterest: Math.max(0, Math.round(totalRepayment - p)),
  };
}

export function calculateGoalProgressPercent(currentAmount: number, targetAmount: number): number {
  if (!Number.isFinite(targetAmount) || targetAmount <= 0) return 0;
  const current = Number.isFinite(currentAmount) ? Math.max(0, currentAmount) : 0;
  return Math.min(100, Math.round((current / targetAmount) * 100));
}

export function generateReferenceCode(type: ApplicationType, timestamp = Date.now()): string {
  const prefixMap: Record<ApplicationType, string> = {
    'Customer Registration': 'REG',
    'Loan Application': 'LON',
    'Business Financing': 'BIZ',
    'Investment Consultation': 'INV',
    'Financial Advisory': 'ADV',
    'General Enquiry': 'ENQ',
    'Service Request': 'SRV',
  };
  const prefix = prefixMap[type] || 'AFG';
  const suffix = String(timestamp).slice(-5);
  return `AFG-${prefix}-${suffix}`;
}

export interface ApplicationValidationInput {
  fullName: string;
  email: string;
  phone: string;
  purpose: string;
  requestedAmount: number;
  requiresAmount: boolean;
}

export interface ValidationResult {
  valid: boolean;
  errors: Record<string, string>;
}

export function validateApplicationInput(input: ApplicationValidationInput): ValidationResult {
  const errors: Record<string, string> = {};
  const trimmedName = input.fullName.trim();
  const trimmedEmail = input.email.trim();
  const trimmedPhone = input.phone.trim();
  const trimmedPurpose = input.purpose.trim();

  if (trimmedName.length < 2 || trimmedName.length > 120) {
    errors.fullName = 'Please enter your full name (2–120 characters).';
  }
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  if (!emailPattern.test(trimmedEmail) || trimmedEmail.length > 160) {
    errors.email = 'Please enter a valid email address.';
  }
  if (trimmedPhone.length < 5 || trimmedPhone.length > 32) {
    errors.phone = 'Please enter a valid phone number.';
  }
  if (trimmedPurpose.length < 5 || trimmedPurpose.length > 1000) {
    errors.purpose = 'Please describe your request in 5–1000 characters.';
  }
  if (input.requiresAmount && (!Number.isFinite(input.requestedAmount) || input.requestedAmount <= 0)) {
    errors.requestedAmount = 'Please enter an amount greater than 0.';
  }
  if (input.requestedAmount > 10_000_000_000) {
    errors.requestedAmount = 'Requested amount exceeds online enquiry limit.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function sanitizeWhatsappHref(phoneNumber: string, message: string): string {
  const digits = phoneNumber.replace(/\D/g, '');
  const encoded = encodeURIComponent(message.slice(0, 300));
  return `https://wa.me/${digits || '2348000000000'}?text=${encoded}`;
}

export function matchesSearchQuery(
  query: string,
  fields: (string | undefined)[],
): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  return fields.some((field) => (field || '').toLowerCase().includes(q));
}
