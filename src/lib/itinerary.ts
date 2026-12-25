import type { PassportRecord } from './calculators.ts';

export type RegionId =
  | 'tokyo'
  | 'osaka-kyoto'
  | 'niseko-hokkaido'
  | 'hakuba-nagano'
  | 'fukuoka-kyushu'
  | 'okinawa'
  | 'sapporo'
  | 'hiroshima-setouchi'
  | 'custom';

export type SeasonKey = 'spring' | 'summer' | 'autumn' | 'winter';

export type PresetId = 'classic-4-season' | 'tokyo-kansai-kyushu' | 'city-budget-base';

export interface RegionDefinition {
  id: RegionId;
  label: string;
  shortLabel: string;
  seasonalActivities: Record<SeasonKey, string>;
  defaultAccommodation: string;
  defaultIncidentalWork: string;
  defaultEstimatedCostJpy: number;
  defaultExpectedPayJpy: number;
}

export interface ItineraryStop {
  id: string;
  regionId: RegionId;
  customRegion?: string;
  months: number;
  activities: string;
  accommodation: string;
  workPlan: string;
  estimatedCostJpy?: string;
  expectedPayJpy?: string;
}

export interface ItineraryPreset {
  id: PresetId;
  label: string;
  summary: string;
  recommendedStartMonthIndex: number; // 1..12
  stops: ItineraryStop[];
}

export interface VagueRule {
  id: string;
  pattern: string;
  flags: string;
  label: string;
  reason: string;
  suggestion: string;
}

export interface VagueTermMatch {
  ruleId: string;
  term: string;
  label: string;
  reason: string;
  suggestion: string;
}

export interface VagueCheckResult {
  hasWarnings: boolean;
  matches: VagueTermMatch[];
}

export interface EmbassyItineraryProfile {
  passportSlug: string;
  passportName: string;
  passportShortName: string;
  authorityName: string;
  whEligible: boolean;
  requiresBudgetColumns: boolean;
  formTitle: string;
  documentSubtitle: string;
  noticeTone: 'wh' | 'france' | 'non-wh';
  noticeTitle: string;
  noticeBody: string;
}

export interface StartMonthOption {
  value: string; // YYYY-MM
  label: string; // e.g. "Apr 2027"
  year: number;
  month: number; // 1..12
  season: SeasonKey;
}

export interface ResolvedStopRow {
  index: number;
  stop: ItineraryStop;
  regionLabel: string;
  startYear: number;
  startMonth: number;
  endYear: number;
  endMonth: number;
  periodLabel: string;
  monthRangeLabel: string;
  season: SeasonKey;
  hasWork: boolean;
  warnings: VagueTermMatch[];
}

export interface ChronologicalSchedule {
  rows: ResolvedStopRow[];
  totalMonths: number;
  exceedsTwelveMonths: boolean;
  workMonths: number;
  holidayOnlyMonths: number;
  workSharePercent: number;
  totalWarnings: number;
}

export const MAX_ITINERARY_MONTHS = 12;

export const MONTH_NAMES_SHORT = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
] as const;

export const SEASON_LABELS: Record<SeasonKey, string> = {
  spring: 'Spring',
  summer: 'Summer',
  autumn: 'Autumn',
  winter: 'Winter',
};

