import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  calculateJapanIncomeAndTax,
  calculateLandingBudget,
  calculateMonthlyCashflowGap,
  calculateStudentWork28h,
  calculateYearOneProjection,
  convertFromJpy,
  evaluatePassportPaths,
  evaluateWorkingHolidayEligibility,
  formatOfficialAmount,
  getPlanningCycle,
  parseFinite,
  PENDING_EMBASSY_LABEL,
} from '../src/lib/calculators.ts';
import { AFFILIATE_REL, getAffiliateHref } from '../src/data/affiliates.ts';
import { GUIDES } from '../src/data/guides.ts';
import {
  JOURNEY_GUIDE_ORDER,
  JOURNEY_STAGES,
  STAGE_THEMES,
  getAdjacentJourneyGuides,
} from '../src/data/journey.ts';
import { inferPassportFromLanguage, inferPassportFromTimezone } from '../src/lib/timezone-passport.ts';
import { getFlagSvg, resolveFlagCode } from '../src/lib/flags.ts';
import {
  DEFAULT_COMPARE_SLUGS,
  formatComparatorFee,
  formatComparatorProofOfFunds,
  getQuotaTrafficLight,
  parseCompareSlugs,
} from '../src/lib/comparator.ts';
import {
  buildChronologicalSchedule,
  detectVagueItineraryText,
  formatItineraryPlainText,
  getDynamicStartMonths,
  getEmbassyItineraryProfile,
  getPresetById,
  ITINERARY_PRESETS,
  REGION_CATALOG,
} from '../src/lib/itinerary.ts';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const passports = JSON.parse(fs.readFileSync(path.join(rootDir, 'src/data/passports.json'), 'utf8'));
const costs = JSON.parse(fs.readFileSync(path.join(rootDir, 'src/data/tokyo-costs-2027.json'), 'utf8'));

test('20-market passport matrix enforces WH rules for USA, Singapore, and 18 WH partners', () => {
  assert.equal(passports.length, 20);

  for (const nonWhSlug of ['usa', 'singapore']) {
    const record = passports.find((p) => p.slug === nonWhSlug);
    assert.ok(record, `Missing ${nonWhSlug}`);
    const evaluated = evaluatePassportPaths(record, costs);
    assert.equal(evaluated.workingHoliday.eligible, false, `${nonWhSlug} must not be WH eligible`);
    assert.equal(evaluated.studentVisa.eligible, true);
    assert.equal(evaluated.digitalNomad.eligible, true);
  }

  const whSlugs = [
    'uk',
    'australia',
    'canada',
    'new-zealand',
    'ireland',
    'germany',
    'netherlands',
    'france',
    'hong-kong',
    'malta',
    'sweden',
    'norway',
    'denmark',
    'finland',
    'austria',
    'iceland',
    'italy',
    'portugal',
  ];

  for (const slug of whSlugs) {
    const record = passports.find((p) => p.slug === slug);
    assert.ok(record, `Missing ${slug}`);
    const evaluated = evaluatePassportPaths(record, costs);
    assert.equal(evaluated.workingHoliday.eligible, true, `${slug} should be WH eligible`);
    assert.ok(evaluated.calculatorUrl.includes(`country=${slug}`));
  }

  for (const partialSlug of ['uk', 'hong-kong', 'malta', 'norway', 'finland', 'austria', 'iceland']) {
    const record = passports.find((p) => p.slug === partialSlug);
    const evaluated = evaluatePassportPaths(record, costs);
    assert.equal(evaluated.workingHoliday.hasUnverifiedConsularFields, true, `${partialSlug} should flag unverified consular fields`);
  }

  const otherEval = evaluatePassportPaths(null, costs);
  assert.equal(otherEval.isOtherFallback, true);
  assert.equal(otherEval.workingHoliday.eligible, null);
});

test('4-bucket landing budget keeps Proof of Funds strictly excluded from out-of-pocket total', () => {
  const result = calculateLandingBudget(
    {
      visaPath: 'student',
      includeFlight: true,
      flightJpy: 180000,
      housingTierId: 'standard-sharehouse',
      cushionMonths: 2,
      includeStarterKit: true,
      currency: 'USD',
    },
    costs,
  );

  assert.equal(result.bucket1OfficialFeesJpy, 3000);
  assert.equal(result.bucket2PreDepartureJpy, 204500);
  assert.equal(result.bucket3LandingCushionJpy, 385000);
  assert.equal(result.outOfPocketTotalJpy, 592500);
  assert.equal(result.bucket4ProofOfFunds.isExpense, false);
  assert.equal(result.bucket4ProofOfFunds.minJpy, 1500000);
  assert.ok(result.outOfPocketTotalJpy < result.bucket4ProofOfFunds.minJpy);
});

test('Student 28h work calculator enforces hard 28h/week legal cap', () => {
  const overCap = calculateStudentWork28h(
    {
      weeklyHours: 40,
      hourlyWageJpy: 1300,
      monthlyBurnJpy: 156000,
      currency: 'USD',
    },
    costs,
  );

  assert.equal(overCap.requestedHours, 40);
  assert.equal(overCap.clampedHours, 28);
  assert.equal(overCap.capWasApplied, true);
  assert.equal(overCap.monthlyGrossJpy, Math.round(28 * 1300 * 4.33));
  assert.equal(overCap.coveragePercent, 100);
  assert.equal(overCap.remainingMonthlyGapJpy, 0);
});

