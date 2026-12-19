import {
  formatCurrency,
  type CurrencyCode,
  type PassportRecord,
} from './calculators.ts';

export const DEFAULT_COMPARE_SLUGS = ['uk', 'ireland', 'australia'] as const;

export type QuotaTrafficTone = 'emerald' | 'amber' | 'rose';

export interface QuotaTrafficInfo {
  tone: QuotaTrafficTone;
  badge: string;
  detail: string;
}

export interface ComparatorFeeInfo {
  status: 'na' | 'free' | 'paid' | 'confirm';
  label: string;
  note: string;
}

export interface ComparatorProofInfo {
  status: 'verified' | 'confirm' | 'student_ref';
  label: string;
  note: string;
}

export function parseCompareSlugs(
  raw: string | null | undefined,
  validSlugs: readonly string[],
  fallback: readonly string[] = DEFAULT_COMPARE_SLUGS,
): string[] {
  const validSet = new Set(validSlugs.map((s) => s.trim().toLowerCase()));
  const safeFallback = [...fallback].filter((s) => validSet.has(s)).slice(0, 3);

  if (!raw || typeof raw !== 'string') {
    return safeFallback.length >= 2 ? safeFallback : validSlugs.slice(0, 3);
  }

  const parsed = raw
    .split(',')
    .map((token) => token.trim().toLowerCase())
    .filter((token) => token.length > 0 && validSet.has(token));

  const unique = [...new Set(parsed)].slice(0, 3);

  if (unique.length >= 2) {
    return unique;
  }

  if (unique.length === 1) {
    const first = unique[0];
    const preferredPair = first === 'australia' ? 'uk' : 'australia';
    const companion = validSet.has(preferredPair)
      ? preferredPair
      : validSlugs.find((s) => s !== first);
    return companion ? [first, companion] : [first];
  }

  return safeFallback.length >= 2 ? safeFallback : validSlugs.slice(0, 3);
}

export function getQuotaTrafficLight(passport: PassportRecord): QuotaTrafficInfo {
  if (!passport.working_holiday.eligible) {
    return {
      tone: 'rose',
      badge: 'No WH Treaty',
      detail: 'Use Student Visa (28h/wk) or Digital Nomad (¥10M+)',
    };
  }

  if (passport.wh_highlights.no_annual_cap) {
    return {
      tone: 'emerald',
      badge: 'Unlimited · No Cap',
      detail: 'Apply year-round before turning 31',
    };
  }

  const rawDisplay = passport.wh_highlights.quota_display;
  const numericMatch = rawDisplay.replace(/,/g, '').match(/\d+/);
  const cap = numericMatch ? Number(numericMatch[0]) : null;

  return {
    tone: 'amber',
    badge: rawDisplay,
    detail:
      cap !== null && cap <= 500
        ? 'Tight annual cap — apply early'
        : 'Annual quota cap — check embassy window',
  };
}

export function formatComparatorFee(
  passport: PassportRecord,
  symbols: Record<string, string>,
): ComparatorFeeInfo {
  const wh = passport.working_holiday;
  if (!wh.eligible) {
    return {
      status: 'na',
      label: 'N/A (No WH)',
      note: 'Student/Nomad: Confirm w/ Embassy',
    };
  }

  if (wh.official_fee_local === 0) {
    return {
      status: 'free',
      label: 'Free (0)',
      note: 'Fee-exempt under bilateral treaty',
    };
  }

  if (typeof wh.official_fee_local === 'number' && Number.isFinite(wh.official_fee_local) && wh.official_fee_local > 0) {
    const feeCurrency = (wh.official_fee_currency as CurrencyCode | null) ?? passport.currency;
    return {
      status: 'paid',
      label: formatCurrency(wh.official_fee_local, feeCurrency, symbols),
      note: 'Official consular issuance fee',
    };
  }

  return {
    status: 'confirm',
    label: 'Confirm w/ Embassy',
    note: 'Verify current embassy fee schedule',
  };
}

export function formatComparatorProofOfFunds(
  passport: PassportRecord,
  symbols: Record<string, string>,
): ComparatorProofInfo {
  const wh = passport.working_holiday;
  if (!wh.eligible) {
    return {
      status: 'student_ref',
      label: '¥1.5M–¥2.0M (Student COE)',
      note: 'Liquidity check — not an expense',
    };
  }

  if (typeof wh.proof_of_funds_local === 'number' && Number.isFinite(wh.proof_of_funds_local)) {
    const fundsCurrency = (wh.proof_of_funds_currency as CurrencyCode | null) ?? passport.currency;
    return {
      status: 'verified',
      label: formatCurrency(wh.proof_of_funds_local, fundsCurrency, symbols),
      note: 'Bank balance proof — liquidity, not an expense',
    };
  }

  return {
    status: 'confirm',
    label: 'Confirm w/ Embassy',
    note: 'No single statutory figure published — check embassy checklist',
  };
}
