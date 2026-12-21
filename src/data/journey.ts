import { GUIDES, type GuideMeta } from './guides.ts';
import { STAGE_THEMES, getStageTheme } from '../lib/stage-themes.ts';

export { STAGE_THEMES, getStageTheme };

export interface JourneyToolLink {
  href: string;
  label: string;
}

export interface JourneyStage {
  stage: 1 | 2 | 3 | 4 | 5;
  id: string;
  title: string;
  shortTitle: string;
  tagline: string;
  accentColor: 'rose' | 'emerald' | 'sky' | 'teal' | 'orange';
  tools: JourneyToolLink[];
  guideSlugs: string[];
}

export const JOURNEY_STAGES: JourneyStage[] = [
  {
    stage: 1,
    id: 'stage-1',
    title: 'Eligibility & Visas',
    shortTitle: 'Eligibility & Visas',
    tagline:
      'Confirm your passport route first—Working Holiday, Student Visa COE, or Digital Nomad—and understand real school costs with zero agency bias.',
    accentColor: 'rose',
    tools: [
      { href: '/visa-checker', label: 'Visa Checker' },
      { href: '/itinerary-builder', label: 'Itinerary Builder' },
      { href: '/countries', label: 'All Country Playbooks' },
    ],
    guideSlugs: ['japan-language-schools-without-agency-bias'],
  },
  {
    stage: 2,
    id: 'stage-2',
    title: 'Money & Pre-Departure',
    shortTitle: 'Money & Pre-Departure',
    tagline:
      'Build your real 4-bucket Tokyo launch budget, separate embassy liquidity from expenses, and cover your flight gap before NHI begins.',
    accentColor: 'emerald',
    tools: [{ href: '/tokyo-budget-calculator', label: '2027 Budget Calculator' }],
    guideSlugs: ['tokyo-cost-of-living-2027', 'japan-health-travel-insurance'],
  },
  {
    stage: 3,
    id: 'stage-3',
    title: 'Landing & First 14 Days',
    shortTitle: 'First 14 Days',
    tagline:
      'Execute the exact airport-to-ward-office dependency order so you leave Week 2 with your Zairyu Card, registered address, My Number, NHI, and bank.',
    accentColor: 'sky',
    tools: [],
    guideSlugs: ['first-14-days-in-japan'],
  },
  {
    stage: 4,
    id: 'stage-4',
    title: 'Housing, Daily Life & Banking',
    shortTitle: 'Housing & Daily Life',
    tagline:
      'Choose your landing city or ward, avoid the 5× apartment move-in trap, cut daily Tokyo spend with local supermarkets and waribiki hours, lock a 070/080/090 voice number, and open Yucho Bank.',
    accentColor: 'teal',
    tools: [],
    guideSlugs: [
      'best-cities-japan-working-holiday-2027',
      'tokyo-sharehouses-vs-apartments',
      'cheap-living-tokyo-street-hacks',
      'japan-sim-esim-phone-number',
      'banking-wise-money-japan',
    ],
  },
  {
    stage: 5,
    id: 'stage-5',
    title: 'Work, Taxes & Exit',
    shortTitle: 'Work, Taxes & Exit',
    tagline:
      'Navigate WH vs. Student 28h/week work legality, Uber Eats onboarding, 20.42% withholding, Year-2 Juminzei, Tax-Free rules, transit, and leaving Japan cleanly.',
    accentColor: 'orange',
    tools: [],
    guideSlugs: [
      'working-in-japan-2027-wh-vs-student',
      'uber-eats-japan-2027',
      'japan-taxes-juminzei-pension',
      'tax-free-shopping-japan-2027',
      'transit-daily-life-and-leaving-japan',
    ],
  },
];

export const JOURNEY_GUIDE_ORDER: string[] = JOURNEY_STAGES.flatMap((s) => s.guideSlugs);

export function getStageForGuide(slug: string): JourneyStage | undefined {
  return JOURNEY_STAGES.find((stage) => stage.guideSlugs.includes(slug));
}

export function getGuidesForStage(stage: JourneyStage): GuideMeta[] {
  return stage.guideSlugs
    .map((slug) => GUIDES.find((g) => g.slug === slug))
    .filter((g): g is GuideMeta => Boolean(g));
}

export function getAdjacentJourneyGuides(currentSlug: string): {
  currentStage: JourneyStage | undefined;
  orderIndex: number;
  totalGuides: number;
  prevGuide: GuideMeta | null;
  prevStage: JourneyStage | undefined;
  nextGuide: GuideMeta | null;
  nextStage: JourneyStage | undefined;
} {
  const idx = JOURNEY_GUIDE_ORDER.indexOf(currentSlug);
  const prevSlug = idx > 0 ? JOURNEY_GUIDE_ORDER[idx - 1] : null;
  const nextSlug =
    idx >= 0 && idx < JOURNEY_GUIDE_ORDER.length - 1 ? JOURNEY_GUIDE_ORDER[idx + 1] : null;

  const prevGuide = prevSlug ? GUIDES.find((g) => g.slug === prevSlug) ?? null : null;
  const nextGuide = nextSlug ? GUIDES.find((g) => g.slug === nextSlug) ?? null : null;

  return {
    currentStage: getStageForGuide(currentSlug),
    orderIndex: idx,
    totalGuides: JOURNEY_GUIDE_ORDER.length,
    prevGuide,
    prevStage: prevGuide ? getStageForGuide(prevGuide.slug) : undefined,
    nextGuide,
    nextStage: nextGuide ? getStageForGuide(nextGuide.slug) : undefined,
  };
}
