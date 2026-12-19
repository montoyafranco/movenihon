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
  // Sweden
  'Europe/Stockholm': 'sweden',
  // Norway
  'Europe/Oslo': 'norway',
  'Arctic/Longyearbyen': 'norway',
  'Atlantic/Jan_Mayen': 'norway',
  // Denmark
  'Europe/Copenhagen': 'denmark',
  'Atlantic/Faroe': 'denmark',
  'Atlantic/Faeroe': 'denmark',
  // Finland
  'Europe/Helsinki': 'finland',
  'Europe/Mariehamn': 'finland',
  // Austria
  'Europe/Vienna': 'austria',
  // Iceland
  'Atlantic/Reykjavik': 'iceland',
  Iceland: 'iceland',
  // Italy
  'Europe/Rome': 'italy',
  // Portugal
  'Europe/Lisbon': 'portugal',
  'Atlantic/Madeira': 'portugal',
  'Atlantic/Azores': 'portugal',
  Portugal: 'portugal',
};

const PREFIX_TIMEZONE_MAP: Array<[string, string]> = [
  ['Australia/', 'australia'],
  ['America/Indiana/', 'usa'],
  ['America/Kentucky/', 'usa'],
  ['America/North_Dakota/', 'usa'],
  ['US/', 'usa'],
  ['Canada/', 'canada'],
];

const LANGUAGE_TAG_MAP: Record<string, string> = {
  'en-us': 'usa',
  'en-au': 'australia',
  'en-gb': 'uk',
  'en-ca': 'canada',
  'fr-ca': 'canada',
  'en-nz': 'new-zealand',
  'en-ie': 'ireland',
  'ga-ie': 'ireland',
  'en-sg': 'singapore',
  'de-de': 'germany',
  'nl-nl': 'netherlands',
  'fr-fr': 'france',
  'zh-hk': 'hong-kong',
  'zh-hant-hk': 'hong-kong',
  'en-hk': 'hong-kong',
  'mt-mt': 'malta',
  'en-mt': 'malta',
  'sv-se': 'sweden',
  'nb-no': 'norway',
  'nn-no': 'norway',
  'no-no': 'norway',
  'da-dk': 'denmark',
  'fi-fi': 'finland',
  'sv-fi': 'finland',
  'de-at': 'austria',
  'is-is': 'iceland',
  'it-it': 'italy',
  'pt-pt': 'portugal',
};

// Only unambiguous base languages — never map bare en/de/fr/nl/pt to avoid mis-routing.
const BASE_LANGUAGE_MAP: Record<string, string> = {
  sv: 'sweden',
  nb: 'norway',
  nn: 'norway',
  no: 'norway',
  da: 'denmark',
  fi: 'finland',
  is: 'iceland',
  it: 'italy',
  mt: 'malta',
};

/**
 * Infers a suggested passport slug from BCP-47 browser language tags.
 * Maps exact region tags first, then unambiguous base languages only.
 */
export function inferPassportFromLanguage(
  languages?: readonly string[] | string | null,
): string | null {
  let list: readonly string[] = [];
  if (typeof languages === 'string') {
    list = [languages];
  } else if (Array.isArray(languages)) {
    list = languages;
  } else if (typeof navigator !== 'undefined') {
    if (Array.isArray(navigator.languages) && navigator.languages.length > 0) {
      list = navigator.languages;
    } else if (typeof navigator.language === 'string') {
      list = [navigator.language];
    }
  }

  for (const rawTag of list) {
    if (typeof rawTag !== 'string') continue;
    const normalized = rawTag.trim().toLowerCase().replace(/_/g, '-');
    if (!normalized) continue;
    const exact = LANGUAGE_TAG_MAP[normalized];
    if (exact) return exact;
    const base = normalized.split('-')[0];
    if (base && BASE_LANGUAGE_MAP[base]) return BASE_LANGUAGE_MAP[base];
  }
  return null;
}

/**
 * Silently infers a suggested passport slug from the browser's IANA timezone
 * (with optional BCP-47 navigator.language fallback) in 0ms with zero network
 * requests and zero auto-redirects.
 * Returns null if it doesn't map cleanly to one of our 20 markets.
 */
export function inferPassportFromTimezone(
  timeZone?: string,
  languages?: readonly string[] | string,
): string | null {
  let tz = timeZone;
  if (!tz) {
    try {
      if (typeof Intl !== 'undefined' && typeof Intl.DateTimeFormat === 'function') {
        tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
      }
    } catch {
      tz = undefined;
    }
  }

  if (tz && typeof tz === 'string') {
    const exact = EXACT_TIMEZONE_MAP[tz];
    if (exact) return exact;

    for (const [prefix, slug] of PREFIX_TIMEZONE_MAP) {
      if (tz.startsWith(prefix)) return slug;
    }
  }

  if (languages !== undefined || (timeZone === undefined && typeof navigator !== 'undefined')) {
    return inferPassportFromLanguage(languages);
  }
  return null;
}
