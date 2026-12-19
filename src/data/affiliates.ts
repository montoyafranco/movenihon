export type AffiliateCategory = 'insurance' | 'esim' | 'housing' | 'money' | 'schools' | 'work';

export interface AffiliatePartner {
  id: string;
  slug: string;
  category: AffiliateCategory;
  label: string;
  partner: string;
  url: string;
  active: boolean;
  is_affiliate: boolean;
  disclosure: string;
  visaNote?: string;
  tagline: string;
  street_note: string;
}

export const AFFILIATE_REL = 'sponsored noopener noreferrer';

const DEFAULT_DISCLOSURE =
  'Independent editorial guide — some partner links may earn a commission at no extra cost to you. Partner relationships never alter visa eligibility logic or calculator math.';

export const AFFILIATES: AffiliatePartner[] = [
  {
    id: 'wise',
    slug: 'wise',
    category: 'money',
    label: 'Money & FX',
    partner: 'Wise',
    url: 'https://wise.com/',
    active: true,
    is_affiliate: false,
    disclosure: DEFAULT_DISCLOSURE,
    visaNote:
      'Works before arrival across all visas, but does not replace a domestic Japanese bank account for local payroll or autopay.',
    tagline:
      'Multi-currency JPY account & low-spread transfers for tuition, move-in fees, and initial rent.',
    street_note:
      'Pro: Mid-market FX rate with clear fees when wiring school tuition or sharehouse deposits from abroad. Con: Not a Japanese domestic bank account—most part-time employers and utility autopay still require a local bank like Yucho or Sony Bank.',
  },
  {
    id: 'mobal',
    slug: 'mobal',
    category: 'esim',
    label: 'Japan SIM / eSIM',
    partner: 'Mobal',
    url: 'https://www.mobal.com/japan-sim-card/',
    active: true,
    is_affiliate: false,
    disclosure: DEFAULT_DISCLOSURE,
    visaNote:
      'Helpful for Working Holiday and Student Visa arrivals needing a 070/080/090 number; Digital Nomads without a Residence Card can stick to data-only eSIMs.',
    tagline: 'Japanese voice + data SIM with an active 070/080/090 number before you land.',
    street_note:
      'Pro: Gives you an authentic Japanese voice number before you clear customs—which banks, ward forms, and job applications ask for immediately. Con: Per-GB data costs more than domestic carriers, so skip heavy data tiers or switch to an MVNO like IIJmio once settled.',
  },
  {
    id: 'sakura-mobile',
    slug: 'sakura-mobile',
    category: 'esim',
    label: 'Japan SIM / eSIM',
    partner: 'Sakura Mobile',
    url: 'https://www.sakuramobile.jp/',
    active: true,
    is_affiliate: false,
    disclosure: DEFAULT_DISCLOSURE,
    visaNote:
      'Bridges Day 1 to Month 3 for Working Holiday and Student Visa holders before local MVNO billing is available.',
    tagline: 'English-supported long-term voice/data SIM and airport pickup across major Japanese hubs.',
    street_note:
      'Pro: Straightforward English onboarding and reliable airport pickup at Narita, Haneda, or Kansai without a Japanese bank card. Con: Monthly pricing runs higher per GB than local Japanese MVNOs once you hold a Residence Card and local payment method.',
  },
  {
    id: 'oakhouse',
    slug: 'oakhouse',
    category: 'housing',
    label: 'Landing Housing',
    partner: 'Oakhouse',
    url: 'https://www.oakhouse.jp/eng/',
    active: true,
    is_affiliate: false,
    disclosure: DEFAULT_DISCLOSURE,
    visaNote:
      'Confirm resident registration (Juminhyo) eligibility in writing before paying any deposit for Working Holiday or Student Visa stays.',
    tagline:
      'Large Tokyo sharehouses & social residences bookable online from overseas without a guarantor.',
    street_note:
      'Pro: Skips Japanese guarantors and key money (reikin) with utilities bundled, making remote booking straightforward. Con: Central Tokyo private rooms sell out quickly ahead of April and October intakes, and social residences can feel noisy if you want total quiet.',
  },
  {
    id: 'sakura-house',
    slug: 'sakura-house',
    category: 'housing',
    label: 'Landing Housing',
    partner: 'Sakura House',
    url: 'https://www.sakura-house.com/',
    active: true,
    is_affiliate: false,
    disclosure: DEFAULT_DISCLOSURE,
    visaNote:
      'Confirm resident registration (Juminhyo) eligibility if staying >3 months on Working Holiday or Student Visa.',
    tagline: 'Foreigner-friendly Tokyo monthly rooms, sharehouses, and compact studios.',
    street_note:
      'Pro: Low barrier for first-month landings with English contracts and flexible month-to-month extensions while you house-hunt. Con: Building age and soundproofing vary widely—always inspect exact room photos and walking distance to the nearest station.',
  },
  {
    id: 'gg-house',
    slug: 'gg-house',
    category: 'housing',
    label: 'Landing Housing',
    partner: 'GG House',
    url: 'https://gghouse.co.jp/en/',
    active: true,
    is_affiliate: false,
    disclosure: DEFAULT_DISCLOSURE,
    visaNote:
      'Best suited for budget Working Holiday or Student Visa arrivals commuting along outer 23-ward lines.',
    tagline: 'Budget-tier furnished private rooms along Tokyo commuter lines.',
    street_note:
      'Pro: One of the lowest upfront move-in costs in Tokyo for a lockable private room on outer 23-ward lines like Adachi or Nerima. Con: Compact floor plans (often 7–9 m²) and strict shared-kitchen rules make it less ideal for remote workers staying indoors all day.',
  },
  {
    id: 'safetywing',
    slug: 'safetywing',
    category: 'insurance',
    label: 'Travel Medical',
    partner: 'SafetyWing',
    url: 'https://safetywing.com/nomad-insurance',
    active: true,
    is_affiliate: false,
    disclosure: DEFAULT_DISCLOSURE,
    visaNote:
      'Does NOT replace mandatory NHI for >3-month residents. Digital Nomad applicants must verify the ¥10,000,000+ treatment coverage certificate wording.',
    tagline: 'Flexible subscription travel medical coverage for transit, flight delays, and landing weeks.',
    street_note:
      'Pro: Covers your flight and the uninsured gap before you complete ward registration in Japan. Con: Does NOT replace legally mandatory National Health Insurance (NHI) for >3-month residents, and Digital Nomad applicants must verify the ¥10M+ coverage certificate wording carefully.',
  },
  {
    id: 'uber-eats-jp',
    slug: 'uber-eats-jp',
    category: 'work',
    label: 'Work & Delivery',
    partner: 'Uber Eats Japan',
    url: '',
    active: false,
    is_affiliate: true,
    disclosure: DEFAULT_DISCLOSURE,
    visaNote:
      'Working Holiday and unrestricted work visas only (independent contractor / gyomu itaku). Student Visa blanket 28h permission generally applies to payroll baito only.',
    tagline:
      'Weekly-payout delivery platform in Tokyo and major Japanese cities for eligible independent-contractor visas.',
    street_note:
      'Pro: Weekly payouts starting Week 1 without Japanese job interviews once Zairyu Card, 070/080/090 phone, and Yucho Bank furikomi details are verified. Con: Requires an in-person Partner Center check, strict katakana matching, and is generally unavailable under Student Visa 28h blanket permission.',
  },
];

export function getAffiliate(id: string): AffiliatePartner | undefined {
  return AFFILIATES.find((partner) => partner.id === id);
}

export function getAffiliateHref(id: string): string | null {
  const partner = getAffiliate(id);
  if (!partner || !partner.active || !partner.url || partner.url.trim() === '') {
    return null;
  }
  return partner.url.trim();
}