export const REGION_CATALOG: readonly RegionDefinition[] = [
  {
    id: 'tokyo',
    label: 'Tokyo',
    shortLabel: 'Tokyo',
    seasonalActivities: {
      spring:
        'Explore Yanaka and Shimokitazawa neighborhoods, visit Meiji Shrine and Ueno Park for hanami blossoms, take day trips to Kamakura and Kawagoe, and attend local ward language-exchange meetups.',
      summer:
        'Visit Sumida River fireworks festivals, tour Tsukiji outer market and Tokyo National Museum, hike Mount Takao, and take coastal weekend trips to Enoshima and Izu Peninsula.',
      autumn:
        'Walk ginkgo avenues in Meiji Jingu Gaien and Rikugien Gardens for autumn foliage, visit Asakusa Senso-ji and Nezu Museum, and take day trips to Nikko shrines and Mount Mitake.',
      winter:
        'Experience Hatsumode shrine visits at Meiji Jingu, explore art museums in Roppongi and Kiyosumi-Shirakawa, attend winter illuminations, and take weekend onsen trips to Hakone.',
    },
    defaultAccommodation: 'Guarantor-free sharehouse in East or West Tokyo (e.g. Adachi, Nakano, or Suginami ward)',
    defaultIncidentalWork: 'Light part-time cafe or hospitality shifts (15-20h/wk) to supplement living expenses',
    defaultEstimatedCostJpy: 165000,
    defaultExpectedPayJpy: 95000,
  },
  {
    id: 'osaka-kyoto',
    label: 'Osaka & Kyoto',
    shortLabel: 'Osaka & Kyoto',
    seasonalActivities: {
      spring:
        'Visit Fushimi Inari, Arashiyama bamboo grove, and Philosopher Path during cherry blossom season; explore Osaka Castle grounds, Kuromon Market, and take day trips to Nara Park and Uji tea houses.',
      summer:
        'Attend Kyoto Gion Matsuri and Osaka Tenjin Matsuri, hike Kurama to Kibune mountain trail, sample street food in Shinsekai, and take day trips to Kobe harbor and Himeji Castle.',
      autumn:
        'View autumn foliage at Tofuku-ji, Kiyomizu-dera, and Minoo Park waterfalls; join a traditional ceramics workshop in Higashiyama; visit Nara Todai-ji and Koyasan temple lodgings.',
      winter:
        'Explore quieter Kyoto Zen gardens at Ryoan-ji and Daitoku-ji, warm up in Arima Onsen near Kobe, sample winter nabe dishes in Dotonbori, and take day trips to Lake Biwa.',
    },
    defaultAccommodation: 'Monthly sharehouse or guesthouse near Tennoji, Namba, or central Kyoto',
    defaultIncidentalWork: 'Optional hostel front-desk or restaurant support (few days/wk) if extra funds are needed',
    defaultEstimatedCostJpy: 145000,
    defaultExpectedPayJpy: 75000,
  },
  {
    id: 'niseko-hokkaido',
    label: 'Niseko / Hokkaido',
    shortLabel: 'Niseko / Hokkaido',
    seasonalActivities: {
      spring:
        'Drive the Shakotan coastal peninsula, visit late-blooming cherry blossoms in Matsumae and Otaru canal, soak in local sulfur onsen, and explore Yoichi orchards.',
      summer:
        'Hike Mount Yotei and Daisetsuzan National Park, cycle through Furano lavender fields and Biei rolling hills, kayak on Lake Toya, and visit Noboribetsu geothermal valley.',
      autumn:
        'See early autumn koyo colors across Daisetsuzan and Jozankei Gorge, tour local dairy farms and seafood markets in Otaru, and hike around Lake Shikotsu.',
      winter:
        'Ski and snowboard powder trails around Mount Annupuri and Hirafu, soak in outdoor rotenburo hot springs in Goshiki Onsen, and attend the Sapporo Snow Festival on days off.',
    },
    defaultAccommodation: 'Seasonal lodge, shared chalet, or resort staff dormitory in Kutchan / Hirafu',
    defaultIncidentalWork: 'Seasonal ski lodge reception, rental shop, or chalet hospitality to offset winter stay costs',
    defaultEstimatedCostJpy: 135000,
    defaultExpectedPayJpy: 130000,
  },
  {
    id: 'hakuba-nagano',
    label: 'Hakuba / Nagano',
    shortLabel: 'Hakuba / Nagano',
    seasonalActivities: {
      spring:
        'Walk the Tateyama Kurobe Alpine snow corridor, visit Matsumoto Castle during sakura season, explore Nagano Zenko-ji Temple, and hike Kamikochi valley trails.',
      summer:
        'Trek Happo-One ridge and the Northern Japan Alps, cycle around Azumino wasabi farms, swim in Lake Aoki, and attend Nagano summer mountain festivals.',
      autumn:
        'Hike Tsugaike Nature Park and Kamikochi for peak alpine foliage, visit historic post towns along the Nakasendo trail (Magome to Tsumago), and taste Nagano soba and apples.',
      winter:
        'Ski and snowboard across Hakuba Valley resorts, visit Jigokudani Snow Monkey Park, explore Matsumoto historic merchant streets, and soak in Shibu Onsen.',
    },
    defaultAccommodation: 'Shared lodge or seasonal resort guesthouse in Hakuba Valley or Matsumoto',
    defaultIncidentalWork: 'Incidental winter lodge housekeeping or ski equipment shop support (part-time)',
    defaultEstimatedCostJpy: 130000,
    defaultExpectedPayJpy: 120000,
  },
  {
    id: 'fukuoka-kyushu',
    label: 'Fukuoka / Kyushu',
    shortLabel: 'Fukuoka / Kyushu',
    seasonalActivities: {
      spring:
        'Enjoy cherry blossoms at Maizuru Park and Dazaifu Tenmangu Shrine, sample yatai food stalls along Nakasu River, and explore Nagasaki historic harbor and Kumamoto Castle.',
      summer:
        'Attend Hakata Gion Yamakasa festival, explore Itoshima coastal beaches, take ferries to Nokonoshima Island, and hike the volcanic caldera of Mount Aso.',
      autumn:
        'Visit Yufuin and Beppu hot spring towns, hike Takachiho Gorge in Miyazaki, explore Kagoshima Sakurajima volcano views, and experience Kyushu pottery villages in Arita.',
      winter:
        'Relax in Kurokawa Onsen outdoor baths, explore Fukuoka museums and coastal cycling paths, taste Hakata winter motsunabe, and take regional rail trips across Oita and Saga.',
    },
    defaultAccommodation: 'Monthly guesthouse or sharehouse in Hakata, Tenjin, or Nishijin',
    defaultIncidentalWork: 'None planned (holiday-focused coastal & regional rail period using savings)',
    defaultEstimatedCostJpy: 125000,
    defaultExpectedPayJpy: 0,
  },
  {
    id: 'okinawa',
    label: 'Okinawa',
    shortLabel: 'Okinawa',
    seasonalActivities: {
      spring:
        'Snorkel clear reefs around Zamami and Kerama Islands, visit Shuri Castle restoration park and Naha Makishi Market, and learn about Ryukyu crafts in Yomitan pottery village.',
      summer:
        'Explore Ishigaki and Taketomi Islands, kayak through Yanbaru subtropical mangroves, attend local Eisa summer dance festivals, and visit Churaumi Aquarium.',
      autumn:
        'Cycle coastal roads in northern Okinawa, hike Mount Yonaha trails, sample traditional Okinawan cuisine in Naha, and visit historic Gusuku castle ruins.',
      winter:
        'Join whale-watching excursions near Kerama Islands, enjoy mild subtropical coastal walks, explore Ryukyu cultural museums, and see early January cherry blossoms in Nago.',
    },
    defaultAccommodation: 'Monthly guesthouse or coastal sharehouse in Naha or Chatan',
    defaultIncidentalWork: 'Optional part-time guesthouse or marine tour check-in help on busy weekends',
    defaultEstimatedCostJpy: 125000,
    defaultExpectedPayJpy: 60000,
  },
  {
    id: 'sapporo',
    label: 'Sapporo',
    shortLabel: 'Sapporo',
    seasonalActivities: {
      spring:
        'Stroll Odori Park Lilac Festival and Maruyama Park blossoms, visit Sapporo Beer Museum and Historic Village of Hokkaido, and take day trips to Otaru glass workshops.',
      summer:
        'Escape southern humidity with Odori summer beer gardens, hike Mount Moiwa and Teine, take weekend rail trips to Furano flower fields, Biei Blue Pond, and Shakotan coast.',
      autumn:
        'Explore Hokkaido University ginkgo avenues and Jozankei Onsen foliage, sample seasonal seafood at Nijo Market, and take scenic drives toward Lake Toya and Hakodate.',
      winter:
        'Experience the Sapporo Snow Festival and Otaru Snow Light Path, try local soup curry and ramen alleys in Susukino, and take day ski trips to Teine and Kokusai.',
    },
    defaultAccommodation: 'Furnished monthly apartment or sharehouse near Odori, Maruyama, or Sapporo Station',
    defaultIncidentalWork: 'None planned (summer cultural & outdoor exploration period)',
    defaultEstimatedCostJpy: 130000,
    defaultExpectedPayJpy: 0,
  },
  {
    id: 'hiroshima-setouchi',
    label: 'Hiroshima / Setouchi',
    shortLabel: 'Hiroshima / Setouchi',
    seasonalActivities: {
      spring:
        'Visit Hiroshima Peace Memorial Park and Miyajima Itsukushima Shrine, cycle the Shimanami Kaido island bridges, and explore Kurashiki Bikan historic canal quarter.',
      summer:
        'Island-hop Naoshima and Teshima contemporary art museums in the Seto Inland Sea, hike Mount Misen on Miyajima, and visit Onomichi hillside temples.',
      autumn:
        'View red maples at Momijidani Park on Miyajima and Mitaki-dera Temple, taste Hiroshima okonomiyaki and Setouchi citrus, and visit Matsuyama Dogo Onsen in Shikoku.',
      winter:
        'Sample peak winter Miyajima oysters, tour art museums across Naoshima and Okayama Korakuen Garden, and take quiet coastal train rides along the Seto Inland Sea.',
    },
    defaultAccommodation: 'Monthly guesthouse or sharehouse in central Hiroshima or Onomichi',
    defaultIncidentalWork: 'None planned (cultural & Seto Inland Sea cycling trip using savings)',
    defaultEstimatedCostJpy: 125000,
    defaultExpectedPayJpy: 0,
  },
  {
    id: 'custom',
    label: 'Custom Region / Route',
    shortLabel: 'Custom',
    seasonalActivities: {
      spring:
        'Visit named local shrines, regional history museums, seasonal markets, and hiking trails in the prefecture.',
      summer:
        'Attend local summer matsuri festivals, explore coastal or mountain national parks, and try regional cuisine.',
      autumn:
        'Walk autumn foliage trails, explore historic craft towns, and experience local harvest festivals and onsen.',
      winter:
        'Explore regional museums, winter hot springs, local winter food markets, and snow-season cultural events.',
    },
    defaultAccommodation: 'Local guesthouse, sharehouse, or weekly mansion',
    defaultIncidentalWork: 'None planned (travel and cultural exploration period)',
    defaultEstimatedCostJpy: 135000,
    defaultExpectedPayJpy: 0,
  },
];

