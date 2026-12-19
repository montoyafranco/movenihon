import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

function readJson(relPath) {
  const fullPath = path.join(rootDir, relPath);
  if (!fs.existsSync(fullPath)) {
    throw new Error(`Missing required data file: ${relPath}`);
  }
  return JSON.parse(fs.readFileSync(fullPath, 'utf8'));
}

function assert(condition, message) {
  if (!condition) {
    throw new Error(`Validation failed: ${message}`);
  }
}

function isValidHttpsUrl(url) {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

// 1. Validate passports.json (12 markets)
const passports = readJson('src/data/passports.json');
assert(Array.isArray(passports) && passports.length === 12, `passports.json must contain exactly 12 markets (found ${passports.length})`);

const expectedSlugs = [
  'usa',
  'australia',
  'uk',
  'canada',
  'new-zealand',
  'ireland',
  'singapore',
  'germany',
  'netherlands',
  'france',
  'hong-kong',
  'malta',
];

const validPageStatuses = new Set(['published', 'draft']);
const validVisaStatuses = new Set(['verified_official', 'partially_verified', 'pending_official']);
const validEditorialDepths = new Set(['basic_sheet', 'developed_guide', 'flagship_guide']);
const validRegions = new Set(['Americas', 'Oceania', 'Europe', 'Asia']);
const seenSlugs = new Set();

for (const entry of passports) {
  assert(typeof entry.slug === 'string' && entry.slug.length > 0, 'Passport entry missing slug');
  assert(!seenSlugs.has(entry.slug), `Duplicate passport slug "${entry.slug}"`);
  seenSlugs.add(entry.slug);

  assert(validRegions.has(entry.region), `${entry.slug}: invalid region "${entry.region}"`);
  assert(typeof entry.tier_badge === 'string' && entry.tier_badge.length > 0, `${entry.slug}: missing tier_badge`);
  assert(
    typeof entry.card_hook === 'string' && entry.card_hook.length > 10 && entry.card_hook.length <= 120,
    `${entry.slug}: card_hook must be 11–120 chars (got ${entry.card_hook?.length})`,
  );
  assert(
    entry.wh_highlights &&
      typeof entry.wh_highlights.quota_display === 'string' &&
      typeof entry.wh_highlights.stay_display === 'string' &&
      typeof entry.wh_highlights.repeat_possible === 'boolean' &&
      typeof entry.wh_highlights.no_annual_cap === 'boolean',
    `${entry.slug}: invalid wh_highlights`,
  );

  assert(validPageStatuses.has(entry.page_status), `${entry.slug}: invalid page_status`);
  assert(validVisaStatuses.has(entry.visa_data_status), `${entry.slug}: invalid visa_data_status`);
  assert(validEditorialDepths.has(entry.editorial_depth), `${entry.slug}: invalid editorial_depth`);
  assert(/^\d{4}-\d{2}-\d{2}$/.test(entry.last_verified), `${entry.slug}: invalid ISO last_verified`);

  assert(entry.field_sources && typeof entry.field_sources === 'object', `${entry.slug}: missing field_sources`);
  for (const key of ['working_holiday', 'student_visa', 'digital_nomad']) {
    const src = entry.field_sources[key];
    assert(src && typeof src === 'object', `${entry.slug}: missing field_sources.${key}`);
    assert(isValidHttpsUrl(src.url), `${entry.slug}: invalid HTTPS URL in field_sources.${key}`);
    if (src.secondary_url !== undefined) {
      assert(isValidHttpsUrl(src.secondary_url), `${entry.slug}: invalid HTTPS secondary_url in field_sources.${key}`);
    }
    assert(typeof src.authority === 'string' && src.authority.length > 0, `${entry.slug}: missing authority in field_sources.${key}`);
    assert(src.direction === 'country->JP', `${entry.slug}: field_sources.${key}.direction must be "country->JP"`);
    assert(/^\d{4}-\d{2}-\d{2}$/.test(src.checked_at), `${entry.slug}: invalid checked_at in field_sources.${key}`);
  }

  const wh = entry.working_holiday;
  assert(typeof wh.eligible === 'boolean', `${entry.slug}: working_holiday.eligible must be boolean`);
  assert(wh.official_fee_local === null || typeof wh.official_fee_local === 'number', `${entry.slug}: official_fee_local must be number or null`);
  assert(wh.proof_of_funds_local === null || typeof wh.proof_of_funds_local === 'number', `${entry.slug}: proof_of_funds_local must be number or null`);

  if (wh.eligible && (wh.official_fee_local === null || wh.proof_of_funds_local === null)) {
    assert(
      entry.visa_data_status !== 'verified_official',
      `${entry.slug}: has null consular numeric fields so visa_data_status cannot be "verified_official"`,
    );
  }

  assert(entry.student_visa?.eligible === true, `${entry.slug}: student_visa.eligible must be true`);
  assert(entry.student_visa?.work_cap_weekly_hours === 28, `${entry.slug}: student_visa.work_cap_weekly_hours must be 28`);
  assert(typeof entry.digital_nomad?.eligible === 'boolean', `${entry.slug}: digital_nomad.eligible must be boolean`);
  assert(entry.digital_nomad?.min_annual_income_jpy === 10000000, `${entry.slug}: digital_nomad.min_annual_income_jpy must be 10000000`);
}

for (const slug of expectedSlugs) {
  assert(seenSlugs.has(slug), `Missing expected market "${slug}" in passports.json`);
}

const usa = passports.find((p) => p.slug === 'usa');
assert(usa && usa.working_holiday.eligible === false, 'Hard invariant violated: usa.working_holiday.eligible must be false');
const singapore = passports.find((p) => p.slug === 'singapore');
assert(singapore && singapore.working_holiday.eligible === false, 'Hard invariant violated: singapore.working_holiday.eligible must be false');

// 2. Validate tokyo-costs-2027.json
const costs = readJson('src/data/tokyo-costs-2027.json');
assert(costs.fx_reference_meta?.as_of === '2026-12-15', 'fx_reference_meta.as_of must be 2026-12-15');
const requiredCurrencies = ['JPY', 'USD', 'GBP', 'AUD', 'CAD', 'NZD', 'EUR', 'SGD', 'HKD'];
for (const code of requiredCurrencies) {
  const rate = costs.fx_reference_meta?.rates_per_unit?.[code];
  assert(typeof rate === 'number' && rate > 0, `Invalid FX rate for ${code}`);
  assert(typeof costs.fx_reference_meta?.symbols?.[code] === 'string', `Missing symbol for ${code}`);
}
assert(costs.student_work_28h?.legal_weekly_cap_hours === 28, 'student_work_28h.legal_weekly_cap_hours must be 28');
assert(Array.isArray(costs.landing_cushion?.housing_tiers) && costs.landing_cushion.housing_tiers.length === 3, 'housing_tiers must contain 3 tiers');
assert(
  typeof costs.language_school_tuition?.six_months_jpy === 'number' &&
    typeof costs.language_school_tuition?.one_year_jpy === 'number',
  'tokyo-costs-2027.json missing language_school_tuition numbers',
);
const bd = costs.tokyo_monthly_breakdown;
assert(
  bd &&
    bd.food_groceries_jpy +
      bd.transit_jpy +
      bd.phone_utilities_misc_jpy +
      bd.nhi_insurance_first_year_jpy ===
      costs.landing_cushion.monthly_living_jpy,
  'tokyo_monthly_breakdown must sum exactly to landing_cushion.monthly_living_jpy',
);

// 3. Validate affiliates.ts (single source of truth)
const affiliatesMod = await import('../src/data/affiliates.ts');
const affiliates = affiliatesMod.AFFILIATES;
const getAffiliateHref = affiliatesMod.getAffiliateHref;
assert(Array.isArray(affiliates), 'affiliates.ts must export AFFILIATES array');
assert(
  affiliatesMod.AFFILIATE_REL === 'sponsored noopener noreferrer',
  'affiliates.ts must export AFFILIATE_REL = "sponsored noopener noreferrer"',
);
const validAffiliateCategories = new Set(['insurance', 'esim', 'housing', 'money', 'schools']);
const requiredPartnerIds = ['wise', 'mobal', 'sakura-mobile', 'oakhouse', 'sakura-house', 'gg-house', 'safetywing'];
const partnerIds = new Set(affiliates.map((a) => a.id));
for (const reqId of requiredPartnerIds) {
  assert(partnerIds.has(reqId), `affiliates.ts missing required partner "${reqId}"`);
}
for (const partner of affiliates) {
  assert(validAffiliateCategories.has(partner.category), `affiliates.ts partner "${partner.id}" has invalid category "${partner.category}"`);
  assert(typeof partner.slug === 'string' && /^[a-z0-9-]+$/.test(partner.slug), `affiliates.ts partner "${partner.id}" has invalid slug`);
  assert(typeof partner.partner === 'string' && partner.partner.length > 0, `affiliates.ts partner "${partner.id}" missing partner name`);
  assert(typeof partner.disclosure === 'string' && partner.disclosure.length > 10, `affiliates.ts partner "${partner.id}" missing disclosure`);
  assert(typeof partner.street_note === 'string' && partner.street_note.trim().length > 10, `affiliates.ts partner "${partner.id}" missing honest street_note`);
  if (partner.active) {
    assert(isValidHttpsUrl(getAffiliateHref(partner.id)), `affiliates.ts active partner "${partner.id}" has invalid URL`);
  } else {
    assert(getAffiliateHref(partner.id) === null, `affiliates.ts inactive partner "${partner.id}" must return null href`);
  }
}

// 4. Validate guides.ts slugs match src/pages/guides/*.astro
const guidesMod = await import('../src/data/guides.ts');
const guides = guidesMod.GUIDES;
assert(Array.isArray(guides) && guides.length === 6, `guides.ts must export exactly 6 guides (got ${guides?.length})`);
for (const g of guides) {
  const guideFile = path.join(rootDir, 'src/pages/guides', `${g.slug}.astro`);
  assert(fs.existsSync(guideFile), `Missing guide page file: src/pages/guides/${g.slug}.astro`);
  for (const pid of g.relatedPartners) {
    assert(partnerIds.has(pid), `Guide "${g.slug}" references unknown partner "${pid}"`);
  }
}

console.log(
  `validate-data: OK (${passports.length} passports, ${requiredCurrencies.length} FX currencies, ${affiliates.length} affiliates, ${guides.length} guides verified)`,
);