test('Calculator v2 calculateMonthlyCashflowGap computes surplus, deficit, and runway', () => {
  const deficit = calculateMonthlyCashflowGap(
    {
      weeklyHours: 16,
      hourlyWageJpy: 1200,
      monthlyBurnJpy: 156000,
      currency: 'SGD',
      initialSavingsJpy: 500000,
    },
    costs,
  );
  assert.equal(deficit.coversBasics, false);
  assert.ok(deficit.netMonthlyBalanceJpy < 0);
  assert.equal(
    deficit.runwayMonths,
    Math.floor(500000 / Math.abs(deficit.netMonthlyBalanceJpy)),
  );

  const surplus = calculateMonthlyCashflowGap(
    {
      weeklyHours: 35,
      hourlyWageJpy: 1400,
      monthlyBurnJpy: 156000,
      currency: 'HKD',
      initialSavingsJpy: 500000,
    },
    costs,
  );
  assert.equal(surplus.capWasApplied, true);
  assert.equal(surplus.clampedHours, 28);
  assert.equal(surplus.coversBasics, true);
  assert.ok(surplus.netMonthlyBalanceJpy > 0);
  assert.equal(surplus.runwayMonths, null);
});

test('Calculator v2 calculateYearOneProjection adds tuition modes without mixing Bucket 4', () => {
  const baseInput = {
    visaPath: 'student',
    includeFlight: true,
    flightJpy: 180000,
    housingTierId: 'standard-sharehouse',
    cushionMonths: 2,
    includeStarterKit: true,
    currency: 'USD',
  };

  const noTuition = calculateYearOneProjection({ ...baseInput, tuitionMode: 'none' }, costs);
  assert.equal(noTuition.tuitionJpy, 0);
  assert.equal(noTuition.totalLaunchOutOfPocketJpy, 592500);
  assert.equal(noTuition.categoricalBudgetBand, '3k-6k');

  const sixMo = calculateYearOneProjection({ ...baseInput, tuitionMode: 'six-months' }, costs);
  assert.equal(sixMo.tuitionJpy, 460000);
  assert.equal(sixMo.totalLaunchOutOfPocketJpy, 592500 + 460000);
  assert.equal(sixMo.bucket4ProofOfFunds.isExpense, false);
  assert.equal(sixMo.categoricalBudgetBand, '6k+');

  const oneYr = calculateYearOneProjection({ ...baseInput, tuitionMode: 'one-year' }, costs);
  assert.equal(oneYr.tuitionJpy, 850000);
  assert.equal(oneYr.totalLaunchOutOfPocketJpy, 592500 + 850000);
});

test('FX conversion accurately converts across all 13 supported currencies including Nordic FX', () => {
  const rates = costs.fx_reference_meta.rates_per_unit;
  assert.equal(Object.keys(rates).length, 13);
  assert.equal(convertFromJpy(161800, 'USD', rates), 1000);
  assert.equal(convertFromJpy(207800, 'GBP', rates), 1000);
  assert.equal(convertFromJpy(104500, 'AUD', rates), 1000);
  assert.equal(convertFromJpy(112100, 'CAD', rates), 1000);
  assert.equal(convertFromJpy(86600, 'NZD', rates), 1000);
  assert.equal(convertFromJpy(174000, 'EUR', rates), 1000);
  assert.equal(convertFromJpy(121600, 'SGD', rates), 1000);
  assert.equal(convertFromJpy(20800, 'HKD', rates), 1000);
  assert.equal(convertFromJpy(15350, 'SEK', rates), 1000);
  assert.equal(convertFromJpy(16080, 'NOK', rates), 1000);
  assert.equal(convertFromJpy(23120, 'DKK', rates), 1000);
  assert.equal(convertFromJpy(1260, 'ISK', rates), 1000);
  assert.equal(convertFromJpy(123456, 'JPY', rates), 123456);

  assert.throws(() => convertFromJpy(100000, 'ZZZ', rates), /Unsupported or invalid currency/);
});

test('parseFinite preserves 0 and "0" while falling back on invalid or empty values', () => {
  assert.equal(parseFinite(0, 20), 0);
  assert.equal(parseFinite('0', 20), 0);
  assert.equal(parseFinite(' 0 ', 20), 0);
  assert.equal(parseFinite('', 20), 20);
  assert.equal(parseFinite('   ', 20), 20);
  assert.equal(parseFinite(null, 20), 20);
  assert.equal(parseFinite(undefined, 20), 20);
  assert.equal(parseFinite('abc', 20), 20);
  assert.equal(parseFinite(Number.NaN, 20), 20);
  assert.equal(parseFinite(Number.POSITIVE_INFINITY, 20), 20);
  assert.equal(parseFinite(12, 20), 12);

  const cycle = getPlanningCycle(costs.fx_reference_meta.as_of);
  assert.equal(cycle.verifiedYear, 2026);
  assert.equal(cycle.planningYear, 2027);
  assert.equal(cycle.cycleLabel, '2026/2027');
});

test('0 h simulation returns zero income without coercing to defaults', () => {
  const work = calculateStudentWork28h(
    {
      weeklyHours: 0,
      hourlyWageJpy: 1300,
      monthlyBurnJpy: 156000,
      currency: 'USD',
      visaPath: 'student',
    },
    costs,
  );
  assert.equal(work.clampedHours, 0);
  assert.equal(work.monthlyGrossJpy, 0);
  assert.equal(work.coveragePercent, 0);
  assert.equal(work.capWasApplied, false);

  const cashflow = calculateMonthlyCashflowGap(
    {
      weeklyHours: 0,
      hourlyWageJpy: 1300,
      monthlyBurnJpy: 156000,
      currency: 'USD',
      visaPath: 'working-holiday',
    },
    costs,
  );
  assert.equal(cashflow.clampedHours, 0);
  assert.equal(cashflow.monthlyIncomeJpy, 0);
  assert.equal(cashflow.coveragePercent, 0);
});