export const REGION_MAP: ReadonlyMap<RegionId, RegionDefinition> = new Map(
  REGION_CATALOG.map((r) => [r.id, r]),
);

export const ITINERARY_PRESETS: readonly ItineraryPreset[] = [
  {
    id: 'classic-4-season',
    label: '4-Season Japan Loop',
    summary: 'Tokyo (3m) → Osaka & Kyoto (3m) → Sapporo Summer (3m) → Fukuoka & Kyushu (3m)',
    recommendedStartMonthIndex: 4, // April
    stops: [
      {
        id: 'classic-1',
        regionId: 'tokyo',
        months: 3,
        activities:
          'Complete ward registration and settle in East Tokyo; explore Yanaka, Shimokitazawa, Meiji Shrine, and Ueno Park blossoms; take weekend day trips to Kamakura, Kawagoe, and Mount Takao; join community Japanese conversation exchanges.',
        accommodation: 'Guarantor-free sharehouse in East or West Tokyo (Adachi / Nakano)',
        workPlan: 'None during first 6 weeks; optional light cafe shifts (15h/wk) in Month 3 to support rail trips',
        estimatedCostJpy: '165,000/mo',
        expectedPayJpy: '70,000/mo',
      },
      {
        id: 'classic-2',
        regionId: 'osaka-kyoto',
        months: 3,
        activities:
          'Explore Kyoto temples (Fushimi Inari, Arashiyama, Kurama-Kibune mountain hike), experience Osaka food culture in Kuromon and Shinsekai, attend Gion Matsuri, and take regional day trips to Nara Park, Uji tea houses, and Himeji Castle.',
        accommodation: 'Monthly guesthouse or sharehouse in Osaka (Tennoji / Namba)',
        workPlan: 'Optional part-time guesthouse desk help (2-3 shifts/wk) to offset Kansai accommodation',
        estimatedCostJpy: '145,000/mo',
        expectedPayJpy: '65,000/mo',
      },
      {
        id: 'classic-3',
        regionId: 'sapporo',
        months: 3,
        activities:
          'Escape southern summer humidity in Hokkaido; hike Mount Moiwa and Daisetsuzan National Park; cycle Furano flower fields and Biei hills; explore Otaru canal crafts, Noboribetsu geothermal valley, and early autumn foliage in Jozankei.',
        accommodation: 'Furnished monthly sharehouse near Odori Park, Sapporo',
        workPlan: 'None planned (holiday-focused nature and regional road/rail exploration from savings)',
        estimatedCostJpy: '130,000/mo',
        expectedPayJpy: '0',
      },
      {
        id: 'classic-4',
        regionId: 'fukuoka-kyushu',
        months: 3,
        activities:
          'Explore mild-winter Kyushu by regional rail: Fukuoka yatai stalls and Dazaifu Shrine, Beppu and Kurokawa outdoor hot springs, Nagasaki historic harbor, Kumamoto Castle, and coastal cycling in Itoshima before departing Japan.',
        accommodation: 'Monthly guesthouse or sharehouse near Hakata or Tenjin, Fukuoka',
        workPlan: 'None planned (final coastal and hot-spring cultural wrap-up using savings)',
        estimatedCostJpy: '125,000/mo',
        expectedPayJpy: '0',
      },
    ],
  },
  {
    id: 'tokyo-kansai-kyushu',
    label: 'Tokyo → Osaka/Kyoto → Fukuoka',
    summary: 'Tokyo (4m) → Osaka & Kyoto (3m) → Hiroshima & Setouchi (2m) → Fukuoka (3m)',
    recommendedStartMonthIndex: 4, // April
    stops: [
      {
        id: 'urban-1',
        regionId: 'tokyo',
        months: 4,
        activities:
          'Settle in an outer Tokyo ward for spring blossoms in Ueno and Meguro River; visit Meiji Shrine, Tokyo National Museum, and Kiyosumi-Shirakawa cafes; take day trips to Nikko, Hakone, Kamakura, and Mount Takao.',
        accommodation: 'Private room sharehouse in Adachi, Nerima, or Nakano, Tokyo',
        workPlan: 'Optional part-time cafe or hospitality shifts (15-20h/wk) to supplement living costs',
        estimatedCostJpy: '155,000/mo',
        expectedPayJpy: '85,000/mo',
      },
      {
        id: 'urban-2',
        regionId: 'osaka-kyoto',
        months: 3,
        activities:
          'Explore Kyoto historic districts, Arashiyama, and Kibune river dining; experience Osaka street markets and summer Tenjin Matsuri; take commuter rail day trips to Kobe harbor, Nara temples, and Koyasan mountain monasteries.',
        accommodation: 'Monthly sharehouse in Tennoji or central Osaka',
        workPlan: 'Optional part-time restaurant or hostel shifts (12-16h/wk) to offset Kansai rent',
        estimatedCostJpy: '140,000/mo',
        expectedPayJpy: '70,000/mo',
      },
      {
        id: 'urban-3',
        regionId: 'hiroshima-setouchi',
        months: 2,
        activities:
          'Visit Hiroshima Peace Memorial Park and Miyajima Itsukushima Shrine, cycle the Shimanami Kaido island bridges to Shikoku, explore Naoshima art islands, and walk Onomichi hillside temples.',
        accommodation: 'Monthly guesthouse in central Hiroshima or Onomichi',
        workPlan: 'None planned (dedicated Seto Inland Sea cycling and cultural period funded by savings)',
        estimatedCostJpy: '125,000/mo',
        expectedPayJpy: '0',
      },
      {
        id: 'urban-4',
        regionId: 'fukuoka-kyushu',
        months: 3,
        activities:
          'Explore Kyushu by regional train: Fukuoka Ohori Park and Dazaifu Shrine, Itoshima beaches, Mount Aso volcanic plateau, Beppu and Yufuin hot spring towns, Nagasaki harbor, and autumn foliage at Takachiho Gorge.',
        accommodation: 'Monthly guesthouse near Hakata or Tenjin, Fukuoka',
        workPlan: 'None planned (final coastal and hot-spring holiday loop before departure)',
        estimatedCostJpy: '125,000/mo',
        expectedPayJpy: '0',
      },
    ],
  },
  {
    id: 'city-budget-base',
    label: 'Tokyo Base + Regional Trips',
    summary: 'Tokyo Outer Ward (5m) → Kanto & Chubu Trips (2m) → Osaka (3m) → Kyushu (2m)',
    recommendedStartMonthIndex: 3, // March
    stops: [
      {
        id: 'city-1',
        regionId: 'tokyo',
        months: 5,
        activities:
          'Establish a low-cost East Tokyo base; visit Asakusa Senso-ji, Yanaka Ginza, Tokyo National Museum, and neighborhood shotengai markets; attend municipal ward Japanese classes and explore Tokyo Bay parks.',
        accommodation: 'Budget-friendly sharehouse in Adachi or Katsushika ward, Tokyo',
        workPlan: 'Part-time bakery, cafe, or logistics shifts (15-20h/wk) to supplement monthly living costs',
        estimatedCostJpy: '145,000/mo',
        expectedPayJpy: '95,000/mo',
      },
      {
        id: 'city-2',
        regionId: 'custom',
        customRegion: 'Kanto & Chubu Day Trips (Nikko, Kamakura, Hakone & Kawaguchiko)',
        months: 2,
        activities:
          'Use affordable regional rail passes from Kanto to visit Nikko Toshogu Shrine and Lake Chuzenji, Kamakura Great Buddha and coastal temples, Hakone volcanic valley, Mount Fuji Five Lakes, and Karuizawa cycling trails.',
        accommodation: 'Regional hostels and budget guesthouses across Kanto and Yamanashi',
        workPlan: 'None planned (dedicated multi-prefecture regional holiday period)',
        estimatedCostJpy: '140,000/mo',
        expectedPayJpy: '0',
      },
      {
        id: 'city-3',
        regionId: 'osaka-kyoto',
        months: 3,
        activities:
          'Base in affordable South Osaka to explore Kyoto historic districts, Nara deer park, Kobe Kitano neighborhood, and Himeji Castle; visit Osaka Castle Park, Sakai knife workshops, and Minoo waterfall trails.',
        accommodation: 'Budget sharehouse in Tennoji or Shin-Osaka',
        workPlan: 'Optional light hostel or restaurant shifts (12-16h/wk) to replenish savings',
        estimatedCostJpy: '135,000/mo',
        expectedPayJpy: '75,000/mo',
      },
      {
        id: 'city-4',
        regionId: 'fukuoka-kyushu',
        months: 2,
        activities:
          'Finish the year in lower-cost Kyushu: explore Fukuoka Ohori Park and Dazaifu, cycle Itoshima coast, soak in Beppu and Yufuin onsen, visit Kumamoto Castle and Nagasaki historic quarters, and enjoy local Kyushu food markets.',
        accommodation: 'Monthly guesthouse or sharehouse in Fukuoka',
        workPlan: 'None planned (low-cost cultural wrap-up before returning home)',
        estimatedCostJpy: '120,000/mo',
        expectedPayJpy: '0',
      },
    ],
  },
];

