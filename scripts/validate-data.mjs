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

// 1. Validate passports.json (20 markets + Bible fields)
const passports = readJson('src/data/passports.json');
assert(Array.isArray(passports) && passports.length === 20, `passports.json must contain exactly 20 markets (found ${passports.length})`);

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
  'sweden',
  'norway',
  'denmark',
  'finland',
  'austria',
  'iceland',
  'italy',
  'portugal',
];
const newV42Slugs = new Set([
  'sweden',
  'norway',
  'denmark',
  'finland',
  'austria',
  'iceland',
  'italy',
  'portugal',
]);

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
  const maxHookLen = newV42Slugs.has(entry.slug) ? 110 : 120;
  assert(
    typeof entry.card_hook === 'string' && entry.card_hook.length > 10 && entry.card_hook.length <= maxHookLen,
    `${entry.slug}: card_hook must be 11–${maxHookLen} chars (got ${entry.card_hook?.length})`,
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
  if (wh.eligible) {
    assert(typeof wh.entry_validity === 'string' && wh.entry_validity.length > 0, `${entry.slug}: WH entry_validity must be non-empty string`);
  }

  if (wh.eligible && (wh.official_fee_local === null || wh.proof_of_funds_local === null)) {
    assert(
      entry.visa_data_status !== 'verified_official',
      `${entry.slug}: has null consular numeric fields so visa_data_status cannot be "verified_official"`,
    );
  }

  // Bible Edition required fields
  const ch = entry.application_channel;
  assert(
    ch &&
      typeof ch.summary === 'string' && ch.summary.length > 20 &&
      typeof ch.authority_name === 'string' && ch.authority_name.length > 5 &&
      Array.isArray(ch.locations) && ch.locations.length >= 1 &&
      typeof ch.submission_mode === 'string' && ch.submission_mode.length > 5 &&
      typeof ch.processing_note === 'string' && ch.processing_note.length > 10,
    `${entry.slug}: invalid or incomplete application_channel`,
  );

  assert(
    Array.isArray(entry.required_documents) &&
      entry.required_documents.length >= 5 &&
      entry.required_documents.every((d) => typeof d === 'string' && d.trim().length > 5),
    `${entry.slug}: required_documents must contain >= 5 non-empty strings`,
  );

  assert(
    Array.isArray(entry.timeline_steps) &&
      entry.timeline_steps.length === 6 &&
      entry.timeline_steps.every(
        (s) =>
          s &&
          typeof s.phase === 'string' && s.phase.trim().length > 2 &&
          typeof s.title === 'string' && s.title.trim().length > 5 &&
          typeof s.detail === 'string' && s.detail.trim().length > 15,
      ),
    `${entry.slug}: timeline_steps must contain exactly 6 valid steps`,
  );

  assert(
    Array.isArray(entry.country_street_traps) &&
      entry.country_street_traps.length >= 3 &&
      entry.country_street_traps.every((t) => typeof t === 'string' && t.trim().length > 20),
    `${entry.slug}: country_street_traps must contain >= 3 detailed items`,
  );

  assert(
    Array.isArray(entry.country_faqs) &&
      entry.country_faqs.length >= 5 &&
      entry.country_faqs.every(
        (f) =>
          f &&
          typeof f.q === 'string' && f.q.trim().length > 10 &&
          typeof f.a === 'string' && f.a.trim().length > 20,
      ),
    `${entry.slug}: country_faqs must contain >= 5 valid Q&A items`,
  );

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
assert(costs.fx_reference_meta?.as_of === '2026-12-19', 'fx_reference_meta.as_of must be 2026-12-19');
const requiredCurrencies = ['JPY', 'USD', 'GBP', 'AUD', 'CAD', 'NZD', 'EUR', 'SGD', 'HKD', 'SEK', 'NOK', 'DKK', 'ISK'];
for (const code of requiredCurrencies) {
  const rate = costs.fx_reference_meta?.rates_per_unit?.[code];
  assert(typeof rate === 'number' && rate > 0, `Invalid FX rate for ${code}`);
  assert(typeof costs.fx_reference_meta?.symbols?.[code] === 'string', `Missing symbol for ${code}`);
}
for (const entry of passports) {
  assert(
    typeof costs.fx_reference_meta?.rates_per_unit?.[entry.currency] === 'number',
    `${entry.slug}: currency "${entry.currency}" missing from fx_reference_meta.rates_per_unit`,
  );
  assert(
    typeof costs.fx_reference_meta?.symbols?.[entry.currency] === 'string',
    `${entry.slug}: currency "${entry.currency}" missing from fx_reference_meta.symbols`,
  );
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
const validAffiliateCategories = new Set(['insurance', 'esim', 'housing', 'money', 'schools', 'work']);
const requiredPartnerIds = ['wise', 'mobal', 'sakura-mobile', 'oakhouse', 'sakura-house', 'gg-house', 'safetywing', 'uber-eats-jp'];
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

// 4. Validate guides.ts (14 flagship guides)
const guidesMod = await import('../src/data/guides.ts');
const guides = guidesMod.GUIDES;
assert(Array.isArray(guides) && guides.length === 14, `guides.ts must export exactly 14 guides (got ${guides?.length})`);
const guideSlugSet = new Set();
for (const g of guides) {
  assert(!guideSlugSet.has(g.slug), `Duplicate guide slug "${g.slug}"`);
  guideSlugSet.add(g.slug);
  const guideFile = path.join(rootDir, 'src/pages/guides', `${g.slug}.astro`);
  assert(fs.existsSync(guideFile), `Missing guide page file: src/pages/guides/${g.slug}.astro`);
  for (const pid of g.relatedPartners) {
    assert(partnerIds.has(pid), `Guide "${g.slug}" references unknown partner "${pid}"`);
  }
}

// 5. Validate journey.ts (5 stages, 1-to-1 bijection with all 14 guides, 0 orphans)
const journeyMod = await import('../src/data/journey.ts');
const stages = journeyMod.JOURNEY_STAGES;
const order = journeyMod.JOURNEY_GUIDE_ORDER;
assert(Array.isArray(stages) && stages.length === 5, `journey.ts must define exactly 5 stages (got ${stages?.length})`);
for (let i = 0; i < stages.length; i += 1) {
  assert(stages[i].stage === i + 1, `journey.ts stage index mismatch at position ${i}`);
  assert(Array.isArray(stages[i].guideSlugs) && stages[i].guideSlugs.length >= 1, `journey.ts stage ${i + 1} must contain >= 1 guide`);
}
assert(Array.isArray(order) && order.length === 14, `JOURNEY_GUIDE_ORDER must contain 14 guides (got ${order?.length})`);
assert(new Set(order).size === 14, 'JOURNEY_GUIDE_ORDER must not contain duplicate slugs');
for (const slug of guideSlugSet) {
  assert(order.includes(slug), `Orphan guide "${slug}" missing from journey.ts`);
}
for (const slug of order) {
  assert(guideSlugSet.has(slug), `journey.ts references unknown guide "${slug}"`);
}
assert(
  guideSlugSet.has('best-cities-japan-working-holiday-2027') &&
    stages[3].guideSlugs.includes('best-cities-japan-working-holiday-2027'),
  'Guide #14 "best-cities-japan-working-holiday-2027" must be registered in Stage 4',
);

// 6. Verify Hong Kong 22,000 HKD guideline reference alongside free HK$0 consular fee
const hkEntry = passports.find((p) => p.slug === 'hong-kong');
assert(
  hkEntry &&
    hkEntry.working_holiday.official_fee_local === 0 &&
    hkEntry.working_holiday.note.includes('22,000'),
  'Hong Kong entry must preserve official_fee_local === 0 and 22,000 HKD guideline reference',
);

// 7. Verify Sprint V4.2 EU/Nordic WH invariants
const italyEntry = passports.find((p) => p.slug === 'italy');
assert(
  italyEntry &&
    italyEntry.wh_highlights.quota_display === '500/yr' &&
    italyEntry.working_holiday.note.includes('1 April 2026'),
  'Italy must preserve 500/yr quota and 1 April 2026 effective date',
);
for (const repeatSlug of ['denmark', 'austria']) {
  const rec = passports.find((p) => p.slug === repeatSlug);
  assert(rec && rec.wh_highlights.repeat_possible === true, `${repeatSlug} must have repeat_possible === true`);
}
for (const noCapSlug of ['sweden', 'norway', 'denmark', 'portugal']) {
  const rec = passports.find((p) => p.slug === noCapSlug);
  assert(rec && rec.wh_highlights.no_annual_cap === true, `${noCapSlug} must have no_annual_cap === true`);
}
for (const partialSlug of ['norway', 'finland', 'austria', 'iceland']) {
  const rec = passports.find((p) => p.slug === partialSlug);
  assert(
    rec && rec.visa_data_status === 'partially_verified',
    `${partialSlug} must have visa_data_status === "partially_verified"`,
  );
}

console.log(
  `validate-data: OK (${passports.length} Bible passports, ${stages.length} journey stages, ${guides.length} guides, ${requiredCurrencies.length} FX currencies, ${affiliates.length} affiliates verified)`,
);