test('WH vs. Student Visa work cap separation allows 38h on WH and caps Student at 28h', () => {
  const wh = calculateStudentWork28h(
    {
      weeklyHours: 38,
      hourlyWageJpy: 1300,
      monthlyBurnJpy: 156000,
      currency: 'AUD',
      visaPath: 'working-holiday',
    },
    costs,
  );
  assert.equal(wh.clampedHours, 38);
  assert.equal(wh.capWasApplied, false);

  const student = calculateStudentWork28h(
    {
      weeklyHours: 38,
      hourlyWageJpy: 1300,
      monthlyBurnJpy: 156000,
      currency: 'USD',
      visaPath: 'student',
    },
    costs,
  );
  assert.equal(student.clampedHours, 28);
  assert.equal(student.capWasApplied, true);

  const nomad = calculateStudentWork28h(
    {
      weeklyHours: 20,
      hourlyWageJpy: 1300,
      monthlyBurnJpy: 156000,
      currency: 'USD',
      visaPath: 'digital-nomad',
    },
    costs,
  );
  assert.equal(nomad.clampedHours, 0);
  assert.equal(nomad.monthlyGrossJpy, 0);
  assert.equal(nomad.capWasApplied, true);
});

test('null official amounts never render as 0 and display Pending embassy confirmation', () => {
  const symbols = costs.fx_reference_meta.symbols;
  assert.equal(formatOfficialAmount(null, 'GBP', symbols), PENDING_EMBASSY_LABEL);
  assert.equal(formatOfficialAmount(undefined, 'EUR', symbols), PENDING_EMBASSY_LABEL);
  assert.equal(
    formatOfficialAmount(0, 'JPY', symbols, { zeroLabel: 'Free (0)' }),
    'Free (0)',
  );

  for (const partialSlug of ['uk', 'hong-kong', 'malta']) {
    const record = passports.find((p) => p.slug === partialSlug);
    const evaluated = evaluatePassportPaths(record, costs);
    if (record.working_holiday.proof_of_funds_local === null) {
      assert.equal(evaluated.workingHoliday.proofOfFundsDisplay, PENDING_EMBASSY_LABEL);
    }
    if (record.working_holiday.official_fee_local === null) {
      assert.equal(evaluated.workingHoliday.officialFeeDisplay, PENDING_EMBASSY_LABEL);
    }
  }
});

test('affiliates.ts returns null for unknown IDs and valid HTTPS URLs for active partners', () => {
  assert.equal(AFFILIATE_REL, 'sponsored noopener noreferrer');
  assert.equal(getAffiliateHref('does-not-exist'), null);
  assert.ok(getAffiliateHref('wise')?.startsWith('https://'));
});

test('Turn 4 consular closure locks UK, Hong Kong, and Malta primary sources and fees', () => {
  const uk = passports.find((p) => p.slug === 'uk');
  assert.ok(uk);
  assert.equal(uk.last_verified, '2026-12-19');
  assert.equal(uk.field_sources.working_holiday.url, 'https://www.uk.emb-japan.go.jp/itpr_en/index_000072.html');
  assert.equal(uk.working_holiday.proof_of_funds_local, null);

  const hk = passports.find((p) => p.slug === 'hong-kong');
  assert.ok(hk);
  assert.equal(hk.last_verified, '2026-12-19');
  assert.equal(hk.field_sources.working_holiday.url, 'https://www.hk.emb-japan.go.jp/itpr_en/working_holiday.html');
  assert.equal(hk.field_sources.working_holiday.secondary_url, 'https://www.hk.emb-japan.go.jp/files/100442135.pdf');

  const malta = passports.find((p) => p.slug === 'malta');
  assert.ok(malta);
  assert.equal(malta.last_verified, '2026-12-19');
  assert.equal(malta.working_holiday.official_fee_local, 0);
  assert.equal(evaluatePassportPaths(malta, costs).workingHoliday.officialFeeDisplay, 'Free (0)');
  assert.equal(malta.working_holiday.proof_of_funds_local, null);
  assert.equal(malta.field_sources.working_holiday.url, 'https://www.mt.emb-japan.go.jp/itpr_en/WorkingHolidayVisa.html');
  assert.equal(malta.field_sources.working_holiday.secondary_url, 'https://www.mt.emb-japan.go.jp/itpr_en/consular_service.html');
  assert.doesNotMatch(JSON.stringify(malta), /it\.emb-japan\.go\.jp|20260401/i);
});

test('Turn 6 Bible Edition enforces 20-country embassy playbooks and strict null vs 0', () => {
  const uk = passports.find((p) => p.slug === 'uk');
  assert.equal(uk.working_holiday.official_fee_local, null);
  assert.equal(uk.working_holiday.proof_of_funds_local, null);

  const hk = passports.find((p) => p.slug === 'hong-kong');
  assert.equal(hk.working_holiday.official_fee_local, 0);
  assert.equal(hk.working_holiday.proof_of_funds_local, null);
  assert.equal(evaluatePassportPaths(hk, costs).workingHoliday.officialFeeDisplay, 'Free (0)');
  assert.equal(evaluatePassportPaths(hk, costs).workingHoliday.proofOfFundsDisplay, PENDING_EMBASSY_LABEL);

  const malta = passports.find((p) => p.slug === 'malta');
  assert.equal(malta.working_holiday.official_fee_local, 0);
  assert.equal(malta.working_holiday.proof_of_funds_local, null);

  for (const country of passports) {
    assert.equal(country.editorial_depth, 'flagship_guide', `${country.slug} must be flagship_guide`);
    assert.equal(country.last_verified, '2026-12-19', `${country.slug} must be verified 2026-12-19`);
    assert.ok(country.application_channel?.locations?.length >= 1, `${country.slug} missing application_channel.locations`);
    assert.ok(country.required_documents?.length >= 5, `${country.slug} missing required_documents`);
    assert.equal(country.timeline_steps?.length, 6, `${country.slug} must have 6 timeline_steps`);
    assert.ok(country.country_street_traps?.length >= 3, `${country.slug} missing country_street_traps`);
    assert.ok(country.country_faqs?.length >= 5, `${country.slug} must have >= 5 country_faqs`);
  }
});

