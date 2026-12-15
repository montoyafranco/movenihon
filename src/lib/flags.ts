export type FlagCode =
  | 'us'
  | 'au'
  | 'gb'
  | 'ca'
  | 'nz'
  | 'ie'
  | 'sg'
  | 'de'
  | 'nl'
  | 'fr'
  | 'hk'
  | 'mt'
  | 'other';

export const SLUG_TO_FLAG_CODE: Record<string, FlagCode> = {
  usa: 'us',
  us: 'us',
  australia: 'au',
  au: 'au',
  uk: 'gb',
  gb: 'gb',
  canada: 'ca',
  ca: 'ca',
  'new-zealand': 'nz',
  nz: 'nz',
  ireland: 'ie',
  ie: 'ie',
  singapore: 'sg',
  sg: 'sg',
  germany: 'de',
  de: 'de',
  netherlands: 'nl',
  nl: 'nl',
  france: 'fr',
  fr: 'fr',
  'hong-kong': 'hk',
  hk: 'hk',
  malta: 'mt',
  mt: 'mt',
  other: 'other',
};

export function resolveFlagCode(input: string | null | undefined): FlagCode {
  if (!input) return 'other';
  const normalized = input.trim().toLowerCase();
  return SLUG_TO_FLAG_CODE[normalized] ?? 'other';
}

const STAR_PATH = 'M0,-3.2 L0.88,-1.05 L3.15,-0.95 L1.35,0.48 L1.95,2.7 L0,1.45 L-1.95,2.7 L-1.35,0.48 L-3.15,-0.95 L-0.88,-1.05 Z';

function miniUnionJack(): string {
  return [
    '<rect x="0" y="0" width="34" height="34" fill="#012169"/>',
    '<line x1="0" y1="0" x2="34" y2="34" stroke="#FFFFFF" stroke-width="5.5"/>',
    '<line x1="34" y1="0" x2="0" y2="34" stroke="#FFFFFF" stroke-width="5.5"/>',
    '<line x1="0" y1="0" x2="34" y2="34" stroke="#C8102E" stroke-width="2.4"/>',
    '<line x1="34" y1="0" x2="0" y2="34" stroke="#C8102E" stroke-width="2.4"/>',
    '<rect x="0" y="13" width="34" height="8" fill="#FFFFFF"/>',
    '<rect x="13" y="0" width="8" height="34" fill="#FFFFFF"/>',
    '<rect x="0" y="14.5" width="34" height="5" fill="#C8102E"/>',
    '<rect x="14.5" y="0" width="5" height="34" fill="#C8102E"/>',
  ].join('');
}

