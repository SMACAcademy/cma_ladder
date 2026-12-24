/** Scenes, payoff tables and small helpers shared by the decision topics C50 to C52. */
import { table } from '@/content/rich';
import type { McqQuestion, Table } from '@/content/types';
import type { Rng } from '../rng';

export interface Setting {
  who: string;
  /** Verb phrase after `who`: "must decide what to sell at a fair". */
  must: string;
  acts: readonly [string, string, string, string];
  events: readonly [string, string, string];
  /** The events run from bad to good, so every choice does better from left to right. */
  rising?: true;
}

export const SETTINGS: readonly Setting[] = [
  { who: 'A spice trader', must: 'can fill the store with only one crop before the season is known', acts: ['Pepper', 'Cardamom', 'Turmeric', 'Dry ginger'], events: ['Dry year', 'Normal year', 'Wet year'] },
  { who: 'A farmer in Dharwad', must: 'has one field and must choose the crop before the season starts', acts: ['Millet', 'Cotton', 'Maize', 'Groundnut'], events: ['Little rain', 'Normal rain', 'Heavy rain'] },
  { who: 'A theatre group', must: 'can stage only one piece at a festival and does not know who will come', acts: ['Comedy', 'Folk dance', 'Puppet show', 'Shadow play'], events: ['School groups', 'Families', 'Tourists'] },
  { who: 'A solar firm', must: 'must pick one product before the state decides how it will support buyers', acts: ['Lanterns', 'Pumps', 'Water heaters', 'Roof panels'], events: ['Cash subsidy', 'Tax relief', 'Cheap loans'] },
  { who: 'A furniture maker', must: 'must choose how to supply a new market whose demand is not known', acts: ['Small works', 'Large works', 'Hired works', 'Night shift'], events: ['Low demand', 'Fair demand', 'High demand'], rising: true },
  { who: 'A publisher in Kolkata', must: 'has to choose one form for a new atlas before the market is known', acts: ['Printed book', 'Electronic book', 'Large print', 'Wall maps'], events: ['Weak market', 'Steady market', 'Strong market'], rising: true },
  { who: 'A travel firm', must: 'can fill its catalogue with only one kind of tour next season', acts: ['Beach tours', 'Hill tours', 'City tours', 'Forest tours'], events: ['Few guests', 'Usual guests', 'Many guests'], rising: true },
  { who: 'A dairy in Anand', must: 'will launch one new product without knowing how buyers take it', acts: ['Plain curd', 'Fruit yoghurt', 'Hard cheese', 'Milk shake'], events: ['Poor response', 'Fair response', 'Good response'], rising: true },
  { who: 'A toy company', must: 'has money for only one new line before the festival season', acts: ['Kites', 'Puzzles', 'Dolls', 'Toy trains'], events: ['Slow season', 'Normal season', 'Busy season'], rising: true },
];

/** Choices that differ only in cost. */
export const COST_SETTINGS: readonly Setting[] = [
  { who: 'A cold store', must: 'must sign one contract for its power before it knows what the year brings', acts: ['Grid supply', 'Diesel sets', 'Gas engine', 'Leased panels'], events: ['Dry year', 'Normal year', 'Wet year'] },
  { who: 'A bus company', must: 'must choose the drive of its new buses before world prices are known', acts: ['Diesel', 'Gas', 'Electric', 'Hybrid'], events: ['Cheap oil', 'Steady oil price', 'Dear oil'] },
  { who: 'A builder', must: 'must choose how to get a crane before it is known how long the work will last', acts: ['Daily hire', 'Monthly hire', 'Yearly lease', 'Purchase'], events: ['Short work', 'Usual length', 'Long work'], rising: true },
  { who: 'A courier firm', must: 'must choose how to carry the parcels of the festival weeks before their number is known', acts: ['Own vans', 'Hired vans', 'Rail freight', 'Partner firm'], events: ['Few parcels', 'Usual number', 'Many parcels'], rising: true },
];

export const show = (x: number) => (x < 0 ? `−${-x}` : String(x));
/** ₹ thousand with a sign in front, for sentences: "₹ 45 thousand", "a loss of ₹ 20 thousand". */
export const thousand = (x: number) => (x < 0 ? `a loss of ₹ ${-x} thousand` : `₹ ${Math.round(x * 100) / 100} thousand`);

/** Four rows of three payoffs: a steady choice, a bold one and two between, in a random order. */
export function drawPayoffs(rng: Rng, rising?: true): number[][] {
  const kinds: [number, number][][] = [
    [[20, 40], [30, 50], [35, 55]],
    [[-50, -10], [10, 60], [90, 140]],
    [[-15, 15], [30, 60], [60, 90]],
    [[0, 25], [15, 45], [55, 100]],
  ];
  return rng.shuffle(kinds).map((k) => {
    const row = k.map(([a, b]) => rng.step(a, b, 5));
    return rising ? row.sort((a, b) => a - b) : rng.shuffle(row);
  });
}

/** Four rows of three costs: a steady choice, a bold one, one that is dear in every case and one between. */
export function drawCosts(rng: Rng, rising?: true): number[][] {
  const kinds: [number, number][][] = [
    [[90, 110], [100, 125], [110, 135]],
    [[20, 60], [90, 130], [155, 200]],
    [[115, 125], [120, 145], [140, 155]],
    [[65, 85], [90, 125], [140, 175]],
  ];
  return rng.shuffle(kinds).map((k) => {
    const row = k.map(([a, b]) => rng.step(a, b, 5));
    return rising ? row.sort((a, b) => a - b) : rng.shuffle(row);
  });
}

export const payoffTable = (s: Setting, t: readonly (readonly number[])[], caption: string): Table =>
  ({ ...table(['Choice', ...s.events], t.map((r, i) => [s.acts[i] as string, ...r.map(show)])), caption });

/** The payoff table of a question, read back from its first table. */
export function grid(q: Pick<McqQuestion, 'prompt'>): { acts: string[]; events: string[]; t: number[][] } {
  const x = q.prompt.tables?.[0];
  const num = (s: string) => Number(s.replace('−', '-').replace(/[₹,\s]/g, ''));
  return { acts: (x?.rows ?? []).map((r) => r[0] as string), events: (x?.head ?? []).slice(1), t: (x?.rows ?? []).map((r) => r.slice(1).map(num)) };
}
