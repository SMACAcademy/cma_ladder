/** Theory units of the partnership topics A43 to A45: three rules or methods, two differences and an answer to a claim, one mark for each point. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { step } from './kit';

/** One point of the answer: its words, with a bold heading, and the short form used in the marking guide. */
export interface Point { point: string; guide: string }
export interface TheoryBank {
  /** Part (a): `ask` names what is wanted; three of the points are printed, and any other of them earns the mark too. */
  first: { ask: string; heading: string; points: readonly (Point & { short: string })[] };
  contrasts: readonly { ask: string; points: readonly [Point, Point]; watch: string }[];
  claims: readonly { say: string; points: readonly [Point, Point] }[];
  watch: string;
}

const upper = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export function buildTheory(bank: TheoryBank, rng: Rng): DeskSheet {
  const [contrast, claim] = [rng.pick(bank.contrasts), rng.pick(bank.claims)];
  const order = rng.shuffle(bank.first.points);
  const [three, more] = [order.slice(0, 3), order.slice(3).map((p) => p.short)];
  return {
    prompt: {
      text: `(a) ${bank.first.ask} (3 marks)\n(b) Give two differences between ${contrast.ask}. (2 marks)\n(c) A partner says: “${claim.say}” Answer in two points. (2 marks)`,
    },
    conventions: ['Give each point two or three sentences. No figures are needed.'],
    checkpoints: [],
    answer: [
      { text: [`**(a) ${bank.first.heading}**`, ...three.map((p, i) => `${i + 1}. ${p.point}`), '', `These would do as well: ${more.join('; ')}.`].join('\n') },
      { text: [`**(b) ${upper(contrast.ask)}**`, ...contrast.points.map((p, i) => `${i + 1}. ${p.point}`)].join('\n') },
      { text: ['**(c) Answer to the claim**', ...claim.points.map((p, i) => `${i + 1}. ${p.point}`)].join('\n') },
    ],
    guide: [
      ...three.map((p) => step(1, `Part (a): ${p.guide} (or another valid point)`)),
      ...contrast.points.map((p) => step(1, `Part (b): ${p.guide}`)),
      ...claim.points.map((p) => step(1, `Part (c): ${p.guide}`)),
    ],
    watch: [bank.watch, contrast.watch, 'In part (c) state the rule first, and then apply it to the claim.'],
  };
}

/** The printed parts are found again in the bank, with all their points. */
export function verifyTheory(bank: TheoryBank, s: DeskSheet): boolean {
  const points = s.answer.map((p) => p.text).join('\n').split('\n').filter((l) => /^\d\. /.test(l));
  const asked = bank.contrasts.filter((c) => s.prompt.text.includes(c.ask));
  const claims = bank.claims.filter((c) => s.prompt.text.includes(c.say));
  return (
    s.checkpoints.length === 0 && points.length === 7 && new Set(points).size === 7 && s.guide.length === 7 && s.guide.every((g) => g.marks === 1) &&
    asked.length === 1 && claims.length === 1 && [...asked, ...claims].every((x) => x.points.every((p) => points.some((l) => l.endsWith(p.point)))) &&
    bank.first.points.filter((p) => points.some((l) => l.endsWith(p.point))).length === 3
  );
}
