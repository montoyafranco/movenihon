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
  | 'se'
  | 'no'
  | 'dk'
  | 'fi'
  | 'at'
  | 'is'
  | 'it'
  | 'pt'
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
  sweden: 'se',
  se: 'se',
  norway: 'no',
  no: 'no',
  denmark: 'dk',
  dk: 'dk',
  finland: 'fi',
  fi: 'fi',
  austria: 'at',
  at: 'at',
  iceland: 'is',
  is: 'is',
  italy: 'it',
  it: 'it',
  portugal: 'pt',
  pt: 'pt',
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
    '<svg x="0" y="0" width="32" height="24" viewBox="0 0 32 24" aria-hidden="true" focusable="false">',
    '<rect width="32" height="24" fill="#012169"/>',
    '<line x1="0" y1="0" x2="32" y2="24" stroke="#FFFFFF" stroke-width="5"/>',
    '<line x1="32" y1="0" x2="0" y2="24" stroke="#FFFFFF" stroke-width="5"/>',
    '<line x1="0" y1="0" x2="32" y2="24" stroke="#C8102E" stroke-width="2.1"/>',
    '<line x1="32" y1="0" x2="0" y2="24" stroke="#C8102E" stroke-width="2.1"/>',
    '<rect x="0" y="8.5" width="32" height="7" fill="#FFFFFF"/>',
    '<rect x="12.5" y="0" width="7" height="24" fill="#FFFFFF"/>',
    '<rect x="0" y="10" width="32" height="4" fill="#C8102E"/>',
    '<rect x="14" y="0" width="4" height="24" fill="#C8102E"/>',
    '</svg>',
  ].join('');
}

