export type CurrencyCode =
  | 'JPY'
  | 'USD'
  | 'GBP'
  | 'AUD'
  | 'CAD'
  | 'NZD'
  | 'EUR'
  | 'SGD'
  | 'HKD'
  | 'SEK'
  | 'NOK'
  | 'DKK'
  | 'ISK';
export type VisaPath = 'working-holiday' | 'student' | 'digital-nomad';
export type HousingTierId = 'budget-sharehouse' | 'standard-sharehouse' | 'furnished-apartment';
export type TuitionMode = 'none' | 'six-months' | 'one-year';

export interface FieldSource {
  url: string;
  secondary_url?: string;
  secondary_label?: string;
  authority: string;
  checked_at: string;
  direction: string;
}

export interface ApplicationChannel {
  summary: string;
  authority_name: string;
  locations: string[];
  submission_mode: string;
  processing_note: string;
}

export interface TimelineStep {
  phase: string;
  title: string;
  detail: string;
}

export interface CountryFaq {
  q: string;
  a: string;
}

export interface PassportRecord {
  slug: string;
  name: string;
  shortName: string;
  flag: string;
  region: 'Americas' | 'Oceania' | 'Europe' | 'Asia';
  currency: CurrencyCode;
  currencySymbol: string;
  tier_badge: string;
  card_hook: string;
  wh_highlights: {
    quota_display: string;
    stay_display: string;
    repeat_possible: boolean;
    no_annual_cap: boolean;
  };
  page_status: string;
  visa_data_status: string;
  editorial_depth: string;
  last_verified: string;
  working_holiday: {
    eligible: boolean;
    age_range: string | null;
    max_stay: string | null;
    repeat_rule: string | null;
    entry_validity: string | null;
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
  application_channel: ApplicationChannel;
  required_documents: string[];
  timeline_steps: TimelineStep[];
  country_street_traps: string[];
  country_faqs: CountryFaq[];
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
  tokyo_monthly_breakdown: {
    food_groceries_jpy: number;
    transit_jpy: number;
    phone_utilities_misc_jpy: number;
    nhi_insurance_first_year_jpy: number;
  };
  language_school_tuition: {
    six_months_jpy: number;
    one_year_jpy: number;
    upfront_typical_pct: number;
    note: string;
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
  visaPath?: VisaPath;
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

export interface MonthlyCashflowGapInput {
  weeklyHours: number;
  hourlyWageJpy: number;
  monthlyBurnJpy: number;
  currency: CurrencyCode;
  initialSavingsJpy?: number;
  visaPath?: VisaPath;
}

export interface MonthlyCashflowGapResult {
  currency: CurrencyCode;
  clampedHours: number;
  capWasApplied: boolean;
  hourlyWageJpy: number;
  monthlyBurnJpy: number;
  monthlyBurnLocal: number;
  monthlyIncomeJpy: number;
  monthlyIncomeLocal: number;
  netMonthlyBalanceJpy: number;
  netMonthlyBalanceLocal: number;
  coversBasics: boolean;
  coveragePercent: number;
  runwayMonths: number | null;
}

export interface YearOneProjectionInput extends LandingBudgetInput {
  tuitionMode: TuitionMode;
}

export interface YearOneProjectionResult extends LandingBudgetResult {
  tuitionMode: TuitionMode;
  tuitionJpy: number;
  tuitionLocal: number;
  totalLaunchOutOfPocketJpy: number;
  totalLaunchOutOfPocketLocal: number;
  categoricalBudgetBand: '<3k' | '3k-6k' | '6k+';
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

export const PENDING_EMBASSY_LABEL = 'Pending embassy confirmation';

export function parseFinite(value: unknown, fallback: number): number {
  if (value === null || value === undefined) return fallback;
  if (typeof value === 'string' && value.trim() === '') return fallback;
  const parsed = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

export function getPlanningCycle(asOf: string): {
  verifiedYear: number;
  planningYear: number;
  cycleLabel: string;
} {
  const match = /^(\d{4})/.exec(asOf);
  const verifiedYear = match ? Number(match[1]) : 2026;
  const planningYear = verifiedYear + 1;
  return {
    verifiedYear,
    planningYear,
    cycleLabel: `${verifiedYear}/${planningYear}`,
  };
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
  const sign = amount < 0 ? '-' : '';
  const absFormatted = new Intl.NumberFormat('en-US', {
    maximumFractionDigits: 0,
  }).format(Math.abs(Math.round(amount)));
  return `${sign}${symbol}${absFormatted}`;
}

export function formatOfficialAmount(
  amount: number | null | undefined,
  currency: CurrencyCode,
  symbols: Record<string, string>,
  options?: { zeroLabel?: string },
): string {
  if (amount === null || amount === undefined || !Number.isFinite(amount)) {
    return PENDING_EMBASSY_LABEL;
  }
  if (amount === 0 && options?.zeroLabel) {
    return options.zeroLabel;
  }
  return formatCurrency(amount, currency, symbols);
}

export function calculateLandingBudget(
  input: LandingBudgetInput,
  costsData: TokyoCostsData,
): LandingBudgetResult {
  const rates = costsData.fx_reference_meta.rates_per_unit;
  const rawFee = costsData.official_fees_default_jpy[input.visaPath];
  const bucket1OfficialFeesJpy = typeof rawFee === 'number' ? rawFee : 0;

  const flightBounds = costsData.pre_departure.flight_jpy;
  const rawFlightJpy = parseFinite(input.flightJpy, flightBounds.default);
  const clampedFlightJpy = input.includeFlight
    ? Math.max(0, Math.min(flightBounds.max, Math.round(rawFlightJpy)))
    : 0;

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

  const rawMonths = parseFinite(
    input.cushionMonths,
    costsData.landing_cushion.default_cushion_months,
  );
  const months = Math.max(1, Math.min(3, Math.round(rawMonths)));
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
  const visaPath: VisaPath = input.visaPath ?? 'student';

  const parsedHours = parseFinite(input.weeklyHours, 0);
  const requestedHours = Math.max(0, parsedHours);
  let clampedHours = Math.min(legalWeeklyCap, requestedHours);
  let capWasApplied = requestedHours > legalWeeklyCap;

  if (visaPath === 'working-holiday') {
    clampedHours = Math.min(60, requestedHours);
    capWasApplied = false;
  } else if (visaPath === 'digital-nomad') {
    clampedHours = 0;
    capWasApplied = requestedHours > 0;
  }

  const parsedWage = parseFinite(input.hourlyWageJpy, wageBounds.default);
  const hourlyWageJpy = Math.max(
    wageBounds.min,
    Math.min(wageBounds.max, Math.round(parsedWage)),
  );

  const parsedBurn = Math.max(0, Math.round(parseFinite(input.monthlyBurnJpy, 0)));

  const monthlyGrossJpy = Math.round(
    clampedHours * hourlyWageJpy * costsData.student_work_28h.weeks_per_month,
  );
  const coveragePercent =
    parsedBurn > 0
      ? Math.min(100, Math.round((monthlyGrossJpy / parsedBurn) * 100))
      : 0;
  const remainingMonthlyGapJpy = Math.max(0, parsedBurn - monthlyGrossJpy);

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

export function calculateMonthlyCashflowGap(
  input: MonthlyCashflowGapInput,
  costsData: TokyoCostsData,
): MonthlyCashflowGapResult {
  const rates = costsData.fx_reference_meta.rates_per_unit;
  const monthlyBurnJpy = Math.max(0, Math.round(parseFinite(input.monthlyBurnJpy, 0)));
  const work = calculateStudentWork28h(
    {
      weeklyHours: input.weeklyHours,
      hourlyWageJpy: input.hourlyWageJpy,
      monthlyBurnJpy,
      currency: input.currency,
      visaPath: input.visaPath,
    },
    costsData,
  );

  const monthlyIncomeJpy = work.monthlyGrossJpy;
  const netMonthlyBalanceJpy = monthlyIncomeJpy - monthlyBurnJpy;
  const coversBasics = netMonthlyBalanceJpy >= 0;
  const coveragePercent =
    monthlyBurnJpy > 0 ? Math.round((monthlyIncomeJpy / monthlyBurnJpy) * 100) : 0;

  let runwayMonths: number | null = null;
  if (!coversBasics && typeof input.initialSavingsJpy === 'number' && input.initialSavingsJpy >= 0) {
    const monthlyDeficit = Math.abs(netMonthlyBalanceJpy);
    runwayMonths = monthlyDeficit > 0 ? Math.floor(input.initialSavingsJpy / monthlyDeficit) : null;
  }

  return {
    currency: input.currency,
    clampedHours: work.clampedHours,
    capWasApplied: work.capWasApplied,
    hourlyWageJpy: work.hourlyWageJpy,
    monthlyBurnJpy,
    monthlyBurnLocal: convertFromJpy(monthlyBurnJpy, input.currency, rates),
    monthlyIncomeJpy,
    monthlyIncomeLocal: convertFromJpy(monthlyIncomeJpy, input.currency, rates),
    netMonthlyBalanceJpy,
    netMonthlyBalanceLocal: convertFromJpy(netMonthlyBalanceJpy, input.currency, rates),
    coversBasics,
    coveragePercent,
    runwayMonths,
  };
}

export function calculateYearOneProjection(
  input: YearOneProjectionInput,
  costsData: TokyoCostsData,
): YearOneProjectionResult {
  const rates = costsData.fx_reference_meta.rates_per_unit;
  const base = calculateLandingBudget(input, costsData);

  let tuitionJpy = 0;
  if (input.tuitionMode === 'six-months') {
    tuitionJpy = costsData.language_school_tuition.six_months_jpy;
  } else if (input.tuitionMode === 'one-year') {
    tuitionJpy = costsData.language_school_tuition.one_year_jpy;
  }

  // Strict 4-bucket invariant preserved: Bucket 4 Proof of Funds is never summed here.
  const totalLaunchOutOfPocketJpy = base.outOfPocketTotalJpy + tuitionJpy;
  const usdEquivalent = convertFromJpy(totalLaunchOutOfPocketJpy, 'USD', rates);

  let categoricalBudgetBand: YearOneProjectionResult['categoricalBudgetBand'] = '6k+';
  if (usdEquivalent < 3000) {
    categoricalBudgetBand = '<3k';
  } else if (usdEquivalent <= 6000) {
    categoricalBudgetBand = '3k-6k';
  }

  return {
    ...base,
    tuitionMode: input.tuitionMode,
    tuitionJpy,
    tuitionLocal: convertFromJpy(tuitionJpy, input.currency, rates),
    totalLaunchOutOfPocketJpy,
    totalLaunchOutOfPocketLocal: convertFromJpy(totalLaunchOutOfPocketJpy, input.currency, rates),
    categoricalBudgetBand,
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
      flag: '',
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
        officialFeeDisplay: PENDING_EMBASSY_LABEL,
        proofOfFundsDisplay: PENDING_EMBASSY_LABEL,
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
    : formatOfficialAmount(wh.official_fee_local, feeCurrency, symbols, {
        zeroLabel: 'Free (0)',
      });

  const proofOfFundsDisplay = !wh.eligible
    ? 'N/A'
    : formatOfficialAmount(wh.proof_of_funds_local, fundsCurrency, symbols);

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
    calculatorUrl: `/tokyo-budget-calculator?country=${passport.slug}&currency=${passport.currency}`,
  };
}

export type IncomeVisaProfile = 'working-holiday' | 'student';
export type IncomeWorkMode = 'baito' | 'uber-eats' | 'resort-baito';
export type TaxResidencyMode = 'non-resident' | 'resident';

export interface JapanIncomeTaxInput {
  visaProfile: IncomeVisaProfile;
  workMode: IncomeWorkMode;
  weeklyHours: number;
  hourlyRateJpy: number;
  monthsWorked: number;
  taxResidency: TaxResidencyMode;
  registeredOnJan1: boolean;
  currency: CurrencyCode;
}

export interface JapanIncomeTaxResult {
  visaProfile: IncomeVisaProfile;
  requestedWorkMode: IncomeWorkMode;
  effectiveWorkMode: IncomeWorkMode;
  uberBlockedForStudent: boolean;
  weeklyHours: number;
  overStudentCap: boolean;
  hourlyRateJpy: number;
  monthsWorked: number;
  monthlyHours: number;
  monthlyBaseJpy: number;
  questBonusRate: number;
  monthlyQuestBonusJpy: number;
  monthlyGrossJpy: number;
  monthlyGrossLocal: number;
  effectiveHourlyJpy: number;
  annualGrossJpy: number;
  annualGrossLocal: number;
  withheldAtSource: boolean;
  incomeTaxRateLabel: string;
  monthlyIncomeTaxJpy: number;
  annualIncomeTaxJpy: number;
  estimatedNetMonthlyJpy: number;
  estimatedNetMonthlyLocal: number;
  exceedsJuminzeiFloor: boolean;
  year2JuminzeiAnnualJpy: number;
  year2JuminzeiMonthlyJpy: number;
  year2JuminzeiQuarterlyJpy: number;
  currency: CurrencyCode;
  disclaimer: string;
}

export function getUberQuestBonusRate(weeklyHours: number): number {
  const h = Math.max(0, parseFinite(weeklyHours, 0));
  if (h < 35) return 0;
  if (h < 40) return 0.12 + (h - 35) * 0.01;
  if (h < 50) return 0.18 + (h - 40) * 0.01;
  return 0.28 + Math.min(h - 50, 15) * 0.005;
}

export function calculateJapanIncomeAndTax(
  input: JapanIncomeTaxInput,
  costsData: TokyoCostsData,
): JapanIncomeTaxResult {
  const rates = costsData.fx_reference_meta.rates_per_unit;
  const WEEKS_PER_MONTH = 4.33;
  const JUMINZEI_FLOOR_JPY = 1000000;

  const visaProfile: IncomeVisaProfile =
    input.visaProfile === 'student' ? 'student' : 'working-holiday';
  const requestedWorkMode: IncomeWorkMode = input.workMode;
  const uberBlockedForStudent =
    visaProfile === 'student' && requestedWorkMode === 'uber-eats';
  const effectiveWorkMode: IncomeWorkMode = uberBlockedForStudent
    ? 'baito'
    : requestedWorkMode;

  const rawHours = parseFinite(input.weeklyHours, 0);
  const weeklyHours = Math.max(0, Math.min(65, rawHours));
  const overStudentCap = visaProfile === 'student' && weeklyHours > 28;

  const rawRate = parseFinite(input.hourlyRateJpy, 0);
  const hourlyRateJpy = Math.max(0, Math.min(5000, Math.round(rawRate)));

  const rawMonths = parseFinite(input.monthsWorked, 12);
  const monthsWorked = Math.max(1, Math.min(24, Math.round(rawMonths)));

  const monthlyHours = Math.round(weeklyHours * WEEKS_PER_MONTH);
  const monthlyBaseJpy =
    weeklyHours === 0 || hourlyRateJpy === 0
      ? 0
      : Math.round((hourlyRateJpy * weeklyHours * WEEKS_PER_MONTH) / 1000) * 1000;

  const questBonusRate =
    visaProfile === 'working-holiday' &&
    effectiveWorkMode === 'uber-eats' &&
    weeklyHours > 0
      ? getUberQuestBonusRate(weeklyHours)
      : 0;
  const monthlyQuestBonusJpy =
    questBonusRate > 0 ? Math.round((monthlyBaseJpy * questBonusRate) / 1000) * 1000 : 0;

  const monthlyGrossJpy = monthlyBaseJpy + monthlyQuestBonusJpy;
  const annualGrossJpy = monthlyGrossJpy * monthsWorked;
  const effectiveHourlyJpy =
    weeklyHours > 0 && monthlyGrossJpy > 0
      ? Math.round(monthlyGrossJpy / (weeklyHours * WEEKS_PER_MONTH))
      : 0;

  let withheldAtSource = true;
  let incomeTaxRateLabel = '20.42% non-resident flat';
  let monthlyIncomeTaxJpy = 0;
  let annualIncomeTaxJpy = 0;

  if (effectiveWorkMode === 'uber-eats') {
    withheldAtSource = false;
    incomeTaxRateLabel = '0% withheld (file Kakutei Shinkoku)';
    monthlyIncomeTaxJpy = 0;
    annualIncomeTaxJpy = 0;
  } else if (input.taxResidency === 'non-resident') {
    withheldAtSource = true;
    incomeTaxRateLabel = '20.42% non-resident flat';
    monthlyIncomeTaxJpy = Math.round(monthlyGrossJpy * 0.2042);
    annualIncomeTaxJpy = monthlyIncomeTaxJpy * monthsWorked;
  } else {
    withheldAtSource = true;
    incomeTaxRateLabel =
      monthlyGrossJpy < 88000
        ? '¥0/mo (Column Kō under ¥88k)'
        : '5.105% progressive resident est.';
    if (monthlyGrossJpy < 88000) {
      monthlyIncomeTaxJpy = 0;
      annualIncomeTaxJpy = 0;
    } else {
      const taxableAnnual = Math.max(0, annualGrossJpy - 1030000);
      annualIncomeTaxJpy = Math.round(taxableAnnual * 0.05105);
      monthlyIncomeTaxJpy = Math.round(annualIncomeTaxJpy / monthsWorked);
    }
  }

  const estimatedNetMonthlyJpy = Math.max(0, monthlyGrossJpy - monthlyIncomeTaxJpy);

  const exceedsJuminzeiFloor = annualGrossJpy > JUMINZEI_FLOOR_JPY;
  const appliesJuminzei = input.registeredOnJan1 && exceedsJuminzeiFloor;
  const year2JuminzeiAnnualJpy = appliesJuminzei
    ? Math.round((annualGrossJpy - JUMINZEI_FLOOR_JPY) * 0.1) + 5000
    : 0;
  const year2JuminzeiMonthlyJpy = appliesJuminzei
    ? Math.round(year2JuminzeiAnnualJpy / 12)
    : 0;
  const year2JuminzeiQuarterlyJpy = appliesJuminzei
    ? Math.round(year2JuminzeiAnnualJpy / 4)
    : 0;

  return {
    visaProfile,
    requestedWorkMode,
    effectiveWorkMode,
    uberBlockedForStudent,
    weeklyHours,
    overStudentCap,
    hourlyRateJpy,
    monthsWorked,
    monthlyHours,
    monthlyBaseJpy,
    questBonusRate,
    monthlyQuestBonusJpy,
    monthlyGrossJpy,
    monthlyGrossLocal: convertFromJpy(monthlyGrossJpy, input.currency, rates),
    effectiveHourlyJpy,
    annualGrossJpy,
    annualGrossLocal: convertFromJpy(annualGrossJpy, input.currency, rates),
    withheldAtSource,
    incomeTaxRateLabel,
    monthlyIncomeTaxJpy,
    annualIncomeTaxJpy,
    estimatedNetMonthlyJpy,
    estimatedNetMonthlyLocal: convertFromJpy(estimatedNetMonthlyJpy, input.currency, rates),
    exceedsJuminzeiFloor,
    year2JuminzeiAnnualJpy,
    year2JuminzeiMonthlyJpy,
    year2JuminzeiQuarterlyJpy,
    currency: input.currency,
    disclaimer:
      'Informational estimate only — not licensed Japanese tax advice (税理士). Confirm your exact filing obligations with the NTA or your local tax office (Zeimusho).',
  };
}

export type WhAgeBand = 'under-18' | '18-30' | '31-plus';
export type WhPreviousCount = 0 | 1 | 2;
export type WhEligibilityVerdict = 'eligible' | 'conditional' | 'not-eligible';

export interface WorkingHolidayEligibilityInput {
  passport: PassportRecord | null;
  ageBand: WhAgeBand;
  residingInPassportCountry: boolean;
  previousWhCount: WhPreviousCount;
  hasDependants: boolean;
}

export interface WorkingHolidayEligibilityResult {
  verdict: WhEligibilityVerdict;
  verdictLabel: string;
  summary: string;
  blockers: string[];
  warnings: string[];
  positives: string[];
  repeatAllowed: boolean;
  proofOfFundsDisplay: string;
  proofOfFundsNote: string;
  officialFeeDisplay: string;
  quotaDisplay: string;
  stayDisplay: string;
  guideUrl: string;
  calculatorUrl: string;
  passportName: string;
  passportSlug: string;
}

export function evaluateWorkingHolidayEligibility(
  input: WorkingHolidayEligibilityInput,
  costsData: TokyoCostsData,
): WorkingHolidayEligibilityResult {
  const symbols = costsData.fx_reference_meta.symbols;
  const { passport, ageBand, residingInPassportCountry, previousWhCount, hasDependants } = input;

  const blockers: string[] = [];
  const warnings: string[] = [];
  const positives: string[] = [];

  if (!passport) {
    if (ageBand === 'under-18') {
      blockers.push('Applicants must be at least 18 years old on the date the Japanese embassy receives the application.');
    } else if (ageBand === '31-plus') {
      blockers.push('Japan Working Holiday visas require applying at age 18–30 (inclusive) on the date the embassy receives your application—not your flight date.');
    }
    if (previousWhCount >= 2) {
      blockers.push('No Japan Working Holiday agreement permits a 3rd participation.');
    }
    if (hasDependants) {
      blockers.push('Standard MOFA Working Holiday rules prohibit accompanying children or dependants under the same visa. Partners must qualify and apply separately.');
    }
    if (!residingInPassportCountry) {
      warnings.push('Most Japanese embassies require physical residence inside your passport country when submitting a Working Holiday application.');
    }
    warnings.push('Verify directly on MOFA Japan whether your nationality holds one of Japan’s 34 bilateral Working Holiday agreements.');

    const verdict: WhEligibilityVerdict = blockers.length > 0 ? 'not-eligible' : 'conditional';
    return {
      verdict,
      verdictLabel:
        verdict === 'not-eligible'
          ? 'Not Eligible for Working Holiday — See Student 28h / Work Routes'
          : 'Conditional — Check MOFA Bilateral Treaty & Residency',
      summary:
        verdict === 'not-eligible'
          ? 'One or more standard MOFA requirements block a Working Holiday application. Review the Student Visa (up to 2 years, 28h/week work cap) or employer-sponsored routes instead.'
          : 'Your age, history, and family status pass standard MOFA filters, but you must confirm that your passport has an active Working Holiday treaty with Japan and verify home-country residency rules.',
      blockers,
      warnings,
      positives,
      repeatAllowed: false,
      proofOfFundsDisplay: PENDING_EMBASSY_LABEL,
      proofOfFundsNote:
        'Individual applicant liquidity (NOT an expense). Couples or friends travelling together must apply separately with individual proof of funds.',
      officialFeeDisplay: PENDING_EMBASSY_LABEL,
      quotaDisplay: 'Check MOFA List',
      stayDisplay: 'Up to 1 year (varies by treaty)',
      guideUrl: '/countries',
      calculatorUrl: '/tokyo-budget-calculator?currency=USD',
      passportName: 'Other / Unlisted Passport',
      passportSlug: 'other',
    };
  }

  const wh = passport.working_holiday;
  const repeatAllowed = Boolean(passport.wh_highlights.repeat_possible);
  const feeCurrency = (wh.official_fee_currency as CurrencyCode | null) ?? passport.currency;
  const fundsCurrency = (wh.proof_of_funds_currency as CurrencyCode | null) ?? passport.currency;

  const officialFeeDisplay = !wh.eligible
    ? 'N/A (No WH Treaty)'
    : formatOfficialAmount(wh.official_fee_local, feeCurrency, symbols, {
        zeroLabel: 'Free (0)',
      });

  const proofOfFundsDisplay = !wh.eligible
    ? `${formatCurrency(costsData.proof_of_funds_reference.student_min_jpy, 'JPY', symbols)}–${formatCurrency(costsData.proof_of_funds_reference.student_max_jpy, 'JPY', symbols)}+ (Student COE)`
    : formatOfficialAmount(wh.proof_of_funds_local, fundsCurrency, symbols);

  if (!wh.eligible) {
    blockers.push(
      `${passport.name} does not have a bilateral Working Holiday agreement with Japan. Your primary legal long-stay paths are a Student Visa (up to 2 years, 28h/week payroll work cap) or the 6-month Digital Nomad Visa (¥10M+ annual income).`,
    );
  } else {
    positives.push(`${passport.name} holds an active Japan Working Holiday treaty (${passport.wh_highlights.stay_display}).`);
  }

  if (ageBand === 'under-18') {
    blockers.push('Minimum age is 18 on the date the Japanese Embassy or JVAC receives your application.');
  } else if (ageBand === '31-plus') {
    blockers.push(
      'Age cutoff is 30 (inclusive) on the date the embassy receives your application. Turning 31 after visa issuance is fine, but applying at 31+ is not eligible for Working Holiday—consider a Student Visa (18+, no upper age cap) or work sponsorship.',
    );
  } else if (wh.eligible) {
    positives.push('Age 18–30 meets the embassy receipt-date requirement.');
  }

  if (previousWhCount >= 2) {
    blockers.push('You have already used 2+ Japan Working Holiday visas. No bilateral treaty allows a 3rd Working Holiday stay.');
  } else if (previousWhCount === 1 && wh.eligible) {
    if (repeatAllowed) {
      positives.push(
        `Second Working Holiday allowed for ${passport.name}: ${wh.repeat_rule ?? 'Up to 2 lifetime participations permitted under current bilateral rules'}.`,
      );
    } else {
      blockers.push(
        `${passport.name} Working Holiday is strictly once-in-a-lifetime under current bilateral rules (${wh.repeat_rule ?? 'no second participation'}).`,
      );
    }
  }

  if (hasDependants) {
    blockers.push(
      'Japan Working Holiday visas do not allow accompanying children or dependants under the same visa. Unmarried/married partners without children must each qualify and apply individually with separate bank balances.',
    );
  }

  if (wh.eligible && !residingInPassportCountry) {
    warnings.push(
      `Residency risk: ${passport.application_channel.authority_name} generally requires you to be physically living in ${passport.name} at the time of application. Applying from a third country is typically refused unless a specific consular exception is confirmed in writing.`,
    );
  }

  if (wh.eligible && !passport.wh_highlights.no_annual_cap) {
    warnings.push(
      `Annual quota applies (${passport.wh_highlights.quota_display}): check current intake availability or ballot dates before booking non-refundable flights.`,
    );
  }

  if (wh.eligible && (wh.official_fee_local === null || wh.proof_of_funds_local === null)) {
    warnings.push(
      `Confirm latest consular fee / bank balance thresholds directly on ${passport.application_channel.authority_name} (${PENDING_EMBASSY_LABEL}).`,
    );
  }

  let verdict: WhEligibilityVerdict = 'eligible';
  let verdictLabel = `Eligible for ${passport.shortName} → Japan Working Holiday`;
  let summary = `All 5 embassy pre-screen filters pass for ${passport.name}. Prepare your Travel & Activity Plan (80/20 holiday-first), bank balance proof, and follow the 4-phase application sequence.`;

  if (blockers.length > 0) {
    verdict = 'not-eligible';
    verdictLabel = 'Not Eligible for Working Holiday — See Student 28h / Work Routes';
    summary = !wh.eligible
      ? `${passport.name} has no Working Holiday treaty with Japan, but you can still move legally via a Japanese Language School Student Visa (28h/week work cap) or the 6-month Digital Nomad Visa.`
      : `At least one mandatory MOFA/embassy requirement blocks a Working Holiday visa right now. Review the blockers below and check Student Visa (18+, no upper age limit) or employer-sponsored options.`;
  } else if (!residingInPassportCountry || !passport.wh_highlights.no_annual_cap) {
    verdict = 'conditional';
    verdictLabel = !residingInPassportCountry
      ? 'Conditional — Verify Home-Country Residency Rule First'
      : `Conditional — Eligible Subject to ${passport.wh_highlights.quota_display} Quota`;
    summary = !residingInPassportCountry
      ? `You meet the passport, age, history, and family filters, but living outside ${passport.name} triggers a strict consular residency rule. Confirm filing jurisdiction with the embassy before preparing documents.`
      : `You meet all personal requirements for ${passport.name}, subject to annual quota availability (${passport.wh_highlights.quota_display}). Prepare documents ahead of the intake window.`;
  }

  return {
    verdict,
    verdictLabel,
    summary,
    blockers,
    warnings,
    positives,
    repeatAllowed,
    proofOfFundsDisplay,
    proofOfFundsNote:
      passport.slug === 'canada'
        ? 'Single-applicant baseline (C$2,500 solo / C$3,500+ for married couples applying together per Embassy of Japan in Canada). Liquidity only — NOT an expense.'
        : 'Listed figure is for 1 solo applicant (required liquidity — NOT an expense). Couples or friends must each qualify and show individual (or higher embassy-specified) funds.',
    officialFeeDisplay,
    quotaDisplay: passport.wh_highlights.quota_display,
    stayDisplay: passport.wh_highlights.stay_display,
    guideUrl: `/move-from/${passport.slug}`,
    calculatorUrl: `/tokyo-budget-calculator?country=${passport.slug}&currency=${passport.currency}`,
    passportName: passport.name,
    passportSlug: passport.slug,
  };
}