export const VAGUE_PHRASE_RULES: readonly VagueRule[] = [
  {
    id: 'sightseeing',
    pattern: '\\bsightseeing\\b',
    flags: 'i',
    label: 'Generic term: "sightseeing"',
    reason:
      'Japanese embassies frequently flag bare "sightseeing" entries as low-effort boilerplate that lacks genuine regional research.',
    suggestion:
      'Replace "sightseeing" with 2–3 named temples, districts, parks, museums, or seasonal festivals (e.g., "Meiji Shrine, Yanaka historic district, and Kamakura coastal temples").',
  },
  {
    id: 'vague-travel',
    pattern: '(?:^|[.,;\\n]\\s*)(?:just\\s+)?(?:travel|travelling|traveling)(?:\\s+(?:around(?:\\s+japan)?|in\\s+japan|japan|more|everywhere|locally))?(?:\\s*[.,;!?]|\\s*$)',
    flags: 'i',
    label: 'Too vague: bare "travel"',
    reason:
      'Writing only "travel" or "travel around Japan" gives consular officers no proof that you planned a realistic route or budget.',
    suggestion:
      'Name concrete destinations and activities (e.g., "explore Kyoto Arashiyama, hike Kurama trail, and visit Nara Park").',
  },
  {
    id: 'as-above',
    pattern: '\\b(?:as above|same as above|ditto|see above|same as previous)\\b',
    flags: 'i',
    label: 'Copy-paste shortcut: "as above"',
    reason:
      'Embassy checklists explicitly warn against writing "as above" or repeating identical filler across months—it can trigger rejection or a rewrite request.',
    suggestion:
      'Give each period distinct seasonal sights, neighborhoods, or regional day trips rather than referencing a previous row.',
  },
  {
    id: 'full-time-work',
    pattern: '\\b(?:work(?:ing)?\\s+full[-\\s]?time|full[-\\s]?time\\s+(?:work|job|employment|career)|career\\s+(?:move|relocation)|permanent(?:ly)?\\s+(?:move|relocat\\w*|live|stay))\\b',
    flags: 'i',
    label: 'Holiday-first conflict: "work full time" / permanent move',
    reason:
      'Under MOFA Working Holiday treaties, your primary purpose must be holiday and cultural exchange (80% holiday / 20% incidental work). Emphasizing full-time work or permanent migration is a leading rejection reason.',
    suggestion:
      'Reframe work strictly as optional, incidental part-time shifts to supplement travel expenses alongside concrete cultural and regional holiday activities.',
  },
  {
    id: 'fuzoku-ban',
    pattern: '\\b(?:nightclub|host\\s+club|hostess\\s+club|cabaret|pachinko|bar\\s+work|bartending\\s+at\\s+a\\s+bar)\\b',
    flags: 'i',
    label: 'Prohibited sector (Fuzoku ban)',
    reason:
      'Working Holiday holders are strictly banned under Japanese immigration law from working in bars, nightclubs, host/hostess clubs, cabarets, or pachinko/gambling venues (風俗営業).',
    suggestion:
      'Remove any bar/nightlife employment and replace with permitted incidental roles (e.g., cafe, hotel/hostel reception, ski resort, farm stay, or retail).',
  },
];

