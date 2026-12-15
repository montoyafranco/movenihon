export type CurrencyCode = 'JPY' | 'USD' | 'GBP' | 'AUD' | 'CAD' | 'NZD' | 'EUR';
export type VisaPath = 'working-holiday' | 'student' | 'digital-nomad';
export type HousingTierId = 'budget-sharehouse' | 'standard-sharehouse' | 'furnished-apartment';

export interface FieldSource {
  url: string;
  authority: string;
  checked_at: string;
  direction: string;
}

export interface PassportRecord {
  slug: string;
  name: string;
  shortName: string;
  flag: string;
  currency: CurrencyCode;
  currencySymbol: string;
  page_status: string;
  visa_data_status: string;
  editorial_depth: string;
  last_verified: string;
  working_holiday: {
    eligible: boolean;
    age_range: string | null;
    max_stay: string | null;
    repeat_rule: string | null;
    official_fee_local: number | null;
    official_fee_currency: string | null;
    proof_of_funds_local: number | null;
    proof_of_funds_currency: string | null;
    note: string;
  };
  student_visa: {
    eligible: boolean;
    max_stay: string;
    work_cap_weekly_hours: number;
    note: string;
  };
  digital_nomad: {
    eligible: boolean;
    max_stay: string;
    min_annual_income_jpy: number;
    note: string;
  };
  recommended_first_step: string;
  street_note: string;
  field_sources: {
    working_holiday: FieldSource;
    student_visa: FieldSource;
    digital_nomad: FieldSource;
  };
}

export interface HousingTier {
  id: HousingTierId;
  label: string;
  monthly_jpy: number;
  move_in_fee_jpy: number;
  description: string;
}

export interface TokyoCostsData {
  fx_reference_meta: {
    as_of: string;
    base: string;
    source_note: string;
    rates_per_unit: Record<string, number>;
    symbols: Record<string, string>;
  };
  official_fees_default_jpy: Record<string, number | string>;
  pre_departure: {
    flight_jpy: { min: number; max: number; default: number; step: number };
    insurance_monthly_jpy: number;
    insurance_initial_months: number;
    sim_setup_jpy: number;
  };
  landing_cushion: {
    housing_tiers: HousingTier[];
    monthly_living_jpy: number;
    day1_starter_kit_jpy: number;
    cushion_months_options: number[];
    default_cushion_months: number;
  };
  student_work_28h: {
    hourly_wage_jpy: { min: number; max: number; default: number; step: number };
    legal_weekly_cap_hours: number;
    default_weekly_hours: number;
    weeks_per_month: number;
    vacation_weekly_cap_hours: number;
    legal_note: string;
  };
  proof_of_funds_reference: {
    student_min_jpy: number;
    student_max_jpy: number;
    digital_nomad_annual_income_jpy: number;
    note: string;
  };
}

export interface LandingBudgetInput {
  visaPath: VisaPath;
  includeFlight: boolean;
  flightJpy: number;
  housingTierId: HousingTierId;
  cushionMonths: number;
  includeStarterKit: boolean;
  currency: CurrencyCode;
}

export interface LandingBudgetResult {
  currency: CurrencyCode;
  fxAsOf: string;
  bucket1OfficialFeesJpy: number;
  bucket1OfficialFeesLocal: number;
  bucket2PreDepartureJpy: number;
  bucket2PreDepartureLocal: number;
  bucket3LandingCushionJpy: number;
  bucket3LandingCushionLocal: number;
  outOfPocketTotalJpy: number;
  outOfPocketTotalLocal: number;
  monthlyBurnJpy: number;
  monthlyBurnLocal: number;
  housingLabel: string;
  cushionMonths: number;
  budgetBand: 'under-500k' | '500k-800k' | '800k-1.2m' | 'over-1.2m';
  bucket4ProofOfFunds: {
    isExpense: false;
    label: string;
    minJpy: number | null;
    maxJpy: number | null;
    minLocal: number | null;
    maxLocal: number | null;
    note: string;
  };
}

export interface StudentWorkInput {
  weeklyHours: number;
  hourlyWageJpy: number;
  monthlyBurnJpy: number;
  currency: CurrencyCode;
}

export interface StudentWorkResult {
  currency: CurrencyCode;
  requestedHours: number;
  clampedHours: number;
  capWasApplied: boolean;
  legalWeeklyCap: number;
  hourlyWageJpy: number;
  monthlyGrossJpy: number;
  monthlyGrossLocal: number;
  coveragePercent: number;
  remainingMonthlyGapJpy: number;
  remainingMonthlyGapLocal: number;
}