test('journey.ts connects all 5 stages and 14 guides sequentially with zero orphans', () => {
  assert.equal(JOURNEY_STAGES.length, 5);
  assert.equal(GUIDES.length, 14);
  assert.equal(JOURNEY_GUIDE_ORDER.length, 14);
  assert.equal(new Set(JOURNEY_GUIDE_ORDER).size, 14);

  const first = getAdjacentJourneyGuides(JOURNEY_GUIDE_ORDER[0]);
  assert.equal(first.prevGuide, null);
  assert.equal(first.nextGuide?.slug, JOURNEY_GUIDE_ORDER[1]);

  const last = getAdjacentJourneyGuides(JOURNEY_GUIDE_ORDER[13]);
  assert.equal(last.nextGuide, null);
  assert.equal(last.prevGuide?.slug, JOURNEY_GUIDE_ORDER[12]);

  for (let i = 0; i < JOURNEY_GUIDE_ORDER.length; i += 1) {
    const slug = JOURNEY_GUIDE_ORDER[i];
    assert.ok(GUIDES.some((g) => g.slug === slug), `Missing guide meta for ${slug}`);
    const adj = getAdjacentJourneyGuides(slug);
    assert.ok(adj.currentStage && adj.currentStage.stage >= 1 && adj.currentStage.stage <= 5);
  }

  assert.ok(JOURNEY_STAGES[3].guideSlugs.includes('best-cities-japan-working-holiday-2027'));
});

test('calculateJapanIncomeAndTax handles 0h/¥0, WH Uber Quests, Student blocking, and Juminzei rules', () => {
  const zeroRun = calculateJapanIncomeAndTax(
    {
      visaProfile: 'working-holiday',
      workMode: 'uber-eats',
      weeklyHours: 0,
      hourlyRateJpy: 0,
      monthsWorked: 12,
      taxResidency: 'non-resident',
      registeredOnJan1: true,
      currency: 'USD',
    },
    costs,
  );
  assert.equal(zeroRun.monthlyGrossJpy, 0);
  assert.equal(zeroRun.estimatedNetMonthlyJpy, 0);
  assert.equal(zeroRun.year2JuminzeiAnnualJpy, 0);
  assert.equal(zeroRun.withheldAtSource, false);

  const whUber38 = calculateJapanIncomeAndTax(
    {
      visaProfile: 'working-holiday',
      workMode: 'uber-eats',
      weeklyHours: 38,
      hourlyRateJpy: 1500,
      monthsWorked: 12,
      taxResidency: 'non-resident',
      registeredOnJan1: true,
      currency: 'AUD',
    },
    costs,
  );
  assert.equal(whUber38.uberBlockedForStudent, false);
  assert.equal(whUber38.effectiveWorkMode, 'uber-eats');
  assert.ok(whUber38.questBonusRate >= 0.14);
  assert.ok(whUber38.monthlyQuestBonusJpy > 0);
  assert.equal(whUber38.monthlyIncomeTaxJpy, 0);
  assert.ok(whUber38.year2JuminzeiAnnualJpy > 0);

  const whUber52 = calculateJapanIncomeAndTax(
    {
      visaProfile: 'working-holiday',
      workMode: 'uber-eats',
      weeklyHours: 52,
      hourlyRateJpy: 1500,
      monthsWorked: 6,
      taxResidency: 'non-resident',
      registeredOnJan1: false,
      currency: 'JPY',
    },
    costs,
  );
  assert.ok(whUber52.questBonusRate > whUber38.questBonusRate);
  assert.equal(whUber52.year2JuminzeiAnnualJpy, 0);

  const studentUberBlocked = calculateJapanIncomeAndTax(
    {
      visaProfile: 'student',
      workMode: 'uber-eats',
      weeklyHours: 35,
      hourlyRateJpy: 1400,
      monthsWorked: 12,
      taxResidency: 'resident',
      registeredOnJan1: true,
      currency: 'USD',
    },
    costs,
  );
  assert.equal(studentUberBlocked.uberBlockedForStudent, true);
  assert.equal(studentUberBlocked.effectiveWorkMode, 'baito');
  assert.equal(studentUberBlocked.questBonusRate, 0);
  assert.equal(studentUberBlocked.overStudentCap, true);

  const nonResidentBaito = calculateJapanIncomeAndTax(
    {
      visaProfile: 'working-holiday',
      workMode: 'baito',
      weeklyHours: 30,
      hourlyRateJpy: 1350,
      monthsWorked: 12,
      taxResidency: 'non-resident',
      registeredOnJan1: true,
      currency: 'USD',
    },
    costs,
  );
  assert.equal(
    nonResidentBaito.monthlyIncomeTaxJpy,
    Math.round(nonResidentBaito.monthlyGrossJpy * 0.2042),
  );
  assert.equal(nonResidentBaito.withheldAtSource, true);

  const underFloor = calculateJapanIncomeAndTax(
    {
      visaProfile: 'student',
      workMode: 'baito',
      weeklyHours: 12,
      hourlyRateJpy: 1280,
      monthsWorked: 12,
      taxResidency: 'resident',
      registeredOnJan1: true,
      currency: 'USD',
    },
    costs,
  );
  assert.equal(underFloor.exceedsJuminzeiFloor, false);
  assert.equal(underFloor.year2JuminzeiAnnualJpy, 0);
  assert.equal(underFloor.monthlyIncomeTaxJpy, 0);
});

