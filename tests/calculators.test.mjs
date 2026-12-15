import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  calculateLandingBudget,
  calculateStudentWork28h,
  convertFromJpy,
  evaluatePassportPaths,
} from '../src/lib/calculators.ts';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const passports = JSON.parse(fs.readFileSync(path.join(rootDir, 'src/data/passports.json'), 'utf8'));
const costs = JSON.parse(fs.readFileSync(path.join(rootDir, 'src/data/tokyo-costs-2027.json'), 'utf8'));

test('USA Working Holiday is strictly ineligible while UK/AU/CA/NZ/IE are eligible', () => {
  const usa = passports.find((p) => p.slug === 'usa');
  assert.ok(usa);
  const usaEval = evaluatePassportPaths(usa, costs);
  assert.equal(usaEval.workingHoliday.eligible, false);
  assert.equal(usaEval.studentVisa.eligible, true);
  assert.equal(usaEval.digitalNomad.eligible, true);

  for (const slug of ['uk', 'australia', 'canada', 'new-zealand', 'ireland']) {
    const record = passports.find((p) => p.slug === slug);
    assert.ok(record, `Missing ${slug}`);
    const evaluated = evaluatePassportPaths(record, costs);
    assert.equal(evaluated.workingHoliday.eligible, true, `${slug} should be WH eligible`);
  }

  const uk = passports.find((p) => p.slug === 'uk');
  const ukEval = evaluatePassportPaths(uk, costs);
  assert.equal(ukEval.workingHoliday.hasUnverifiedConsularFields, true);
  assert.equal(ukEval.workingHoliday.officialFeeDisplay, 'Confirm with Embassy');
  assert.equal(ukEval.workingHoliday.proofOfFundsDisplay, 'Confirm with Embassy');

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

  // Bucket 1: 3000 JPY (student fee ref)
  assert.equal(result.bucket1OfficialFeesJpy, 3000);
  // Bucket 2: 180000 (flight) + 9000*2 (insurance) + 6500 (sim) = 204500
  assert.equal(result.bucket2PreDepartureJpy, 204500);
  // Bucket 3: 45000 (move-in) + (78000 + 78000) * 2 (living+rent*2) + 28000 (kit) = 385000
  assert.equal(result.bucket3LandingCushionJpy, 385000);
  // Sum of Buckets 1 + 2 + 3 = 592500 (Bucket 4 >= 1,500,000 is NEVER included)
  assert.equal(
    result.outOfPocketTotalJpy,
    result.bucket1OfficialFeesJpy +
      result.bucket2PreDepartureJpy +
      result.bucket3LandingCushionJpy,
  );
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

  const withinCap = calculateStudentWork28h(
    {
      weeklyHours: 16,
      hourlyWageJpy: 1200,
      monthlyBurnJpy: 156000,
      currency: 'JPY',
    },
    costs,
  );
  assert.equal(withinCap.capWasApplied, false);
  assert.equal(withinCap.clampedHours, 16);
  assert.equal(withinCap.monthlyGrossJpy, Math.round(16 * 1200 * 4.33));
});

test('FX conversion accurately converts across all supported currencies and rejects invalid ones', () => {
  const rates = costs.fx_reference_meta.rates_per_unit;
  assert.equal(convertFromJpy(161800, 'USD', rates), 1000);
  assert.equal(convertFromJpy(207800, 'GBP', rates), 1000);
  assert.equal(convertFromJpy(104500, 'AUD', rates), 1000);
  assert.equal(convertFromJpy(112100, 'CAD', rates), 1000);
  assert.equal(convertFromJpy(86600, 'NZD', rates), 1000);
  assert.equal(convertFromJpy(174000, 'EUR', rates), 1000);
  assert.equal(convertFromJpy(123456, 'JPY', rates), 123456);

  assert.throws(() => convertFromJpy(100000, 'ZZZ', rates), /Unsupported or invalid currency/);
});