export function getSeasonForMonth(month1To12: number): SeasonKey {
  const m = ((Math.trunc(month1To12) - 1) % 12 + 12) % 12 + 1;
  if (m >= 3 && m <= 5) return 'spring';
  if (m >= 6 && m <= 8) return 'summer';
  if (m >= 9 && m <= 11) return 'autumn';
  return 'winter';
}

export function getDynamicStartMonths(
  referenceDate: Date = new Date(),
  count = 18,
): StartMonthOption[] {
  const safeCount = Math.max(1, Math.min(36, Math.trunc(count)));
  const baseYear = referenceDate.getFullYear();
  const baseMonthIndex = referenceDate.getMonth(); // 0..11
  const out: StartMonthOption[] = [];

  for (let i = 0; i < safeCount; i += 1) {
    const totalMonths = baseYear * 12 + baseMonthIndex + i;
    const year = Math.floor(totalMonths / 12);
    const monthIndex = totalMonths % 12;
    const month = monthIndex + 1;
    const value = `${year}-${String(month).padStart(2, '0')}`;
    const label = `${MONTH_NAMES_SHORT[monthIndex]} ${year}`;
    out.push({
      value,
      label,
      year,
      month,
      season: getSeasonForMonth(month),
    });
  }

  return out;
}

export function parseStartYearMonth(value: string): { year: number; month: number } {
  const match = /^(\d{4})-(\d{2})$/.exec((value || '').trim());
  if (!match) {
    return { year: 2027, month: 4 };
  }
  const year = Number(match[1]);
  const month = Number(match[2]);
  if (!Number.isFinite(year) || !Number.isFinite(month) || month < 1 || month > 12) {
    return { year: 2027, month: 4 };
  }
  return { year, month };
}