test('uber-eats-jp affiliate stays inactive until referral URL approved; HK keeps 22,000 HKD note', () => {
  assert.equal(getAffiliateHref('uber-eats-jp'), null);
  const hk = passports.find((p) => p.slug === 'hong-kong');
  assert.ok(hk);
  assert.equal(hk.working_holiday.official_fee_local, 0);
  assert.ok(hk.working_holiday.note.includes('22,000'));
});

test('inferPassportFromTimezone maps all 20 markets cleanly and returns null for unknown', () => {
  assert.equal(inferPassportFromTimezone('America/New_York'), 'usa');
  assert.equal(inferPassportFromTimezone('America/Toronto'), 'canada');
  assert.equal(inferPassportFromTimezone('Australia/Sydney'), 'australia');
  assert.equal(inferPassportFromTimezone('Europe/London'), 'uk');
  assert.equal(inferPassportFromTimezone('Pacific/Auckland'), 'new-zealand');
  assert.equal(inferPassportFromTimezone('Europe/Dublin'), 'ireland');
  assert.equal(inferPassportFromTimezone('Asia/Singapore'), 'singapore');
  assert.equal(inferPassportFromTimezone('Europe/Berlin'), 'germany');
  assert.equal(inferPassportFromTimezone('Europe/Amsterdam'), 'netherlands');
  assert.equal(inferPassportFromTimezone('Europe/Paris'), 'france');
  assert.equal(inferPassportFromTimezone('Asia/Hong_Kong'), 'hong-kong');
  assert.equal(inferPassportFromTimezone('Europe/Malta'), 'malta');
  assert.equal(inferPassportFromTimezone('Europe/Stockholm'), 'sweden');
  assert.equal(inferPassportFromTimezone('Europe/Oslo'), 'norway');
  assert.equal(inferPassportFromTimezone('Europe/Copenhagen'), 'denmark');
  assert.equal(inferPassportFromTimezone('Europe/Helsinki'), 'finland');
  assert.equal(inferPassportFromTimezone('Europe/Vienna'), 'austria');
  assert.equal(inferPassportFromTimezone('Atlantic/Reykjavik'), 'iceland');
  assert.equal(inferPassportFromTimezone('Europe/Rome'), 'italy');
  assert.equal(inferPassportFromTimezone('Europe/Lisbon'), 'portugal');
  assert.equal(inferPassportFromTimezone('Asia/Tokyo'), null);
});

test('inferPassportFromLanguage maps EU/Nordic BCP-47 tags without mis-routing bare en/pt', () => {
  assert.equal(inferPassportFromLanguage('sv-SE'), 'sweden');
  assert.equal(inferPassportFromLanguage('nb-NO'), 'norway');
  assert.equal(inferPassportFromLanguage('da-DK'), 'denmark');
  assert.equal(inferPassportFromLanguage('fi-FI'), 'finland');
  assert.equal(inferPassportFromLanguage('de-AT'), 'austria');
  assert.equal(inferPassportFromLanguage('is-IS'), 'iceland');
  assert.equal(inferPassportFromLanguage('it-IT'), 'italy');
  assert.equal(inferPassportFromLanguage('pt-PT'), 'portugal');
  assert.equal(inferPassportFromLanguage('pt-BR'), null);
  assert.equal(inferPassportFromLanguage('en'), null);
  assert.equal(inferPassportFromTimezone('Asia/Tokyo', ['sv-SE']), 'sweden');
});

test('Sprint V4.2 adds 8 EU/Nordic WH markets with verified rules and null != 0', () => {
  const sweden = passports.find((p) => p.slug === 'sweden');
  assert.equal(sweden.currency, 'SEK');
  assert.equal(sweden.working_holiday.official_fee_local, 0);
  assert.equal(sweden.working_holiday.proof_of_funds_local, 41000);
  assert.equal(sweden.wh_highlights.no_annual_cap, true);

  const norway = passports.find((p) => p.slug === 'norway');
  assert.equal(norway.currency, 'NOK');
  assert.equal(norway.working_holiday.official_fee_local, null);
  assert.equal(norway.working_holiday.proof_of_funds_local, null);
  assert.equal(evaluatePassportPaths(norway, costs).workingHoliday.officialFeeDisplay, PENDING_EMBASSY_LABEL);

  const denmark = passports.find((p) => p.slug === 'denmark');
  assert.equal(denmark.currency, 'DKK');
  assert.equal(denmark.wh_highlights.repeat_possible, true);
  assert.equal(denmark.working_holiday.proof_of_funds_local, 14000);

  const finland = passports.find((p) => p.slug === 'finland');
  assert.equal(finland.wh_highlights.quota_display, '200/yr');
  assert.equal(finland.working_holiday.official_fee_local, null);
  assert.equal(finland.working_holiday.proof_of_funds_local, 4200);

  const austria = passports.find((p) => p.slug === 'austria');
  assert.equal(austria.wh_highlights.repeat_possible, true);
  assert.equal(austria.working_holiday.official_fee_local, 0);
  assert.equal(austria.working_holiday.proof_of_funds_local, null);

  const iceland = passports.find((p) => p.slug === 'iceland');
  assert.equal(iceland.currency, 'ISK');
  assert.equal(iceland.wh_highlights.quota_display, '30/yr');
  assert.equal(iceland.working_holiday.official_fee_local, 0);
  assert.equal(iceland.working_holiday.proof_of_funds_local, null);

  const italy = passports.find((p) => p.slug === 'italy');
  assert.equal(italy.wh_highlights.quota_display, '500/yr');
  assert.equal(italy.working_holiday.official_fee_local, 0);
  assert.equal(italy.working_holiday.proof_of_funds_local, 1800);
  assert.match(italy.working_holiday.note, /1 April 2026/);

  const portugal = passports.find((p) => p.slug === 'portugal');
  assert.equal(portugal.wh_highlights.no_annual_cap, true);
  assert.equal(portugal.working_holiday.official_fee_local, 0);
  assert.equal(portugal.working_holiday.proof_of_funds_local, 8000);
});

