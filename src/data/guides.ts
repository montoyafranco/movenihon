export type GuideCategory =
  | 'Money & Budgeting'
  | 'Visas & Schools'
  | 'Housing'
  | 'Day-1 Logistics';

export interface GuideMeta {
  slug: string;
  title: string;
  shortTitle: string;
  category: GuideCategory;
  readTime: string;
  summary: string;
  datePublished: string;
  dateModified: string;
  featured: boolean;
  relatedPartners: string[];
}

export const GUIDES: GuideMeta[] = [
  {
    slug: 'tokyo-cost-of-living-2027',
    title: 'Real 2027 Tokyo Cost of Living: Ward Rents, Tax Spikes & Honest Tiers',
    shortTitle: '2027 Tokyo Cost of Living',
    category: 'Money & Budgeting',
    readTime: '7 min read',
    summary:
      'What a single resident actually spends per month in Tokyo in 2027 across Budget, Balanced, and Comfortable tiers—including outer-ward rent reality and Year-2 residence tax.',
    datePublished: '2026-12-15',
    dateModified: '2026-12-15',
    featured: true,
    relatedPartners: ['wise', 'oakhouse', 'gg-house'],
  },
  {
    slug: 'japan-language-schools-without-agency-bias',
    title: 'Japanese Language Schools & Student Visa Without Agency Bias (2027)',
    shortTitle: 'Language Schools Without Bias',
    category: 'Visas & Schools',
    readTime: '8 min read',
    summary:
      'How "free" school placement agencies get paid, real 6- and 12-month Tokyo tuition numbers, Jan/Apr/Jul/Oct COE deadlines, and the strict 28h/week work cap.',
    datePublished: '2026-12-15',
    dateModified: '2026-12-15',
    featured: true,
    relatedPartners: ['wise', 'oakhouse'],
  },
  {
    slug: 'tokyo-sharehouses-vs-apartments',
    title: 'Tokyo Sharehouses vs. Apartments: Avoiding the 5x Move-In Trap',
    shortTitle: 'Sharehouses vs. Apartments',
    category: 'Housing',
    readTime: '7 min read',
    summary:
      'Why standard Tokyo leases demand 4–6 months of upfront fees—key money, guarantor firms, and furniture—versus sharehouses, and when paying for a private apartment makes sense.',
    datePublished: '2026-12-15',
    dateModified: '2026-12-15',
    featured: true,
    relatedPartners: ['oakhouse', 'sakura-house', 'gg-house'],
  },
  {
    slug: 'japan-sim-esim-phone-number',
    title: 'Japanese Phone Number (070/080/090) vs. Travel eSIM for Residents',
    shortTitle: 'Japan Phone Number vs. eSIM',
    category: 'Day-1 Logistics',
    readTime: '6 min read',
    summary:
      'Why tourist data-only eSIMs break down in Week 1 for bank accounts, SMS verification, and part-time jobs, plus honest tradeoffs between arrival voice SIMs and domestic MVNOs.',
    datePublished: '2026-12-15',
    dateModified: '2026-12-15',
    featured: true,
    relatedPartners: ['mobal', 'sakura-mobile'],
  },
  {
    slug: 'banking-wise-money-japan',
    title: 'Money, Wise & Opening a Japanese Bank Account (2027 Sequence)',
    shortTitle: 'Banking & Wise in Japan',
    category: 'Money & Budgeting',
    readTime: '7 min read',
    summary:
      'The exact Day-1 to Week-2 admin order—Residence Card, ward registration, and Japanese phone number—plus the 6-month megabank rule vs. Japan Post Bank and Wise.',
    datePublished: '2026-12-15',
    dateModified: '2026-12-15',
    featured: true,
    relatedPartners: ['wise'],
  },
  {
    slug: 'japan-health-travel-insurance',
    title: 'Japan Health Insurance (NHI) vs. Travel Medical Coverage (2027)',
    shortTitle: 'Japan Health & Travel Insurance',
    category: 'Day-1 Logistics',
    readTime: '6 min read',
    summary:
      'How mandatory National Health Insurance (70% coverage) works for >3-month residents, why Year-1 premiums stay low, and where travel medical plans fit without replacing NHI.',
    datePublished: '2026-12-15',
    dateModified: '2026-12-15',
    featured: true,
    relatedPartners: ['safetywing'],
  },
];