export function getRegionLabel(regionId: RegionId, customRegion?: string): string {
  if (regionId === 'custom') {
    const cleaned = (customRegion ?? '').trim();
    return cleaned.length > 0 ? cleaned : 'Custom Region';
  }
  return REGION_MAP.get(regionId)?.label ?? 'Japan';
}

export function getPresetById(id: PresetId): ItineraryPreset {
  const found = ITINERARY_PRESETS.find((p) => p.id === id) ?? ITINERARY_PRESETS[0];
  return {
    ...found,
    stops: found.stops.map((s) => ({ ...s })),
  };
}

export function detectVagueItineraryText(text: string): VagueCheckResult {
  const normalized = (text || '').trim();
  if (!normalized) {
    return { hasWarnings: false, matches: [] };
  }

  const matches: VagueTermMatch[] = [];
  for (const rule of VAGUE_PHRASE_RULES) {
    const rx = new RegExp(rule.pattern, rule.flags);
    const m = rx.exec(normalized);
    if (m) {
      matches.push({
        ruleId: rule.id,
        term: m[0].trim(),
        label: rule.label,
        reason: rule.reason,
        suggestion: rule.suggestion,
      });
    }
  }

  return {
    hasWarnings: matches.length > 0,
    matches,
  };
}

export function getEmbassyItineraryProfile(passport: PassportRecord | null): EmbassyItineraryProfile {
  if (!passport) {
    return {
      passportSlug: 'other',
      passportName: 'General Applicant',
      passportShortName: 'General',
      authorityName: 'your local Embassy or Consulate-General of Japan',
      whEligible: true,
      requiresBudgetColumns: false,
      formTitle: 'Outline of Intended Activities — Japan Working Holiday',
      documentSubtitle: '12-Month Holiday-First Plan (80% Travel & Culture / 20% Incidental Work)',
      noticeTone: 'wh',
      noticeTitle: 'Verify your embassy template before submitting',
      noticeBody:
        'Each Japanese diplomatic mission publishes its own Word/PDF template. Use this draft to organize concrete cities, seasons, and activities, then transcribe it into your local embassy form in your own words.',
    };
  }

  if (!passport.working_holiday.eligible) {
    return {
      passportSlug: passport.slug,
      passportName: passport.name,
      passportShortName: passport.shortName,
      authorityName: passport.application_channel.authority_name,
      whEligible: false,
      requiresBudgetColumns: false,
      formTitle: 'Personal Japan Study & Travel Itinerary Plan',
      documentSubtitle: `${passport.name} Passport — Personal Planning Draft (Does Not Replace Student COE)`,
      noticeTone: 'non-wh',
      noticeTitle: `No Working Holiday Treaty for ${passport.name} — Personal / Language School Planner Mode`,
      noticeBody: `${passport.name} does not have a Working Holiday agreement with Japan. Use this builder as a personal relocation or language-school study planner — it does NOT replace an official Certificate of Eligibility (COE) filed by an accredited Japanese language school, university, or employer.`,
    };
  }

  if (passport.slug === 'france') {
    return {
      passportSlug: passport.slug,
      passportName: passport.name,
      passportShortName: passport.shortName,
      authorityName: passport.application_channel.authority_name,
      whEligible: true,
      requiresBudgetColumns: true,
      formTitle: 'Programme de séjour / Outline of Intended Activities — Japan Working Holiday',
      documentSubtitle:
        'France Embassy Mode — Includes Estimated Costs (Dépenses) & Expected Pay (Revenus)',
      noticeTone: 'france',
      noticeTitle: 'France Embassy Mode Active: Estimated Costs & Expected Pay Columns Enabled',
      noticeBody:
        'The Embassy of Japan in France (Programme de séjour) asks applicants to outline estimated expenses and expected part-time income alongside places, activities, and housing. Both budget columns have been activated automatically below.',
    };
  }

  return {
    passportSlug: passport.slug,
    passportName: passport.name,
    passportShortName: passport.shortName,
    authorityName: passport.application_channel.authority_name,
    whEligible: true,
    requiresBudgetColumns: false,
    formTitle: 'Outline of Intended Activities — Japan Working Holiday',
    documentSubtitle: `${passport.name} Applicant Draft — 80% Holiday & Cultural Exchange / 20% Incidental Work`,
    noticeTone: 'wh',
    noticeTitle: `${passport.name} Working Holiday Format Ready`,
    noticeBody: `Draft concrete regional activities below, then transcribe them in your own words onto the official form issued by the ${passport.application_channel.authority_name}. Keep the plan visibly holiday-first and avoid generic filler.`,
  };
}