export interface PassportEvaluation {
  slug: string;
  name: string;
  flag: string;
  currency: CurrencyCode;
  isOtherFallback: boolean;
  visaDataStatus: string;
  lastVerified: string;
  workingHoliday: {
    eligible: boolean | null;
    headline: string;
    detail: string;
    ageRange: string | null;
    maxStay: string | null;
    repeatRule: string | null;
    officialFeeDisplay: string;
    proofOfFundsDisplay: string;
    hasUnverifiedConsularFields: boolean;
  };
  studentVisa: {
    eligible: boolean;
    maxStay: string;
    workCapWeeklyHours: number;
  };
  digitalNomad: {
    eligible: boolean | null;
    maxStay: string;
    minAnnualIncomeJpy: number;
    note: string;
  };
  estimatedLandingJpy: number;
  estimatedLandingLocal: number;
  guideUrl: string;
  calculatorUrl: string;
}

export function convertFromJpy(
  jpy: number,
  currency: CurrencyCode,
  ratesPerUnit: Record<string, number>,
): number {
  const rate = ratesPerUnit[currency];
  if (typeof rate !== 'number' || !Number.isFinite(rate) || rate <= 0) {
    throw new Error(`Unsupported or invalid currency rate for "${currency}"`);
  }
  if (currency === 'JPY') {
    return Math.round(jpy);
  }
  return Math.round(jpy / rate);
}

export function formatCurrency(
  amount: number,
  currency: CurrencyCode,
  symbols: Record<string, string>,
): string {
  const symbol = symbols[currency] ?? `${currency} `;
  const formatted = new Intl.NumberFormat('en-US', {
    maximumFractionDigits: 0,
  }).format(Math.round(amount));
  return `${symbol}${formatted}`;
}

export function calculateLandingBudget(
  input: LandingBudgetInput,
  costsData: TokyoCostsData,
): LandingBudgetResult {
  const rates = costsData.fx_reference_meta.rates_per_unit;
  const rawFee = costsData.official_fees_default_jpy[input.visaPath];
  const bucket1OfficialFeesJpy = typeof rawFee === 'number' ? rawFee : 0;

  const flightBounds = costsData.pre_departure.flight_jpy;
  const clampedFlightJpy = Math.max(
    flightBounds.min,
    Math.min(flightBounds.max, Math.round(input.flightJpy)),
  );

  const insuranceTotalJpy =
    costsData.pre_departure.insurance_monthly_jpy *
    costsData.pre_departure.insurance_initial_months;

  const bucket2PreDepartureJpy =
    (input.includeFlight ? clampedFlightJpy : 0) +
    insuranceTotalJpy +
    costsData.pre_departure.sim_setup_jpy;

  const tier =
    costsData.landing_cushion.housing_tiers.find((t) => t.id === input.housingTierId) ??
    costsData.landing_cushion.housing_tiers[1];

  const months = Math.max(1, Math.min(3, Math.round(input.cushionMonths)));
  const monthlyBurnJpy = tier.monthly_jpy + costsData.landing_cushion.monthly_living_jpy;
  const starterKitJpy = input.includeStarterKit
    ? costsData.landing_cushion.day1_starter_kit_jpy
    : 0;

  const bucket3LandingCushionJpy =
    tier.move_in_fee_jpy + monthlyBurnJpy * months + starterKitJpy;

  // Strict 4-bucket invariant: out-of-pocket NEVER includes Bucket 4 liquidity.
  const outOfPocketTotalJpy =
    bucket1OfficialFeesJpy + bucket2PreDepartureJpy + bucket3LandingCushionJpy;

  let budgetBand: LandingBudgetResult['budgetBand'] = 'over-1.2m';
  if (outOfPocketTotalJpy < 500000) {
    budgetBand = 'under-500k';
  } else if (outOfPocketTotalJpy < 800000) {
    budgetBand = '500k-800k';
  } else if (outOfPocketTotalJpy < 1200000) {
    budgetBand = '800k-1.2m';
  }

  let proofMinJpy: number | null = null;
  let proofMaxJpy: number | null = null;
  let proofLabel = 'Embassy Liquidity Check (Not an Expense)';

  if (input.visaPath === 'student') {
    proofMinJpy = costsData.proof_of_funds_reference.student_min_jpy;
    proofMaxJpy = costsData.proof_of_funds_reference.student_max_jpy;
    proofLabel = 'Student Visa COE Bank Balance Reference (Liquidity — Not an Expense)';
  } else if (input.visaPath === 'digital-nomad') {
    proofMinJpy = costsData.proof_of_funds_reference.digital_nomad_annual_income_jpy;
    proofMaxJpy = null;
    proofLabel = 'Digital Nomad Minimum Annual Income Requirement (Not an Expense)';
  } else {
    proofMinJpy = Math.round(2500 * rates.AUD);
    proofMaxJpy = Math.round(3200 * rates.EUR);
    proofLabel = 'Working Holiday Embassy Bank Proof Reference (Liquidity — Not an Expense)';
  }

  return {
    currency: input.currency,
    fxAsOf: costsData.fx_reference_meta.as_of,
    bucket1OfficialFeesJpy,
    bucket1OfficialFeesLocal: convertFromJpy(bucket1OfficialFeesJpy, input.currency, rates),
    bucket2PreDepartureJpy,
    bucket2PreDepartureLocal: convertFromJpy(bucket2PreDepartureJpy, input.currency, rates),
    bucket3LandingCushionJpy,
    bucket3LandingCushionLocal: convertFromJpy(bucket3LandingCushionJpy, input.currency, rates),
    outOfPocketTotalJpy,
    outOfPocketTotalLocal: convertFromJpy(outOfPocketTotalJpy, input.currency, rates),
    monthlyBurnJpy,
    monthlyBurnLocal: convertFromJpy(monthlyBurnJpy, input.currency, rates),
    housingLabel: tier.label,
    cushionMonths: months,
    budgetBand,
    bucket4ProofOfFunds: {
      isExpense: false,
      label: proofLabel,
      minJpy: proofMinJpy,
      maxJpy: proofMaxJpy,
      minLocal: proofMinJpy !== null ? convertFromJpy(proofMinJpy, input.currency, rates) : null,
      maxLocal: proofMaxJpy !== null ? convertFromJpy(proofMaxJpy, input.currency, rates) : null,
      note: costsData.proof_of_funds_reference.note,
    },
  };
}