test('all 20 passport slugs resolve to unique 4:3 inline SVG flags (never fallback other)', () => {
  const seenCodes = new Set();
  for (const p of passports) {
    const code = resolveFlagCode(p.slug);
    assert.notEqual(code, 'other', `${p.slug} must not fall back to generic flag`);
    assert.ok(!seenCodes.has(code), `duplicate flag code "${code}" for ${p.slug}`);
    seenCodes.add(code);
    const svg = getFlagSvg(p.slug);
    assert.match(svg, /viewBox="0 0 64 48"/, `${p.slug} flag must use 4:3 viewBox="0 0 64 48"`);
  }
  assert.equal(seenCodes.size, 20);
});

test('PassportComparator helpers parse URL slugs, classify quota traffic light, and keep 0 != null', () => {
  const validSlugs = passports.map((p) => p.slug);
  const symbols = costs.fx_reference_meta.symbols;

  // URL parsing
  assert.deepEqual(parseCompareSlugs(null, validSlugs), [...DEFAULT_COMPARE_SLUGS]);
  assert.deepEqual(parseCompareSlugs('uk,ireland,australia', validSlugs), ['uk', 'ireland', 'australia']);
  assert.deepEqual(parseCompareSlugs(' USA , ITALY ', validSlugs), ['usa', 'italy']);
  assert.deepEqual(parseCompareSlugs('uk,uk,australia,canada,france', validSlugs), ['uk', 'australia', 'canada']);
  assert.deepEqual(parseCompareSlugs('ireland', validSlugs), ['ireland', 'australia']);
  assert.deepEqual(parseCompareSlugs('australia', validSlugs), ['australia', 'uk']);
  assert.deepEqual(parseCompareSlugs('invalid-slug', validSlugs), [...DEFAULT_COMPARE_SLUGS]);

  // Quota traffic light
  const au = passports.find((p) => p.slug === 'australia');
  const se = passports.find((p) => p.slug === 'sweden');
  const uk = passports.find((p) => p.slug === 'uk');
  const is = passports.find((p) => p.slug === 'iceland');
  const it = passports.find((p) => p.slug === 'italy');
  const us = passports.find((p) => p.slug === 'usa');
  const sg = passports.find((p) => p.slug === 'singapore');

  assert.equal(getQuotaTrafficLight(au).tone, 'emerald');
  assert.equal(getQuotaTrafficLight(se).tone, 'emerald');
  assert.equal(getQuotaTrafficLight(uk).tone, 'amber');
  assert.equal(getQuotaTrafficLight(is).tone, 'amber');
  assert.match(getQuotaTrafficLight(is).detail, /Tight annual cap/);
  assert.equal(getQuotaTrafficLight(it).tone, 'amber');
  assert.equal(getQuotaTrafficLight(us).tone, 'rose');
  assert.equal(getQuotaTrafficLight(sg).tone, 'rose');

  // Strict 0 vs null vs non-WH fee & proof formatting
  assert.equal(formatComparatorFee(au, symbols).label, 'Free (0)');
  assert.equal(formatComparatorFee(au, symbols).status, 'free');
  assert.equal(formatComparatorFee(uk, symbols).label, 'Confirm w/ Embassy');
  assert.equal(formatComparatorFee(uk, symbols).status, 'confirm');
  assert.equal(formatComparatorFee(us, symbols).label, 'N/A (No WH)');
  assert.equal(formatComparatorFee(us, symbols).status, 'na');

  assert.equal(formatComparatorProofOfFunds(au, symbols).status, 'verified');
  assert.equal(formatComparatorProofOfFunds(au, symbols).label, 'A$2,500');
  assert.equal(formatComparatorProofOfFunds(uk, symbols).status, 'confirm');
  assert.equal(formatComparatorProofOfFunds(uk, symbols).label, 'Confirm w/ Embassy');
  assert.equal(formatComparatorProofOfFunds(us, symbols).status, 'student_ref');
  assert.equal(formatComparatorProofOfFunds(us, symbols).label, '¥1.5M–¥2.0M (Student COE)');
});