export const FLAG_SVGS: Record<FlagCode, string> = {
  us: `<svg class="block h-full w-full" viewBox="0 0 64 64" aria-hidden="true" focusable="false">
    <rect width="64" height="64" fill="#FFFFFF"/>
    <rect y="0" width="64" height="4.92" fill="#C81E2B"/>
    <rect y="9.85" width="64" height="4.92" fill="#C81E2B"/>
    <rect y="19.69" width="64" height="4.92" fill="#C81E2B"/>
    <rect y="29.54" width="64" height="4.92" fill="#C81E2B"/>
    <rect y="39.38" width="64" height="4.92" fill="#C81E2B"/>
    <rect y="49.23" width="64" height="4.92" fill="#C81E2B"/>
    <rect y="59.08" width="64" height="4.92" fill="#C81E2B"/>
    <rect x="0" y="0" width="34" height="34.46" fill="#1E3A8A"/>
    <circle cx="15" cy="14" r="1.5" fill="#FFFFFF"/>
    <circle cx="22" cy="14" r="1.5" fill="#FFFFFF"/>
    <circle cx="29" cy="14" r="1.5" fill="#FFFFFF"/>
    <circle cx="11.5" cy="20" r="1.5" fill="#FFFFFF"/>
    <circle cx="18.5" cy="20" r="1.5" fill="#FFFFFF"/>
    <circle cx="25.5" cy="20" r="1.5" fill="#FFFFFF"/>
    <circle cx="15" cy="26" r="1.5" fill="#FFFFFF"/>
    <circle cx="22" cy="26" r="1.5" fill="#FFFFFF"/>
    <circle cx="29" cy="26" r="1.5" fill="#FFFFFF"/>
    <circle cx="18.5" cy="31" r="1.5" fill="#FFFFFF"/>
    <circle cx="25.5" cy="31" r="1.5" fill="#FFFFFF"/>
  </svg>`,

  au: `<svg class="block h-full w-full" viewBox="0 0 64 64" aria-hidden="true" focusable="false">
    <rect width="64" height="64" fill="#012169"/>
    ${miniUnionJack()}
    <path d="${STAR_PATH}" transform="translate(18 46) scale(1.7)" fill="#FFFFFF"/>
    <path d="${STAR_PATH}" transform="translate(46 17) scale(1.1)" fill="#FFFFFF"/>
    <path d="${STAR_PATH}" transform="translate(53 27) scale(1.0)" fill="#FFFFFF"/>
    <path d="${STAR_PATH}" transform="translate(40 29) scale(1.0)" fill="#FFFFFF"/>
    <path d="${STAR_PATH}" transform="translate(46 46) scale(1.15)" fill="#FFFFFF"/>
    <circle cx="49.5" cy="36.5" r="1.7" fill="#FFFFFF"/>
  </svg>`,

  gb: `<svg class="block h-full w-full" viewBox="0 0 64 64" aria-hidden="true" focusable="false">
    <rect width="64" height="64" fill="#012169"/>
    <line x1="0" y1="0" x2="64" y2="64" stroke="#FFFFFF" stroke-width="11"/>
    <line x1="64" y1="0" x2="0" y2="64" stroke="#FFFFFF" stroke-width="11"/>
    <line x1="0" y1="0" x2="64" y2="64" stroke="#C8102E" stroke-width="4.5"/>
    <line x1="64" y1="0" x2="0" y2="64" stroke="#C8102E" stroke-width="4.5"/>
    <rect x="0" y="23" width="64" height="18" fill="#FFFFFF"/>
    <rect x="23" y="0" width="18" height="64" fill="#FFFFFF"/>
    <rect x="0" y="26.5" width="64" height="11" fill="#C8102E"/>
    <rect x="26.5" y="0" width="11" height="64" fill="#C8102E"/>
  </svg>`,

  ca: `<svg class="block h-full w-full" viewBox="0 0 64 64" aria-hidden="true" focusable="false">
    <rect width="64" height="64" fill="#FFFFFF"/>
    <rect x="0" y="0" width="16" height="64" fill="#D80621"/>
    <rect x="48" y="0" width="16" height="64" fill="#D80621"/>
    <path d="M32 15 L34.6 22.4 L39.4 20.6 L37.6 27.6 L43.4 25.4 L42.2 28.4 L46.2 29.8 L41.5 34.4 L42.4 37.2 L33.6 36.2 L33.6 48.2 L30.4 48.2 L30.4 36.2 L21.6 37.2 L22.5 34.4 L17.8 29.8 L21.8 28.4 L20.6 25.4 L26.4 27.6 L24.6 20.6 L29.4 22.4 Z" fill="#D80621"/>
  </svg>`,

  nz: `<svg class="block h-full w-full" viewBox="0 0 64 64" aria-hidden="true" focusable="false">
    <rect width="64" height="64" fill="#012169"/>
    ${miniUnionJack()}
    <path d="${STAR_PATH}" transform="translate(46 16) scale(1.15)" fill="#CC142B" stroke="#FFFFFF" stroke-width="1.3"/>
    <path d="${STAR_PATH}" transform="translate(53 27) scale(1.0)" fill="#CC142B" stroke="#FFFFFF" stroke-width="1.3"/>
    <path d="${STAR_PATH}" transform="translate(40 29) scale(1.0)" fill="#CC142B" stroke="#FFFFFF" stroke-width="1.3"/>
    <path d="${STAR_PATH}" transform="translate(46 46) scale(1.2)" fill="#CC142B" stroke="#FFFFFF" stroke-width="1.3"/>
  </svg>`,

  ie: `<svg class="block h-full w-full" viewBox="0 0 64 64" aria-hidden="true" focusable="false">
    <rect x="0" y="0" width="21.5" height="64" fill="#169B62"/>
    <rect x="21.5" y="0" width="21" height="64" fill="#FFFFFF"/>
    <rect x="42.5" y="0" width="21.5" height="64" fill="#FF883E"/>
  </svg>`,

  sg: `<svg class="block h-full w-full" viewBox="0 0 64 64" aria-hidden="true" focusable="false">
    <rect x="0" y="0" width="64" height="32" fill="#EF3340"/>
    <rect x="0" y="32" width="64" height="32" fill="#FFFFFF"/>
    <circle cx="19" cy="18" r="7.5" fill="#FFFFFF"/>
    <circle cx="22.2" cy="18" r="6.3" fill="#EF3340"/>
    <circle cx="26.5" cy="12.5" r="1.4" fill="#FFFFFF"/>
    <circle cx="30.5" cy="16.2" r="1.4" fill="#FFFFFF"/>
    <circle cx="22.5" cy="16.2" r="1.4" fill="#FFFFFF"/>
    <circle cx="24.2" cy="21.5" r="1.4" fill="#FFFFFF"/>
    <circle cx="29" cy="21.5" r="1.4" fill="#FFFFFF"/>
  </svg>`,

  de: `<svg class="block h-full w-full" viewBox="0 0 64 64" aria-hidden="true" focusable="false">
    <rect x="0" y="0" width="64" height="21.5" fill="#111827"/>
    <rect x="0" y="21.5" width="64" height="21" fill="#DD0000"/>
    <rect x="0" y="42.5" width="64" height="21.5" fill="#FFCE00"/>
  </svg>`,

  nl: `<svg class="block h-full w-full" viewBox="0 0 64 64" aria-hidden="true" focusable="false">
    <rect x="0" y="0" width="64" height="21.5" fill="#AE1C28"/>
    <rect x="0" y="21.5" width="64" height="21" fill="#FFFFFF"/>
    <rect x="0" y="42.5" width="64" height="21.5" fill="#21468B"/>
  </svg>`,

  fr: `<svg class="block h-full w-full" viewBox="0 0 64 64" aria-hidden="true" focusable="false">
    <rect x="0" y="0" width="21.5" height="64" fill="#002395"/>
    <rect x="21.5" y="0" width="21" height="64" fill="#FFFFFF"/>
    <rect x="42.5" y="0" width="21.5" height="64" fill="#ED2939"/>
  </svg>`,

  hk: `<svg class="block h-full w-full" viewBox="0 0 64 64" aria-hidden="true" focusable="false">
    <rect width="64" height="64" fill="#DE2910"/>
    <g transform="translate(32 32)">
      <path d="M0,-2 C-5,-9 -3,-18 2,-19 C6,-14 5,-6 0,-2 Z" fill="#FFFFFF"/>
      <path d="M0,-2 C-5,-9 -3,-18 2,-19 C6,-14 5,-6 0,-2 Z" fill="#FFFFFF" transform="rotate(72)"/>
      <path d="M0,-2 C-5,-9 -3,-18 2,-19 C6,-14 5,-6 0,-2 Z" fill="#FFFFFF" transform="rotate(144)"/>
      <path d="M0,-2 C-5,-9 -3,-18 2,-19 C6,-14 5,-6 0,-2 Z" fill="#FFFFFF" transform="rotate(216)"/>
      <path d="M0,-2 C-5,-9 -3,-18 2,-19 C6,-14 5,-6 0,-2 Z" fill="#FFFFFF" transform="rotate(288)"/>
      <circle cx="0" cy="-10" r="1.2" fill="#DE2910"/>
      <circle cx="9.5" cy="-3.1" r="1.2" fill="#DE2910"/>
      <circle cx="5.9" cy="8.1" r="1.2" fill="#DE2910"/>
      <circle cx="-5.9" cy="8.1" r="1.2" fill="#DE2910"/>
      <circle cx="-9.5" cy="-3.1" r="1.2" fill="#DE2910"/>
    </g>
  </svg>`,

  mt: `<svg class="block h-full w-full" viewBox="0 0 64 64" aria-hidden="true" focusable="false">
    <rect x="0" y="0" width="32" height="64" fill="#FFFFFF"/>
    <rect x="32" y="0" width="32" height="64" fill="#CF142B"/>
    <path d="M16.5,12 H22.5 V16.5 H27 V22.5 H22.5 V27 H16.5 V22.5 H12 V16.5 H16.5 Z" fill="#CBD5E1" stroke="#CF142B" stroke-width="1.3"/>
    <circle cx="19.5" cy="19.5" r="2.2" fill="#94A3B8"/>
  </svg>`,

  other: `<svg class="block h-full w-full" viewBox="0 0 64 64" aria-hidden="true" focusable="false">
    <rect width="64" height="64" fill="#0284C7"/>
    <circle cx="32" cy="32" r="29" fill="#0EA5E9"/>
    <path d="M11 22 C16 14 27 12 29 20 C31 26 24 29 24 35 C24 41 29 45 25 52 C17 50 10 38 11 22 Z" fill="#10B981"/>
    <path d="M36 14 C44 13 53 19 53 28 C53 35 47 36 45 42 C43 48 39 51 35 48 C32 45 36 37 35 30 C34 24 32 16 36 14 Z" fill="#34D399"/>
    <ellipse cx="32" cy="32" rx="14" ry="29" fill="none" stroke="rgba(255,255,255,0.45)" stroke-width="1.8"/>
    <line x1="3" y1="32" x2="61" y2="32" stroke="rgba(255,255,255,0.45)" stroke-width="1.8"/>
    <path d="M8 20 Q32 25 56 20" fill="none" stroke="rgba(255,255,255,0.35)" stroke-width="1.5"/>
    <path d="M8 44 Q32 39 56 44" fill="none" stroke="rgba(255,255,255,0.35)" stroke-width="1.5"/>
  </svg>`,
};

export function getFlagSvg(input: string | null | undefined): string {
  return FLAG_SVGS[resolveFlagCode(input)];
}
