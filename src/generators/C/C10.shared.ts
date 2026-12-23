/**
 * C10 shared pieces: the goods made in processes, figures of a process with a loss that divide
 * cleanly, readers of the printed question, and the 2 marks of an Intermediate question.
 */
import type { McqQuestion, Question } from '@/content/types';
import { normalLossUnits, processResult, type ProcessResult } from '@/engine/costing/process';
import type { Template } from '../api';
import type { Rng } from '../rng';
import { cell, count, rupees } from './costing.shared';

/** Every multiple-choice question of Papers 5 to 20 carries 2 marks. */
export const twoMarks = <Q extends Question>(t: Template<Q>): Template<Q> => ({ ...t, marks: 2 });

export interface Good {
  name: string;
  /** '3,000 litres' */
  many: string;
  /** '₹ 40 a litre' */
  one: string;
}

const GOODS: Good[] = [
  { name: 'edible oil', many: 'litres', one: 'litre' },
  { name: 'wall paint', many: 'litres', one: 'litre' },
  { name: 'liquid soap', many: 'litres', one: 'litre' },
  { name: 'fruit concentrate', many: 'litres', one: 'litre' },
  { name: 'wood varnish', many: 'litres', one: 'litre' },
  { name: 'detergent powder', many: 'kg', one: 'kg' },
  { name: 'spice paste', many: 'kg', one: 'kg' },
  { name: 'printing ink', many: 'kg', one: 'kg' },
  { name: 'adhesive', many: 'kg', one: 'kg' },
  { name: 'wax polish', many: 'kg', one: 'kg' },
];
export const pickGood = (rng: Rng): Good => rng.pick(GOODS);

export const NO_WIP = 'Nothing was in progress when the month began or ended.';
export const SAME_SCRAP = 'Every lost unit, normal or not, sells at the same scrap value.';
export const LOSS_ON_EACH = 'The normal loss of each process is a percentage of the quantity that enters that process.';

export interface LossCase extends ProcessResult {
  input: number;
  pct: number;
  normalLoss: number;
  scrap: number;
  output: number;
  cost: number;
  price: number;
  material: number;
  wages: number;
  overheads: number;
}

/**
 * A process whose cost per good unit is a whole number of rupees. `turn` says how the actual loss
 * compares with the normal loss: -1 more output than expected (a gain), 1 less (a loss), 0 the same.
 */
export function lossCase(rng: Rng, turn: -1 | 0 | 1): LossCase {
  const input = rng.step(2000, 9000, 1000);
  const pct = rng.pick([5, 8, 10, 12]);
  const normalLoss = normalLossUnits(input, pct);
  const rate = rng.int(80, 240);
  const scrap = rng.step(10, Math.floor(rate * 0.4), 5);
  const output = input - normalLoss - turn * 10 * rng.int(Math.ceil(normalLoss / 50), Math.floor(normalLoss / 20));
  const cost = rate * (input - normalLoss) + normalLoss * scrap;
  const price = Math.round(rate * (0.45 + 0.15 * rng.next()));
  const material = input * price;
  const wages = Math.round(((cost - material) * (0.5 + 0.15 * rng.next())) / 100) * 100;
  return { ...processResult({ input, cost, normalLoss, scrap, output }), input, pct, normalLoss, scrap, output, cost, price, material, wages, overheads: cost - material - wages };
}

/** The rows of the printed table for a process with a loss. */
export const lossRows = (c: LossCase, g: Good): string[][] => [
  ['Material introduced', `${count(c.input)} ${g.many} at ${rupees(c.price)} a ${g.one}`],
  ['Direct wages', rupees(c.wages)],
  ['Production overheads', rupees(c.overheads)],
  ['Normal loss', `${c.pct}% of input`],
  ['Scrap value of lost units', `${rupees(c.scrap)} a ${g.one}`],
  ['Good output', `${count(c.output)} ${g.many}`],
];

/** All numbers in the cell beside a label. */
export const cellNumbers = (q: McqQuestion, label: string, col = 1): number[] =>
  [...(cell(q, label, col) ?? '').matchAll(/\d[\d,]*(?:\.\d+)?/g)].map((m) => Number(m[0].replace(/,/g, '')));

/** The printed process again: units, money and the value of a good unit, worked by sharing out the cost after scrap. */
export function readLoss(q: McqQuestion) {
  const [input = NaN, price = NaN] = cellNumbers(q, 'Material introduced');
  const one = (label: string) => cellNumbers(q, label)[0] ?? NaN;
  const cost = input * price + one('Direct wages') + one('Production overheads');
  const normal = (input / 100) * one('Normal loss');
  const scrap = one('Scrap value of lost units');
  const output = one('Good output');
  const good = input - normal;
  return { cost, normal, scrap, output, good, lost: input - output, rate: (cost - normal * scrap) / good };
}