test('STAGE_THEMES enforces WCAG AA hexes and all 14 guides have icon + concise cardSummary', () => {
  assert.equal(STAGE_THEMES[1].solidHex, '#B52B1E');
  assert.equal(STAGE_THEMES[2].solidHex, '#065F46');
  assert.equal(STAGE_THEMES[3].solidHex, '#0369A1');
  assert.equal(STAGE_THEMES[4].solidHex, '#0F766E');
  assert.equal(STAGE_THEMES[5].solidHex, '#C2410C');
  assert.equal(STAGE_THEMES[4].isCoreStage, true);
  assert.equal(STAGE_THEMES[5].isCoreStage, true);

  for (const g of GUIDES) {
    assert.ok(typeof g.icon === 'string' && g.icon.length > 0, `${g.slug}: missing icon`);
    assert.ok(
      typeof g.cardSummary === 'string' && g.cardSummary.length > 40 && g.cardSummary.length <= 120,
      `${g.slug}: cardSummary length out of range (${g.cardSummary?.length})`,
    );
  }
});

test('V6.1 evaluateWorkingHolidayEligibility covers all 5 embassy filters accurately', () => {
  const au = passports.find((p) => p.slug === 'australia');
  const ca = passports.find((p) => p.slug === 'canada');
  const fr = passports.find((p) => p.slug === 'france');
  const dk = passports.find((p) => p.slug === 'denmark');
  const us = passports.find((p) => p.slug === 'usa');
  const sg = passports.find((p) => p.slug === 'singapore');

  // 1. Clean eligible pass (Australia, 18-30, residing, 0 prior, no dependants)
  const auPass = evaluateWorkingHolidayEligibility(
    { passport: au, ageBand: '18-30', residingInPassportCountry: true, previousWhCount: 0, hasDependants: false },
    costs,
  );
  assert.equal(auPass.verdict, 'eligible');
  assert.equal(auPass.blockers.length, 0);
  assert.equal(auPass.officialFeeDisplay, 'Free (0)');

  // 2. Age 31+ hard blocker (receipt date rule)
  const age31 = evaluateWorkingHolidayEligibility(
    { passport: au, ageBand: '31-plus', residingInPassportCountry: true, previousWhCount: 0, hasDependants: false },
    costs,
  );
  assert.equal(age31.verdict, 'not-eligible');
  assert.ok(age31.blockers.some((b) => /30.*receipt|31/i.test(b)));

  // 3. Under 18 hard blocker
  const under18 = evaluateWorkingHolidayEligibility(
    { passport: au, ageBand: 'under-18', residingInPassportCountry: true, previousWhCount: 0, hasDependants: false },
    costs,
  );
  assert.equal(under18.verdict, 'not-eligible');

  // 4. Living abroad triggers conditional verdict + residency warning
  const abroad = evaluateWorkingHolidayEligibility(
    { passport: au, ageBand: '18-30', residingInPassportCountry: false, previousWhCount: 0, hasDependants: false },
    costs,
  );
  assert.equal(abroad.verdict, 'conditional');
  assert.ok(abroad.warnings.some((w) => /residing|living in Australia/i.test(w)));

  // 5. Repeat WH: allowed on repeat-eligible treaty (Denmark/Canada) vs blocked on once-in-a-lifetime (France)
  const dkRepeat = evaluateWorkingHolidayEligibility(
    { passport: dk, ageBand: '18-30', residingInPassportCountry: true, previousWhCount: 1, hasDependants: false },
    costs,
  );
  assert.equal(dkRepeat.verdict, 'eligible');
  assert.equal(dkRepeat.repeatAllowed, true);
  assert.ok(dkRepeat.positives.some((p) => /Second Working Holiday allowed/i.test(p)));

  const caRepeat = evaluateWorkingHolidayEligibility(
    { passport: ca, ageBand: '18-30', residingInPassportCountry: true, previousWhCount: 1, hasDependants: false },
    costs,
  );
  assert.equal(caRepeat.repeatAllowed, true);
  assert.equal(caRepeat.blockers.length, 0);
  assert.match(caRepeat.proofOfFundsNote, /C\$3,500\+/);

  const frRepeat = evaluateWorkingHolidayEligibility(
    { passport: fr, ageBand: '18-30', residingInPassportCountry: true, previousWhCount: 1, hasDependants: false },
    costs,
  );
  assert.equal(frRepeat.verdict, 'not-eligible');
  assert.equal(frRepeat.repeatAllowed, false);
  assert.ok(frRepeat.blockers.some((b) => /once-in-a-lifetime/i.test(b)));

  // 6. 2+ previous WH always blocked
  const dkTwoPlus = evaluateWorkingHolidayEligibility(
    { passport: dk, ageBand: '18-30', residingInPassportCountry: true, previousWhCount: 2, hasDependants: false },
    costs,
  );
  assert.equal(dkTwoPlus.verdict, 'not-eligible');

  // 7. Dependants travelling under same visa blocked
  const dependants = evaluateWorkingHolidayEligibility(
    { passport: au, ageBand: '18-30', residingInPassportCountry: true, previousWhCount: 0, hasDependants: true },
    costs,
  );
  assert.equal(dependants.verdict, 'not-eligible');
  assert.ok(dependants.blockers.some((b) => /dependants/i.test(b)));

  // 8. USA & Singapore non-WH passports return not-eligible with Student/Nomad paths
  for (const nonWh of [us, sg]) {
    const res = evaluateWorkingHolidayEligibility(
      { passport: nonWh, ageBand: '18-30', residingInPassportCountry: true, previousWhCount: 0, hasDependants: false },
      costs,
    );
    assert.equal(res.verdict, 'not-eligible');
    assert.match(res.proofOfFundsDisplay, /Student COE/);
  }

  // 9. Other / Unlisted passport
  const otherCond = evaluateWorkingHolidayEligibility(
    { passport: null, ageBand: '18-30', residingInPassportCountry: true, previousWhCount: 0, hasDependants: false },
    costs,
  );
  assert.equal(otherCond.verdict, 'conditional');
  assert.equal(otherCond.officialFeeDisplay, PENDING_EMBASSY_LABEL);

  const otherBlocked = evaluateWorkingHolidayEligibility(
    { passport: null, ageBand: '31-plus', residingInPassportCountry: true, previousWhCount: 0, hasDependants: false },
    costs,
  );
  assert.equal(otherBlocked.verdict, 'not-eligible');
});