export const FLAG_SVGS: Record<FlagCode, string> = {
  us: `<svg class="block h-full w-full" viewBox="0 0 64 48" aria-hidden="true" focusable="false">
    <rect width="64" height="48" fill="#FFFFFF"/>
    <rect y="0" width="64" height="3.69" fill="#C81E2B"/>
    <rect y="7.38" width="64" height="3.69" fill="#C81E2B"/>
    <rect y="14.77" width="64" height="3.69" fill="#C81E2B"/>
    <rect y="22.15" width="64" height="3.69" fill="#C81E2B"/>
    <rect y="29.54" width="64" height="3.69" fill="#C81E2B"/>
    <rect y="36.92" width="64" height="3.69" fill="#C81E2B"/>
    <rect y="44.31" width="64" height="3.69" fill="#C81E2B"/>
    <rect x="0" y="0" width="27" height="25.85" fill="#1E3A8A"/>
    <g fill="#FFFFFF">
      <circle cx="3.5" cy="3.2" r="1.05"/><circle cx="8.5" cy="3.2" r="1.05"/><circle cx="13.5" cy="3.2" r="1.05"/><circle cx="18.5" cy="3.2" r="1.05"/><circle cx="23.5" cy="3.2" r="1.05"/>
      <circle cx="6" cy="8.1" r="1.05"/><circle cx="11" cy="8.1" r="1.05"/><circle cx="16" cy="8.1" r="1.05"/><circle cx="21" cy="8.1" r="1.05"/>
      <circle cx="3.5" cy="13" r="1.05"/><circle cx="8.5" cy="13" r="1.05"/><circle cx="13.5" cy="13" r="1.05"/><circle cx="18.5" cy="13" r="1.05"/><circle cx="23.5" cy="13" r="1.05"/>
      <circle cx="6" cy="17.9" r="1.05"/><circle cx="11" cy="17.9" r="1.05"/><circle cx="16" cy="17.9" r="1.05"/><circle cx="21" cy="17.9" r="1.05"/>
      <circle cx="3.5" cy="22.7" r="1.05"/><circle cx="8.5" cy="22.7" r="1.05"/><circle cx="13.5" cy="22.7" r="1.05"/><circle cx="18.5" cy="22.7" r="1.05"/><circle cx="23.5" cy="22.7" r="1.05"/>
    </g>
  </svg>`,

  au: `<svg class="block h-full w-full" viewBox="0 0 64 48" aria-hidden="true" focusable="false">
    <rect width="64" height="48" fill="#012169"/>
    ${miniUnionJack()}
    <path d="${STAR_PATH}" transform="translate(16 36) scale(1.45)" fill="#FFFFFF"/>
    <path d="${STAR_PATH}" transform="translate(48 10) scale(1.0)" fill="#FFFFFF"/>
    <path d="${STAR_PATH}" transform="translate(55 19) scale(0.95)" fill="#FFFFFF"/>
    <path d="${STAR_PATH}" transform="translate(41 21) scale(0.95)" fill="#FFFFFF"/>
    <path d="${STAR_PATH}" transform="translate(48 37) scale(1.05)" fill="#FFFFFF"/>
    <circle cx="51.5" cy="28" r="1.3" fill="#FFFFFF"/>
  </svg>`,

  gb: `<svg class="block h-full w-full" viewBox="0 0 64 48" aria-hidden="true" focusable="false">
    <rect width="64" height="48" fill="#012169"/>
    <line x1="0" y1="0" x2="64" y2="48" stroke="#FFFFFF" stroke-width="9"/>
    <line x1="64" y1="0" x2="0" y2="48" stroke="#FFFFFF" stroke-width="9"/>
    <line x1="0" y1="0" x2="64" y2="48" stroke="#C8102E" stroke-width="3.6"/>
    <line x1="64" y1="0" x2="0" y2="48" stroke="#C8102E" stroke-width="3.6"/>
    <rect x="0" y="17" width="64" height="14" fill="#FFFFFF"/>
    <rect x="25" y="0" width="14" height="48" fill="#FFFFFF"/>
    <rect x="0" y="20" width="64" height="8" fill="#C8102E"/>
    <rect x="28" y="0" width="8" height="48" fill="#C8102E"/>
  </svg>`,

  ca: `<svg class="block h-full w-full" viewBox="0 0 64 48" aria-hidden="true" focusable="false">
    <rect width="64" height="48" fill="#FFFFFF"/>
    <rect x="0" y="0" width="16" height="48" fill="#D80621"/>
    <rect x="48" y="0" width="16" height="48" fill="#D80621"/>
    <path d="M32 9.5 L34.3 16 L38.4 14.5 L36.9 20.5 L41.9 18.7 L40.9 21.4 L44.3 22.6 L40.2 26.6 L41 29.1 L33.4 28.2 L33.4 38.5 L30.6 38.5 L30.6 28.2 L23 29.1 L23.8 26.6 L19.7 22.6 L23.1 21.4 L22.1 18.7 L27.1 20.5 L25.6 14.5 L29.7 16 Z" fill="#D80621"/>
  </svg>`,

  nz: `<svg class="block h-full w-full" viewBox="0 0 64 48" aria-hidden="true" focusable="false">
    <rect width="64" height="48" fill="#012169"/>
    ${miniUnionJack()}
    <path d="${STAR_PATH}" transform="translate(48 10) scale(1.0)" fill="#CC142B" stroke="#FFFFFF" stroke-width="1.1"/>
    <path d="${STAR_PATH}" transform="translate(55 19) scale(0.95)" fill="#CC142B" stroke="#FFFFFF" stroke-width="1.1"/>
    <path d="${STAR_PATH}" transform="translate(41 21) scale(0.95)" fill="#CC142B" stroke="#FFFFFF" stroke-width="1.1"/>
    <path d="${STAR_PATH}" transform="translate(48 37) scale(1.05)" fill="#CC142B" stroke="#FFFFFF" stroke-width="1.1"/>
  </svg>`,

  ie: `<svg class="block h-full w-full" viewBox="0 0 64 48" aria-hidden="true" focusable="false">
    <rect x="0" y="0" width="21.4" height="48" fill="#169B62"/>
    <rect x="21.4" y="0" width="21.2" height="48" fill="#FFFFFF"/>
    <rect x="42.6" y="0" width="21.4" height="48" fill="#FF883E"/>
  </svg>`,

  sg: `<svg class="block h-full w-full" viewBox="0 0 64 48" aria-hidden="true" focusable="false">
    <rect x="0" y="0" width="64" height="24" fill="#EF3340"/>
    <rect x="0" y="24" width="64" height="24" fill="#FFFFFF"/>
    <circle cx="16" cy="12" r="6.8" fill="#FFFFFF"/>
    <circle cx="19" cy="12" r="5.6" fill="#EF3340"/>
    <g fill="#FFFFFF">
      <circle cx="24" cy="7.5" r="1.2"/>
      <circle cx="28.3" cy="10.6" r="1.2"/>
      <circle cx="26.6" cy="15.6" r="1.2"/>
      <circle cx="21.4" cy="15.6" r="1.2"/>
      <circle cx="19.7" cy="10.6" r="1.2"/>
    </g>
  </svg>`,

  de: `<svg class="block h-full w-full" viewBox="0 0 64 48" aria-hidden="true" focusable="false">
    <rect x="0" y="0" width="64" height="16" fill="#111827"/>
    <rect x="0" y="16" width="64" height="16" fill="#DD0000"/>
    <rect x="0" y="32" width="64" height="16" fill="#FFCE00"/>
  </svg>`,

  nl: `<svg class="block h-full w-full" viewBox="0 0 64 48" aria-hidden="true" focusable="false">
    <rect x="0" y="0" width="64" height="16" fill="#AE1C28"/>
    <rect x="0" y="16" width="64" height="16" fill="#FFFFFF"/>
    <rect x="0" y="32" width="64" height="16" fill="#21468B"/>
  </svg>`,

  fr: `<svg class="block h-full w-full" viewBox="0 0 64 48" aria-hidden="true" focusable="false">
    <rect x="0" y="0" width="21.4" height="48" fill="#002395"/>
    <rect x="21.4" y="0" width="21.2" height="48" fill="#FFFFFF"/>
    <rect x="42.6" y="0" width="21.4" height="48" fill="#ED2939"/>
  </svg>`,

  hk: `<svg class="block h-full w-full" viewBox="0 0 64 48" aria-hidden="true" focusable="false">
    <rect width="64" height="48" fill="#DE2910"/>
    <g transform="translate(32 24) scale(0.82)">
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

  mt: `<svg class="block h-full w-full" viewBox="0 0 64 48" aria-hidden="true" focusable="false">
    <rect x="0" y="0" width="32" height="48" fill="#FFFFFF"/>
    <rect x="32" y="0" width="32" height="48" fill="#CF142B"/>
    <g transform="translate(10 10) scale(0.75)">
      <path d="M-3,-8 H3 V-3 H8 V3 H3 V8 H-3 V3 H-8 V-3 H-3 Z" fill="#CBD5E1" stroke="#CF142B" stroke-width="1.3"/>
      <circle cx="0" cy="0" r="2.2" fill="#94A3B8"/>
    </g>
  </svg>`,

  se: `<svg class="block h-full w-full" viewBox="0 0 64 48" aria-hidden="true" focusable="false">
    <rect width="64" height="48" fill="#006AA7"/>
    <path d="M22 0V48M0 24H64" stroke="#FECC00" stroke-width="9"/>
  </svg>`,

  no: `<svg class="block h-full w-full" viewBox="0 0 64 48" aria-hidden="true" focusable="false">
    <rect width="64" height="48" fill="#BA0C2F"/>
    <path d="M22 0V48M0 24H64" stroke="#FFFFFF" stroke-width="12"/>
    <path d="M22 0V48M0 24H64" stroke="#00205B" stroke-width="6"/>
  </svg>`,

  dk: `<svg class="block h-full w-full" viewBox="0 0 64 48" aria-hidden="true" focusable="false">
    <rect width="64" height="48" fill="#C60C30"/>
    <path d="M22 0V48M0 24H64" stroke="#FFFFFF" stroke-width="8.4"/>
  </svg>`,

  fi: `<svg class="block h-full w-full" viewBox="0 0 64 48" aria-hidden="true" focusable="false">
    <rect width="64" height="48" fill="#FFFFFF"/>
    <path d="M22 0V48M0 24H64" stroke="#003580" stroke-width="10"/>
  </svg>`,

  at: `<svg class="block h-full w-full" viewBox="0 0 64 48" aria-hidden="true" focusable="false">
    <rect x="0" y="0" width="64" height="16" fill="#ED2939"/>
    <rect x="0" y="16" width="64" height="16" fill="#FFFFFF"/>
    <rect x="0" y="32" width="64" height="16" fill="#ED2939"/>
  </svg>`,

  is: `<svg class="block h-full w-full" viewBox="0 0 64 48" aria-hidden="true" focusable="false">
    <rect width="64" height="48" fill="#02529C"/>
    <path d="M22 0V48M0 24H64" stroke="#FFFFFF" stroke-width="12"/>
    <path d="M22 0V48M0 24H64" stroke="#DC1E35" stroke-width="6"/>
  </svg>`,

  it: `<svg class="block h-full w-full" viewBox="0 0 64 48" aria-hidden="true" focusable="false">
    <rect x="0" y="0" width="21.4" height="48" fill="#009246"/>
    <rect x="21.4" y="0" width="21.2" height="48" fill="#FFFFFF"/>
    <rect x="42.6" y="0" width="21.4" height="48" fill="#CE2B37"/>
  </svg>`,

  pt: `<svg class="block h-full w-full" viewBox="0 0 64 48" aria-hidden="true" focusable="false">
    <rect x="0" y="0" width="25" height="48" fill="#046A38"/>
    <rect x="25" y="0" width="39" height="48" fill="#DA291C"/>
    <circle cx="25" cy="24" r="8.4" fill="#FFE900"/>
    <circle cx="25" cy="24" r="5.2" fill="#DA291C"/>
    <rect x="22.2" y="20.8" width="5.6" height="6.4" rx="1.2" fill="#FFFFFF"/>
  </svg>`,

  other: `<svg class="block h-full w-full" viewBox="0 0 64 48" aria-hidden="true" focusable="false">
    <rect width="64" height="48" fill="#0284C7"/>
    <circle cx="32" cy="24" r="16" fill="#0EA5E9" stroke="rgba(255,255,255,0.45)" stroke-width="1.4"/>
    <path d="M21 18 C24 14 29 13 30 17 C31 20 27 22 27 26 C27 29 30 31 28 35 C23 34 20 27 21 18 Z" fill="#10B981"/>
    <path d="M35 14 C39 14 44 17 44 22 C44 26 41 27 40 30 C39 33 36 35 34 33 C32 31 35 27 34 23 C33 19 32 15 35 14 Z" fill="#34D399"/>
    <ellipse cx="32" cy="24" rx="7.5" ry="16" fill="none" stroke="rgba(255,255,255,0.45)" stroke-width="1.2"/>
    <line x1="16" y1="24" x2="48" y2="24" stroke="rgba(255,255,255,0.45)" stroke-width="1.2"/>
  </svg>`,
};

export function getFlagSvg(input: string | null | undefined): string {
  return FLAG_SVGS[resolveFlagCode(input)];
}