export function buildChronologicalSchedule(
  stops: readonly ItineraryStop[],
  startYearMonth: string,
): ChronologicalSchedule {
  const { year: baseYear, month: baseMonth } = parseStartYearMonth(startYearMonth);
  let cursorOffset = 0;
  let workMonths = 0;
  let holidayOnlyMonths = 0;
  let totalWarnings = 0;

  const rows: ResolvedStopRow[] = stops.map((stop, index) => {
    const duration = Math.max(1, Math.min(12, Math.trunc(Number(stop.months) || 1)));
    const startTotal = baseYear * 12 + (baseMonth - 1) + cursorOffset;
    const endTotal = startTotal + duration - 1;

    const startYear = Math.floor(startTotal / 12);
    const startMonth = (startTotal % 12) + 1;
    const endYear = Math.floor(endTotal / 12);
    const endMonth = (endTotal % 12) + 1;

    const startLabel = `${MONTH_NAMES_SHORT[startMonth - 1]} ${startYear}`;
    const endLabel = `${MONTH_NAMES_SHORT[endMonth - 1]} ${endYear}`;
    const periodLabel = duration === 1 ? startLabel : `${startLabel} – ${endLabel}`;

    const firstNum = cursorOffset + 1;
    const lastNum = cursorOffset + duration;
    const monthRangeLabel = duration === 1 ? `Month ${firstNum}` : `Months ${firstNum}–${lastNum}`;

    cursorOffset += duration;

    const workTrim = (stop.workPlan || '').trim();
    const hasWork =
      workTrim.length > 0 && !/^(none|no work|holiday only|n\/a|-)\b/i.test(workTrim);

    if (hasWork) {
      workMonths += duration;
    } else {
      holidayOnlyMonths += duration;
    }

    const combinedText = [stop.activities, stop.workPlan].filter(Boolean).join('\n');
    const check = detectVagueItineraryText(combinedText);
    totalWarnings += check.matches.length;

    return {
      index,
      stop,
      regionLabel: getRegionLabel(stop.regionId, stop.customRegion),
      startYear,
      startMonth,
      endYear,
      endMonth,
      periodLabel,
      monthRangeLabel,
      season: getSeasonForMonth(startMonth),
      hasWork,
      warnings: check.matches,
    };
  });

  const totalMonths = cursorOffset;
  const workSharePercent = totalMonths > 0 ? Math.round((workMonths / totalMonths) * 100) : 0;

  return {
    rows,
    totalMonths,
    exceedsTwelveMonths: totalMonths > MAX_ITINERARY_MONTHS,
    workMonths,
    holidayOnlyMonths,
    workSharePercent,
    totalWarnings,
  };
}

