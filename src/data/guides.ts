export type GuideCategory =
  | 'Visas & Schools'
  | 'Money & Budgeting'
  | 'Day-1 Logistics'
  | 'Housing'
  | 'Work & Taxes'
  | 'Living & Leaving';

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
  {
    slug: 'first-14-days-in-japan',
    title: 'Your First 14 Days in Japan: Airport Zairyu Card to Yucho Bank Account',
    shortTitle: 'First 14 Days in Japan',
    category: 'Day-1 Logistics',
    readTime: '8 min read',
    summary:
      'The exact legal dependency sequence after landing: airport Residence Card and 28h stamp, 070/080/090 phone activation, 14-day ward office registration, My Number, NHI, and opening Japan Post Bank without getting bounced.',
    datePublished: '2026-12-19',
    dateModified: '2026-12-19',
    featured: true,
    relatedPartners: ['mobal', 'wise', 'safetywing'],
  },
  {
    slug: 'working-in-japan-2027-wh-vs-student',
    title: 'Working in Japan 2027: Working Holiday vs. Student Visa 28h Cap & Taxes',
    shortTitle: 'Working in Japan (WH vs Student)',
    category: 'Work & Taxes',
    readTime: '8 min read',
    summary:
      'Legal work rules compared side by side—Working Holiday vs. Student Visa 28h/week cap vs. Digital Nomad—plus real 2027 Tokyo hourly wages, 20.42% withholding, and Year-2 Juminzei math.',
    datePublished: '2026-12-19',
    dateModified: '2026-12-19',
    featured: true,
    relatedPartners: ['wise'],
  },
  {
    slug: 'transit-daily-life-and-leaving-japan',
    title: 'Transit, Daily Life & Leaving Japan Cleanly (2027 Checklist)',
    shortTitle: 'Transit, Daily Life & Leaving',
    category: 'Living & Leaving',
    readTime: '8 min read',
    summary:
      'Suica/PASMO and commuter passes, Tokyo supermarket strategy, mandatory bicycle liability insurance, address updates, and the clean exit checklist—Tenshutsu-todoke, taxes, pension lump-sum withdrawal, and closing accounts.',
    datePublished: '2026-12-19',
    dateModified: '2026-12-19',
    featured: true,
    relatedPartners: ['wise'],
  },
  {
    slug: 'uber-eats-japan-2027',
    title: 'Uber Eats Japan 2027: Week-1 Approval, Yucho Katakana & Street Strategy',
    shortTitle: 'Uber Eats Japan 2027',
    category: 'Work & Taxes',
    readTime: '9 min read',
    summary:
      'Anti-rejection onboarding for eligible Working Holiday riders: Zairyu Card back stamp, Japan Post Bank (Yucho) Furikomi conversion, mandatory Partner Center check, e-bike + Jitensha Hoken, and Quest stacking.',
    datePublished: '2026-12-19',
    dateModified: '2026-12-19',
    featured: true,
    relatedPartners: ['uber-eats-jp', 'wise'],
  },
  {
    slug: 'japan-taxes-juminzei-pension',
    title: 'Japan Taxes, 20.42% Withholding, Juminzei & Pension Guide (2027)',
    shortTitle: 'Taxes, Juminzei & Pension',
    category: 'Work & Taxes',
    readTime: '9 min read',
    summary:
      'Understand the 20.42% non-resident withholding rate, Column Kō payroll reality, Kakutei Shinkoku for Uber Eats riders, calm Year-2 Juminzei math, Furusato Nozei, Menjo exemption, and pension lump-sum refunds.',
    datePublished: '2026-12-19',
    dateModified: '2026-12-19',
    featured: true,
    relatedPartners: ['wise'],
  },
  {
    slug: 'cheap-living-tokyo-street-hacks',
    title: 'Cheap Living in Tokyo 2027: Waribiki, Saizeriya, Utahiroba & Budget Wards',
    shortTitle: 'Cheap Living Tokyo Hacks',
    category: 'Living & Leaving',
    readTime: '8 min read',
    summary:
      'Real street tactics to cut daily Tokyo spend by up to 70%: supermarket waribiki hours, Gyomu Super & OK Store, Saizeriya combos, Utahiroba mochikomi karaoke, second-hand shopping, and affordable outer wards.',
    datePublished: '2026-12-19',
    dateModified: '2026-12-19',
    featured: true,
    relatedPartners: ['wise', 'gg-house'],
  },
  {
    slug: 'tax-free-shopping-japan-2027',
    title: 'Japan Tax-Free Shopping Reform (2026–2027): Airport Refunds & Resident Tips',
    shortTitle: 'Tax-Free Shopping 2027',
    category: 'Living & Leaving',
    readTime: '6 min read',
    summary:
      'Why Working Holiday and Student residents do not qualify for Tax-Free, how the November 2026 airport refund system works before checked bags, and the best resident discounts at Bic Camera, Donki, and 2nd STREET.',
    datePublished: '2026-12-19',
    dateModified: '2026-12-19',
    featured: true,
    relatedPartners: ['wise'],
  },
  {
    slug: 'best-cities-japan-working-holiday-2027',
    title: 'Best Cities for Japan Working Holiday 2027: Rent, Wages & Resort Baito',
    shortTitle: 'Best Cities Japan WH 2027',
    category: 'Housing',
    readTime: '8 min read',
    summary:
      'Side-by-side 2027 comparison of outer Tokyo wards, Osaka, Fukuoka, Sapporo, and winter ski Resort Baito (Niseko, Hakuba, Furano)—real sharehouse rents, hourly wages, seasonal bills, and split-year strategy.',
    datePublished: '2026-12-19',
    dateModified: '2026-12-19',
    featured: true,
    relatedPartners: ['oakhouse', 'gg-house', 'wise'],
  },
];
