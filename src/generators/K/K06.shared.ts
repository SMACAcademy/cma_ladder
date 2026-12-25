/** K06 shared pieces: makers whose goods can fail, the lines of a quality cost report, and small formatters. */
import type { Rng } from '../rng';
import { toDecimals } from '@/engine/math/round';
import type { OptionFormat } from '../shared/objective';

export { at, dec, keyed, pct, tidy, twoMarks, whole } from './K16.shared';
export { changeErrors, pickFirm, riseFall } from './K21.shared';

export interface Maker {
  firm: string;
  many: string;
  one: string;
  /** Contribution of one unit, in rupees. */
  margin: readonly number[];
}
export const MAKERS: readonly Maker[] = [
  { firm: 'Tejas Geysers', many: 'geysers', one: 'geyser', margin: [900, 1200, 1500] },
  { firm: 'Anokhi Fans', many: 'fans', one: 'fan', margin: [400, 500, 600] },
  { firm: 'Kundan Locks', many: 'locks', one: 'lock', margin: [120, 150, 200] },
  { firm: 'Saphal Motors', many: 'motors', one: 'motor', margin: [800, 1000, 1400] },
  { firm: 'Vimal Cookers', many: 'cookers', one: 'cooker', margin: [300, 400, 500] },
  { firm: 'Ojas Helmets', many: 'helmets', one: 'helmet', margin: [250, 300, 400] },
  { firm: 'Rachna Desks', many: 'desks', one: 'desk', margin: [700, 900, 1100] },
  { firm: 'Pulkit Heaters', many: 'heaters', one: 'heater', margin: [350, 450, 600] },
  { firm: 'Safar Rucksacks', many: 'rucksacks', one: 'rucksack', margin: [240, 320, 360] },
];
export const pickMaker = (rng: Rng): Maker => rng.pick(MAKERS);

export type Group = 'prevent' | 'appraise' | 'inside' | 'outside';
/** Lines of a report whose group is agreed. */
export const LINES: Record<Group, readonly string[]> = {
  prevent: ['Training of operators', 'Planning of quality', 'Help for suppliers', 'Review of new designs'],
  appraise: ['Tests of incoming material', 'Pay of inspectors', 'Upkeep of testing gear', 'Tests of finished goods'],
  inside: ['Scrap, less its sale value', 'Rework in the works', 'Second test after rework', 'Line stopped by faulty parts'],
  outside: ['Free repairs under warranty', 'Handling of complaints', 'Freight for returned goods', 'Damages paid to buyers'],
};
export const NAMES: Record<Group, string> = { prevent: 'Prevention', appraise: 'Appraisal', inside: 'Internal failure', outside: 'External failure' };
export const GROUPS = ['prevent', 'appraise', 'inside', 'outside'] as const;
export const groupOf = (line: string): Group | undefined => GROUPS.find((g) => LINES[g].includes(line));

/** Percentage points between two ratios. */
export const POINTS: OptionFormat = { dp: 2, text: (n) => `${toDecimals(n, 2)} points`, roundingNote: 'Figures in the options are rounded to two decimal places.' };

/** Tries a build with narrow conditions several times before the seed is given up. */
export const patient = <T>(build: (rng: Rng) => T | null, tries = 8) => (rng: Rng): T | null => {
  for (let i = 0; i < tries; i++) {
    const out = build(rng);
    if (out !== null) return out;
  }
  return null;
};