export function calculateStudentWork28h(
  input: StudentWorkInput,
  costsData: TokyoCostsData,
): StudentWorkResult {
  const rates = costsData.fx_reference_meta.rates_per_unit;
  const legalWeeklyCap = costsData.student_work_28h.legal_weekly_cap_hours;
  const wageBounds = costsData.student_work_28h.hourly_wage_jpy;

  const requestedHours = Math.max(0, input.weeklyHours);
  const clampedHours = Math.min(legalWeeklyCap, requestedHours);
  const capWasApplied = input.weeklyHours > legalWeeklyCap;

  const hourlyWageJpy = Math.max(
    wageBounds.min,
    Math.min(wageBounds.max, Math.round(input.hourlyWageJpy)),
  );

  const monthlyGrossJpy = Math.round(
    clampedHours * hourlyWageJpy * costsData.student_work_28h.weeks_per_month,
  );
  const coveragePercent =
    input.monthlyBurnJpy > 0
      ? Math.min(100, Math.round((monthlyGrossJpy / input.monthlyBurnJpy) * 100))
      : 0;
  const remainingMonthlyGapJpy = Math.max(0, input.monthlyBurnJpy - monthlyGrossJpy);

  return {
    currency: input.currency,
    requestedHours,
    clampedHours,
    capWasApplied,
    legalWeeklyCap,
    hourlyWageJpy,
    monthlyGrossJpy,
    monthlyGrossLocal: convertFromJpy(monthlyGrossJpy, input.currency, rates),
    coveragePercent,
    remainingMonthlyGapJpy,
    remainingMonthlyGapLocal: convertFromJpy(remainingMonthlyGapJpy, input.currency, rates),
  };
}

