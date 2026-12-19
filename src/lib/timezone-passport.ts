const EXACT_TIMEZONE_MAP: Record<string, string> = {
  // Canada
  'America/Toronto': 'canada',
  'America/Vancouver': 'canada',
  'America/Edmonton': 'canada',
  'America/Winnipeg': 'canada',
  'America/Halifax': 'canada',
  'America/St_Johns': 'canada',
  'America/Regina': 'canada',
  'America/Montreal': 'canada',
  'America/Whitehorse': 'canada',
  'America/Yellowknife': 'canada',
  'America/Dawson': 'canada',
  'America/Moncton': 'canada',
  'America/Glace_Bay': 'canada',
  'America/Goose_Bay': 'canada',
  'America/Iqaluit': 'canada',
  // United States
  'America/New_York': 'usa',
  'America/Chicago': 'usa',
  'America/Denver': 'usa',
  'America/Los_Angeles': 'usa',
  'America/Phoenix': 'usa',
  'America/Anchorage': 'usa',
  'America/Detroit': 'usa',
  'America/Boise': 'usa',
  'America/Juneau': 'usa',
  'America/Sitka': 'usa',
  'America/Nome': 'usa',
  'America/Adak': 'usa',
  'Pacific/Honolulu': 'usa',
  // United Kingdom
  'Europe/London': 'uk',
  'Europe/Belfast': 'uk',
  GB: 'uk',
  // New Zealand
  'Pacific/Auckland': 'new-zealand',
  'Pacific/Chatham': 'new-zealand',
  NZ: 'new-zealand',
  // Ireland
  'Europe/Dublin': 'ireland',
  Eire: 'ireland',
  // Singapore
  'Asia/Singapore': 'singapore',
  Singapore: 'singapore',
  // Germany
  'Europe/Berlin': 'germany',
  'Europe/Busingen': 'germany',
  // Netherlands
  'Europe/Amsterdam': 'netherlands',
  // France
  'Europe/Paris': 'france',
  // Hong Kong
  'Asia/Hong_Kong': 'hong-kong',
  Hongkong: 'hong-kong',
  // Malta
  'Europe/Malta': 'malta',
};

const PREFIX_TIMEZONE_MAP: Array<[string, string]> = [
  ['Australia/', 'australia'],
  ['America/Indiana/', 'usa'],
  ['America/Kentucky/', 'usa'],
  ['America/North_Dakota/', 'usa'],
  ['US/', 'usa'],
  ['Canada/', 'canada'],
];

/**
 * Silently infers a suggested passport slug from the browser's IANA timezone
 * in 0ms with zero network requests and zero auto-redirects.
 * Returns null if the timezone doesn't map cleanly to one of our 12 markets.
 */
export function inferPassportFromTimezone(timeZone?: string): string | null {
  let tz = timeZone;
  if (!tz) {
    try {
      if (typeof Intl === 'undefined' || typeof Intl.DateTimeFormat !== 'function') {
        return null;
      }
      tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    } catch {
      return null;
    }
  }
  if (!tz || typeof tz !== 'string') return null;

  const exact = EXACT_TIMEZONE_MAP[tz];
  if (exact) return exact;

  for (const [prefix, slug] of PREFIX_TIMEZONE_MAP) {
    if (tz.startsWith(prefix)) return slug;
  }
  return null;
}