import { SITE_APEX_DOMAIN } from './site-config.ts';

export function formatItineraryPlainText(
  schedule: ChronologicalSchedule,
  profile: EmbassyItineraryProfile,
  includeBudgetColumns: boolean,
  siteDomain: string = SITE_APEX_DOMAIN,
): string {
  const lines: string[] = [
    profile.formTitle.toUpperCase(),
    `Applicant Passport: ${profile.passportName}`,
    `Total Planned Duration: ${schedule.totalMonths} month${schedule.totalMonths === 1 ? '' : 's'}`,
    '',
  ];

  for (const row of schedule.rows) {
    lines.push(
      `[${row.monthRangeLabel} | ${row.periodLabel}] ${row.regionLabel} (${SEASON_LABELS[row.season]})`,
    );
    lines.push(`- Intended Activities: ${(row.stop.activities || '').trim() || 'Not specified'}`);
    lines.push(
      `- Indicative Accommodation: ${(row.stop.accommodation || '').trim() || 'Not specified'}`,
    );
    lines.push(
      `- Optional Incidental Work (80/20 rule): ${(row.stop.workPlan || '').trim() || 'None (holiday only)'}`,
    );
    if (includeBudgetColumns) {
      lines.push(
        `- Estimated Monthly Costs: ${(row.stop.estimatedCostJpy || '').trim() || 'Confirm estimate'}`,
      );
      lines.push(
        `- Expected Monthly Pay: ${(row.stop.expectedPayJpy || '').trim() || '0 (Savings)'}`,
      );
    }
    lines.push('');
  }

  lines.push(
    `Note: Personal planning draft created on ${siteDomain} — adapt into your own words and verify against your local Japanese embassy's official form.`,
  );

  return lines.join('\n');
}