test('V6.2 Itinerary Builder presets sum to 12 months, use valid regions, and pass anti-rejection check', () => {
  assert.equal(ITINERARY_PRESETS.length, 3);
  assert.equal(REGION_CATALOG.length, 9);
  const validRegions = new Set(REGION_CATALOG.map((r) => r.id));

  for (const presetId of ['classic-4-season', 'tokyo-kansai-kyushu', 'city-budget-base']) {
    const preset = getPresetById(presetId);
    assert.equal(preset.id, presetId);
    assert.ok(preset.stops.length >= 4, `${presetId} should have at least 4 stops`);
    for (const stop of preset.stops) {
      assert.ok(validRegions.has(stop.regionId), `${presetId}: invalid region "${stop.regionId}"`);
    }
    const schedule = buildChronologicalSchedule(preset.stops, '2027-04');
    assert.equal(schedule.totalMonths, 12, `${presetId} must total exactly 12 months`);
    assert.equal(schedule.exceedsTwelveMonths, false);
    assert.equal(
      schedule.totalWarnings,
      0,
      `${presetId} preset copy must not trigger vague wording warnings`,
    );
  }
});

test('V6.2 Itinerary vague-term detector flags sightseeing, travel, as above, full-time work, and fuzoku', () => {
  const sightseeing = detectVagueItineraryText('Do sightseeing in Tokyo for three months.');
  assert.equal(sightseeing.hasWarnings, true);
  assert.ok(sightseeing.matches.some((m) => m.ruleId === 'sightseeing'));

  const bareTravel = detectVagueItineraryText('Travel around Japan.');
  assert.equal(bareTravel.hasWarnings, true);
  assert.ok(bareTravel.matches.some((m) => m.ruleId === 'vague-travel'));

  const asAbove = detectVagueItineraryText('As above, staying in Osaka.');
  assert.equal(asAbove.hasWarnings, true);
  assert.ok(asAbove.matches.some((m) => m.ruleId === 'as-above'));

  const fullTime = detectVagueItineraryText('Work full time in Shibuya to build a career.');
  assert.equal(fullTime.hasWarnings, true);
  assert.ok(fullTime.matches.some((m) => m.ruleId === 'full-time-work'));

  const fuzoku = detectVagueItineraryText('Nightclub and bar work in Roppongi.');
  assert.equal(fuzoku.hasWarnings, true);
  assert.ok(fuzoku.matches.some((m) => m.ruleId === 'fuzoku-ban'));

  const clean = detectVagueItineraryText(
    'Visit Meiji Shrine, hike Mount Takao, explore Kyoto temples, and take occasional part-time cafe shifts.',
  );
  assert.equal(clean.hasWarnings, false);
  assert.equal(clean.matches.length, 0);
});

test('V6.2 Itinerary embassy profile activates France budget columns and flags non-WH passports (USA, Singapore)', () => {
  const fr = passports.find((p) => p.slug === 'france');
  const us = passports.find((p) => p.slug === 'usa');
  const sg = passports.find((p) => p.slug === 'singapore');
  const au = passports.find((p) => p.slug === 'australia');

  const frProfile = getEmbassyItineraryProfile(fr);
  assert.equal(frProfile.whEligible, true);
  assert.equal(frProfile.requiresBudgetColumns, true);
  assert.equal(frProfile.noticeTone, 'france');
  assert.match(frProfile.formTitle, /Programme de séjour/i);

  for (const nonWh of [us, sg]) {
    const prof = getEmbassyItineraryProfile(nonWh);
    assert.equal(prof.whEligible, false);
    assert.equal(prof.requiresBudgetColumns, false);
    assert.equal(prof.noticeTone, 'non-wh');
    assert.match(prof.noticeBody, /Certificate of Eligibility \(COE\)/i);
  }

  const auProfile = getEmbassyItineraryProfile(au);
  assert.equal(auProfile.whEligible, true);
  assert.equal(auProfile.requiresBudgetColumns, false);
  assert.equal(auProfile.noticeTone, 'wh');

  // Dynamic 18-month range + year rollover + plain-text export
  const months18 = getDynamicStartMonths(new Date(2027, 0, 15), 18);
  assert.equal(months18.length, 18);
  assert.equal(months18[0].value, '2027-01');
  assert.equal(months18[17].value, '2028-06');

  const preset = getPresetById('classic-4-season');
  const rollover = buildChronologicalSchedule(preset.stops, '2027-10');
  assert.equal(rollover.rows[0].periodLabel, 'Oct 2027 – Dec 2027');
  assert.equal(rollover.rows[1].periodLabel, 'Jan 2028 – Mar 2028');

  const frPlain = formatItineraryPlainText(rollover, frProfile, true);
  assert.match(frPlain, /Estimated Monthly Costs:/);
  assert.match(frPlain, /Expected Monthly Pay:/);
  assert.match(frPlain, /movenihon\.com/);

  const auPlain = formatItineraryPlainText(rollover, auProfile, false);
  assert.doesNotMatch(auPlain, /Estimated Monthly Costs:/);
  assert.match(auPlain, /movenihon\.com/);
});