export function evaluatePassportPaths(
  passport: PassportRecord | null,
  costsData: TokyoCostsData,
): PassportEvaluation {
  const rates = costsData.fx_reference_meta.rates_per_unit;
  const symbols = costsData.fx_reference_meta.symbols;

  if (!passport) {
    const baseline = calculateLandingBudget(
      {
        visaPath: 'student',
        includeFlight: true,
        flightJpy: costsData.pre_departure.flight_jpy.default,
        housingTierId: 'standard-sharehouse',
        cushionMonths: costsData.landing_cushion.default_cushion_months,
        includeStarterKit: true,
        currency: 'USD',
      },
      costsData,
    );

    return {
      slug: 'other',
      name: 'Other Passport',
      flag: '🌍',
      currency: 'USD',
      isOtherFallback: true,
      visaDataStatus: 'pending_official',
      lastVerified: costsData.fx_reference_meta.as_of,
      workingHoliday: {
        eligible: null,
        headline: 'Check MOFA Bilateral List (34 Partners)',
        detail:
          'Japan maintains bilateral Working Holiday agreements with 34 countries and regions. Verify your specific citizenship directly on MOFA Japan or your local Embassy of Japan.',
        ageRange: null,
        maxStay: null,
        repeatRule: null,
        officialFeeDisplay: 'Confirm with Embassy',
        proofOfFundsDisplay: 'Confirm with Embassy',
        hasUnverifiedConsularFields: true,
      },
      studentVisa: {
        eligible: true,
        maxStay: 'Up to 2 years (language school)',
        workCapWeeklyHours: 28,
      },
      digitalNomad: {
        eligible: null,
        maxStay: '6 months',
        minAnnualIncomeJpy: costsData.proof_of_funds_reference.digital_nomad_annual_income_jpy,
        note: 'Requires nationality from one of the 51 countries/regions holding both a visa-exemption arrangement and a tax convention with Japan, plus ¥10M+ annual income.',
      },
      estimatedLandingJpy: baseline.outOfPocketTotalJpy,
      estimatedLandingLocal: baseline.outOfPocketTotalLocal,
      guideUrl: '/visa-checker',
      calculatorUrl: '/tokyo-budget-calculator?currency=USD',
    };
  }

  const wh = passport.working_holiday;
  const defaultVisaPath: VisaPath = wh.eligible ? 'working-holiday' : 'student';
  const baseline = calculateLandingBudget(
    {
      visaPath: defaultVisaPath,
      includeFlight: true,
      flightJpy: costsData.pre_departure.flight_jpy.default,
      housingTierId: 'standard-sharehouse',
      cushionMonths: costsData.landing_cushion.default_cushion_months,
      includeStarterKit: true,
      currency: passport.currency,
    },
    costsData,
  );

  const feeCurrency = (wh.official_fee_currency as CurrencyCode | null) ?? passport.currency;
  const fundsCurrency = (wh.proof_of_funds_currency as CurrencyCode | null) ?? passport.currency;

  const officialFeeDisplay = !wh.eligible
    ? 'N/A'
    : wh.official_fee_local === null
      ? 'Confirm with Embassy'
      : wh.official_fee_local === 0
        ? 'Free (0)'
        : formatCurrency(wh.official_fee_local, feeCurrency, symbols);

  const proofOfFundsDisplay = !wh.eligible
    ? 'N/A'
    : wh.proof_of_funds_local === null
      ? 'Confirm with Embassy'
      : formatCurrency(wh.proof_of_funds_local, fundsCurrency, symbols);

  const hasUnverifiedConsularFields =
    wh.eligible && (wh.official_fee_local === null || wh.proof_of_funds_local === null);

  return {
    slug: passport.slug,
    name: passport.name,
    flag: passport.flag,
    currency: passport.currency,
    isOtherFallback: false,
    visaDataStatus: passport.visa_data_status,
    lastVerified: passport.last_verified,
    workingHoliday: {
      eligible: wh.eligible,
      headline: wh.eligible
        ? `Eligible (${wh.age_range ?? '18–30'})`
        : 'Not Eligible (No Bilateral Treaty)',
      detail: wh.note,
      ageRange: wh.age_range,
      maxStay: wh.max_stay,
      repeatRule: wh.repeat_rule,
      officialFeeDisplay,
      proofOfFundsDisplay,
      hasUnverifiedConsularFields,
    },
    studentVisa: {
      eligible: passport.student_visa.eligible,
      maxStay: passport.student_visa.max_stay,
      workCapWeeklyHours: passport.student_visa.work_cap_weekly_hours,
    },
    digitalNomad: {
      eligible: passport.digital_nomad.eligible,
      maxStay: passport.digital_nomad.max_stay,
      minAnnualIncomeJpy: passport.digital_nomad.min_annual_income_jpy,
      note: passport.digital_nomad.note,
    },
    estimatedLandingJpy: baseline.outOfPocketTotalJpy,
    estimatedLandingLocal: convertFromJpy(
      baseline.outOfPocketTotalJpy,
      passport.currency,
      rates,
    ),
    guideUrl: `/move-from/${passport.slug}`,
    calculatorUrl: `/tokyo-budget-calculator?currency=${passport.currency}`,
  };
}
