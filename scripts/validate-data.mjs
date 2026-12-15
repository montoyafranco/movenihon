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

// 1. Validate passports.json
const passports = readJson('src/data/passports.json');
assert(Array.isArray(passports) && passports.length > 0, 'passports.json must be a non-empty array');

const validPageStatuses = new Set(['published', 'draft']);
const validVisaStatuses = new Set(['verified_official', 'partially_verified', 'pending_official']);
const validEditorialDepths = new Set(['basic_sheet', 'developed_guide', 'flagship_guide']);
const seenSlugs = new Set();

for (const entry of passports) {
  assert(typeof entry.slug === 'string' && entry.slug.length > 0, 'Passport entry missing slug');
  assert(!seenSlugs.has(entry.slug), `Duplicate passport slug "${entry.slug}"`);
  seenSlugs.add(entry.slug);

  assert(validPageStatuses.has(entry.page_status), `${entry.slug}: invalid page_status`);
  assert(validVisaStatuses.has(entry.visa_data_status), `${entry.slug}: invalid visa_data_status`);
  assert(validEditorialDepths.has(entry.editorial_depth), `${entry.slug}: invalid editorial_depth`);
  assert(/^\d{4}-\d{2}-\d{2}$/.test(entry.last_verified), `${entry.slug}: invalid ISO last_verified`);

  assert(entry.field_sources && typeof entry.field_sources === 'object', `${entry.slug}: missing field_sources`);
  for (const key of ['working_holiday', 'student_visa', 'digital_nomad']) {
    const src = entry.field_sources[key];
    assert(src && typeof src === 'object', `${entry.slug}: missing field_sources.${key}`);
    assert(isValidHttpsUrl(src.url), `${entry.slug}: invalid HTTPS URL in field_sources.${key}`);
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

const usa = passports.find((p) => p.slug === 'usa');
assert(usa && usa.working_holiday.eligible === false, 'Hard invariant violated: usa.working_holiday.eligible must be false');

// 2. Validate tokyo-costs-2027.json
const costs = readJson('src/data/tokyo-costs-2027.json');
assert(costs.fx_reference_meta?.as_of === '2026-12-15', 'fx_reference_meta.as_of must be 2026-12-15');
for (const code of ['JPY', 'USD', 'GBP', 'AUD', 'CAD', 'NZD', 'EUR']) {
  const rate = costs.fx_reference_meta?.rates_per_unit?.[code];
  assert(typeof rate === 'number' && rate > 0, `Invalid FX rate for ${code}`);
  assert(typeof costs.fx_reference_meta?.symbols?.[code] === 'string', `Missing symbol for ${code}`);
}
assert(costs.student_work_28h?.legal_weekly_cap_hours === 28, 'student_work_28h.legal_weekly_cap_hours must be 28');
assert(Array.isArray(costs.landing_cushion?.housing_tiers) && costs.landing_cushion.housing_tiers.length === 3, 'housing_tiers must contain 3 tiers');

// 3. Validate affiliates.json
const affiliates = readJson('src/data/affiliates.json');
assert(Array.isArray(affiliates), 'affiliates.json must be an array');
const requiredPartnerIds = ['wise', 'mobal', 'sakura-mobile', 'oakhouse', 'sakura-house', 'gg-house', 'safetywing'];
const partnerIds = new Set(affiliates.map((a) => a.id));
for (const reqId of requiredPartnerIds) {
  assert(partnerIds.has(reqId), `affiliates.json missing required partner "${reqId}"`);
}
for (const partner of affiliates) {
  assert(isValidHttpsUrl(partner.url), `affiliates.json partner "${partner.id}" has invalid URL`);
  assert(typeof partner.street_note === 'string' && partner.street_note.trim().length > 10, `affiliates.json partner "${partner.id}" missing honest street_note`);
}

console.log(`validate-data: OK (${passports.length} passports, 7 FX currencies, ${affiliates.length} affiliates verified)`);
