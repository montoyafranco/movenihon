export type StageNumber = 1 | 2 | 3 | 4 | 5;

export interface StageTheme {
  stage: StageNumber;
  kanji: string;
  isCoreStage: boolean;
  solidHex: string;
  darkHex: string;
  tintHex: string;
  borderHex: string;
  headerBgClass: string;
  borderClass: string;
  railClass: string;
  badgeClass: string;
  solidClass: string;
  solidStaticClass: string;
  counterClass: string;
  iconTileClass: string;
  cardHoverBorderClass: string;
  cardTitleHoverClass: string;
  cardLinkClass: string;
  featuredBorderClass: string;
}

export const STAGE_THEMES: Record<StageNumber, StageTheme> = {
  1: {
    stage: 1,
    kanji: '証',
    isCoreStage: false,
    solidHex: '#B52B1E',
    darkHex: '#9F2217',
    tintHex: '#FFF1F2',
    borderHex: '#FECDD3',
    headerBgClass: 'bg-gradient-to-br from-rose-50/85 via-white to-rose-50/40',
    borderClass: 'border-rose-200',
    railClass: 'border-rose-200',
    badgeClass: 'bg-rose-100/90 text-[#9F2217]',
    solidClass: 'bg-[#B52B1E] hover:bg-[#9F2217] text-white',
    solidStaticClass: 'bg-[#B52B1E] text-white',
    counterClass: 'bg-white border-rose-200 text-[#9F2217]',
    iconTileClass:
      'bg-rose-50 text-[#B52B1E] border border-rose-200/75 group-hover:bg-rose-100/90',
    cardHoverBorderClass: 'hover:border-rose-400',
    cardTitleHoverClass: 'group-hover:text-[#B52B1E]',
    cardLinkClass: 'text-[#B52B1E]',
    featuredBorderClass: 'border-2 border-rose-300/80 hover:border-brand',
  },
  2: {
    stage: 2,
    kanji: '円',
    isCoreStage: false,
    solidHex: '#065F46',
    darkHex: '#047857',
    tintHex: '#ECFDF5',
    borderHex: '#A7F3D0',
    headerBgClass: 'bg-gradient-to-br from-emerald-50/85 via-white to-emerald-50/40',
    borderClass: 'border-emerald-200',
    railClass: 'border-emerald-200',
    badgeClass: 'bg-emerald-100/90 text-emerald-950',
    solidClass: 'bg-[#065F46] hover:bg-[#047857] text-white',
    solidStaticClass: 'bg-[#065F46] text-white',
    counterClass: 'bg-white border-emerald-200 text-emerald-950',
    iconTileClass:
      'bg-emerald-50 text-[#065F46] border border-emerald-200/75 group-hover:bg-emerald-100/90',
    cardHoverBorderClass: 'hover:border-emerald-400',
    cardTitleHoverClass: 'group-hover:text-[#065F46]',
    cardLinkClass: 'text-[#065F46]',
    featuredBorderClass: 'border-2 border-emerald-300/90 hover:border-[#065F46]',
  },
  3: {
    stage: 3,
    kanji: '印',
    isCoreStage: false,
    solidHex: '#0369A1',
    darkHex: '#075985',
    tintHex: '#F0F9FF',
    borderHex: '#BAE6FD',
    headerBgClass: 'bg-gradient-to-br from-sky-50/85 via-white to-sky-50/40',
    borderClass: 'border-sky-200',
    railClass: 'border-sky-200',
    badgeClass: 'bg-sky-100/90 text-sky-950',
    solidClass: 'bg-[#0369A1] hover:bg-[#075985] text-white',
    solidStaticClass: 'bg-[#0369A1] text-white',
    counterClass: 'bg-white border-sky-200 text-sky-950',
    iconTileClass:
      'bg-sky-50 text-[#0369A1] border border-sky-200/75 group-hover:bg-sky-100/90',
    cardHoverBorderClass: 'hover:border-sky-400',
    cardTitleHoverClass: 'group-hover:text-[#0369A1]',
    cardLinkClass: 'text-[#0369A1]',
    featuredBorderClass: 'border-2 border-sky-300/90 hover:border-[#0369A1]',
  },
  4: {
    stage: 4,
    kanji: '住',
    isCoreStage: true,
    solidHex: '#0F766E',
    darkHex: '#115E59',
    tintHex: '#F0FDFA',
    borderHex: '#99F6E4',
    headerBgClass: 'bg-gradient-to-br from-teal-50/85 via-white to-teal-50/40',
    borderClass: 'border-teal-200',
    railClass: 'border-teal-200',
    badgeClass: 'bg-teal-100/90 text-teal-950',
    solidClass: 'bg-[#0F766E] hover:bg-[#115E59] text-white',
    solidStaticClass: 'bg-[#0F766E] text-white',
    counterClass: 'bg-white border-teal-200 text-teal-950',
    iconTileClass:
      'bg-teal-50 text-[#0F766E] border border-teal-200/75 group-hover:bg-teal-100/90',
    cardHoverBorderClass: 'hover:border-teal-400',
    cardTitleHoverClass: 'group-hover:text-[#0F766E]',
    cardLinkClass: 'text-[#0F766E]',
    featuredBorderClass: 'border-2 border-teal-300/90 hover:border-[#0F766E]',
  },
  5: {
    stage: 5,
    kanji: '働',
    isCoreStage: true,
    solidHex: '#C2410C',
    darkHex: '#9A3412',
    tintHex: '#FFF7ED',
    borderHex: '#FED7AA',
    headerBgClass: 'bg-gradient-to-br from-orange-50/90 via-amber-50/35 to-white',
    borderClass: 'border-orange-200',
    railClass: 'border-orange-200',
    badgeClass: 'bg-orange-100/90 text-[#9A3412]',
    solidClass: 'bg-[#C2410C] hover:bg-[#9A3412] text-white',
    solidStaticClass: 'bg-[#C2410C] text-white',
    counterClass: 'bg-white border-orange-200 text-[#9A3412]',
    iconTileClass:
      'bg-orange-50 text-[#C2410C] border border-orange-200/75 group-hover:bg-orange-100/90',
    cardHoverBorderClass: 'hover:border-orange-400',
    cardTitleHoverClass: 'group-hover:text-[#C2410C]',
    cardLinkClass: 'text-[#C2410C]',
    featuredBorderClass: 'border-2 border-orange-300/90 hover:border-[#C2410C]',
  },
};

export function getStageTheme(stage: number): StageTheme {
  return STAGE_THEMES[stage as StageNumber] ?? STAGE_THEMES[1];
}
