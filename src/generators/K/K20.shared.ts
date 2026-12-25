/** K20 shared pieces: ventures with a second decision, and small readers. */
import type { Rng } from '../rng';

export { cash, readCash } from './K16.shared';
export { doubtTable, patiently, prob, rowsOf, signed } from './K19.shared';

export interface Quest {
  firm: string;
  /** 'drill for water on its land' */
  act: string;
  /** 'well' */
  one: string;
  /** 'finds water' */
  win: string;
  /** 'a second well at another spot' */
  again: string;
}
export const QUESTS: readonly Quest[] = [
  { firm: 'Jaladhara Farms', act: 'drill for water on its land', one: 'well', win: 'finds water', again: 'a second well at another spot' },
  { firm: 'Ayushya Labs', act: 'develop a herbal balm', one: 'recipe', win: 'passes the skin test', again: 'a second recipe' },
  { firm: 'Taranga Films', act: 'offer a script to a studio', one: 'draft', win: 'is bought', again: 'a second draft' },
  { firm: 'Prayog Engines', act: 'build a quieter engine', one: 'prototype', win: 'meets the noise limit', again: 'a second prototype' },
  { firm: 'Vanya Seeds', act: 'breed a rice that stands salt', one: 'trial field', win: 'gives a harvest', again: 'a second trial field' },
  { firm: 'Sandhya Bridges', act: 'bid for a bridge', one: 'design', win: 'is accepted', again: 'a second design' },
];
export const pickQuest = (rng: Rng): Quest => rng.pick(QUESTS);

export interface Stage {
  firm: string;
  /** 'a small hostel' */
  small: string;
  large: string;
  grow: string;
}
export const STAGES: readonly Stage[] = [
  { firm: 'Himgiri Hostels', small: 'a hostel with 20 beds', large: 'a hostel with 60 beds', grow: 'add 40 beds' },
  { firm: 'Gopala Dairy', small: 'a dairy for 2,000 litres a day', large: 'a dairy for 6,000 litres a day', grow: 'add a second line' },
  { firm: 'Sutra Weavers', small: 'a shed with 8 looms', large: 'a hall with 24 looms', grow: 'add 16 looms' },
  { firm: 'Nabha Solar', small: 'a small solar park', large: 'a large solar park', grow: 'add more panels' },
  { firm: 'Vedika Schools', small: 'a school with 6 rooms', large: 'a school with 18 rooms', grow: 'add 12 rooms' },
  { firm: 'Matsya Farms', small: 'a fish farm with 4 ponds', large: 'a fish farm with 12 ponds', grow: 'dig 8 more ponds' },
];
export const pickStage = (rng: Rng): Stage => rng.pick(STAGES);
export const LAKH = 1_00_000;
/** Factors for one year and two years, as printed. */
export const ONE_TWO = { 10: [0.909, 0.826], 12: [0.893, 0.797], 15: [0.87, 0.756], 20: [0.833, 0.694] } as const;
export type Rate = keyof typeof ONE_TWO;
export const pickRate = (rng: Rng): Rate => rng.pick([10, 12, 15, 20] as const);

/** Draws first which of two results should come out, so that neither one is rare. */
export const evenly = <T>(build: (rng: Rng, wanted: boolean) => T | null, tries = 60) => (rng: Rng): T | null => {
  const wanted = rng.pick([true, false]);
  for (let i = 0; i < tries; i++) {
    const r = build(rng, wanted);
    if (r !== null) return r;
  }
  return null;
};
