/** V09.d4: a case without figures to work out. Four errors in the tree of a project, then one of three shorter questions. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { step, unitsFor } from './kit';

interface Case {
  firm: string;
  /** 'a cable car to a hill fort' */
  plan: string;
  /** What can be sold after year 1: 'the cabins and the masts' */
  it: string;
  /** Who would buy: 'a ski resort' */
  buyer: string;
  /** What is in doubt: 'the number of visitors' */
  doubt: string;
  /** Growth after a good year: 'add a second line' */
  grow: string;
}
const CASES: Case[] = [
  { firm: 'Garudachal Ropes', plan: 'a cable car to a hill fort', it: 'the cabins and the masts', buyer: 'a resort in the mountains', doubt: 'the number of visitors', grow: 'add a second line' },
  { firm: 'Vasanta Greens', plan: 'a farm for salad on the roof of a market', it: 'the lamps and the racks', buyer: 'a grower in the next town', doubt: 'the demand of restaurants', grow: 'use a second roof' },
  { firm: 'Lekhani Books', plan: 'a van that sells books in villages', it: 'the van', buyer: 'a mobile library', doubt: 'the demand in the villages', grow: 'buy three more vans' },
  { firm: 'Neerja Pools', plan: 'a floating pool on a lake', it: 'the pool', buyer: 'a hotel on the coast', doubt: 'the number of warm days', grow: 'add a pool for children' },
  { firm: 'Rasoi Robots', plan: 'a canteen in which machines cook', it: 'the machines', buyer: 'a maker of ready meals', doubt: 'the interest of office workers', grow: 'open two more canteens' },
  { firm: 'Dakshina Domes', plan: 'a tent theatre that travels', it: 'the tent and the stage', buyer: 'a circus', doubt: 'the sale of tickets', grow: 'send out a second tent' },
];
interface Part { ask: string; title: string; points: string[]; guide: string[] }

const errorsIn = (x: Case): Part => ({
  ask: '(a) The note contains four errors of method. Name each one and say what should be done instead. (4 marks)',
  title: '(a) Four errors',
  points: [
    `**An average at a square.** Whether to sell ${x.it} is a choice of the firm. After a poor year 1 it takes the better way and not the average of both. An average belongs to a circle, where chance decides.`,
    `**Past money in a later choice.** The outlay is paid at the start and stays the same for both ways. The price that ${x.buyer} would pay must be compared with the worth of going on, at the same date.`,
    '**Money of different years added up.** A flow of year 3 is worth less today than one of year 1. Each sum takes the factor of its own year before sums are added or compared.',
    `**The cost of growth in every case.** The firm will ${x.grow} only after a good year 1. So this cost, like the extra flow, is weighed with the chance of a good year 1.`,
  ],
  guide: ['At a square the better way is taken; averages belong to circles', 'The outlay is past; compare the price with the worth of going on', 'Each sum is discounted with the factor of its own year', 'The cost of growth is weighed with the chance of a good year 1'],
});

const SECOND: Record<'limits' | 'worth' | 'conditions', (x: Case) => Part> = {
  limits: (x) => ({
    ask: '(b) The board likes the tree. Give three limits of such a tree that the board should know. (3 marks)',
    title: '(b) Three limits',
    points: [
      `**The chances are judgements.** Nobody has counted ${x.doubt} for this plan before. The board should ask at which chance the verdict turns, and on which side of it the truth is likely to lie.`,
      `**Few results stand for many.** The tree knows a good and a poor year only. In truth ${x.doubt} can take any value between them and beyond. More branches help, but the number of paths grows very fast.`,
      '**An average is not the whole risk.** The expected NPV may hide an end that the owners could not bear. The list of ends with their chances must be shown beside it.',
    ],
    guide: ['Chances are estimates; look for the turning point', 'Only a few results are shown, and more branches make the tree unwieldy', 'The average hides the worst end; list the ends'],
  }),
  worth: (x) => ({
    ask: '(b) A member of the board says: “A right to sell later is worth nothing, since we do not start a plan in order to sell it.” Answer in three points. (3 marks)',
    title: '(b) Why the right to sell has a worth',
    points: [
      `**It cuts the poor end.** If ${x.doubt} disappoints, the firm sells to ${x.buyer} and is spared a string of poor years. The worst end of the plan gets milder.`,
      '**It costs nothing to hold, if no fee is asked.** The firm need not use it. After a good year 1 it simply goes on, and the good ends stay as they are. So the average can only rise.',
      '**It can turn the verdict.** A plan with a negative expected NPV may be worth starting once the way out is counted. Its worth is the expected NPV with it less the one without it. This is also the most to pay for a binding promise.',
    ],
    guide: ['The sale replaces poor years and lifts the worst end', 'A right need not be used, so the good ends stay', 'Worth = expected NPV with it less without it, which can turn the verdict'],
  }),
  conditions: (x) => ({
    ask: `(b) What must be true so that the board can rely on the sale to ${x.buyer}? Give three conditions. (3 marks)`,
    title: '(b) Three conditions for the way out',
    points: [
      `**The promise must bind.** ${x.buyer.charAt(0).toUpperCase()}${x.buyer.slice(1)} should sign for a price and a date. If visitors, guests or buyers stay away everywhere, a loose promise will be forgotten just when it is needed.`,
      `**All costs of leaving must be counted.** Pay for the staff, transport of ${x.it} and contracts that run on make the price smaller. Only what is left belongs on the branch.`,
      '**The firm must really be ready to stop.** People grow fond of their plans. A rule fixed today helps: below a certain result of year 1, the firm sells.',
    ],
    guide: ['A binding contract with price and date', 'The price after all costs of leaving', 'A rule fixed now, so that the firm really stops'],
  }),
};

function build(rng: Rng): DeskSheet {
  const x = rng.pick(CASES);
  const [a, b] = [errorsIn(x), SECOND[rng.pick(['limits', 'worth', 'conditions'] as const)](x)];
  const list = (p: Part) => ({ text: [`**${p.title}**`, ...p.points.map((t, i) => `${i + 1}. ${t}`)].join('\n') });
  const lower = (g: string) => `${g.charAt(0).toLowerCase()}${g.slice(1)}`;
  return {
    prompt: {
      text: `${x.firm} plans ${x.plan}. The great doubt is ${x.doubt}. After a good year 1 the firm would ${x.grow}. After a poor year 1 it could sell ${x.it} to ${x.buyer}.\n\nThe planner has drawn a tree over three years and writes to the board:\n“At the square after a poor year 1, I have put the average of selling and going on, since we do not know yet what we shall do. I myself would go on: the price is lower than our outlay, so a sale would be a loss. Along each path I have added the flows of the three years and taken off the outlay. To be careful, I have taken the cost of growth off every path.”\n\n${a.ask}\n${b.ask}`,
    },
    conventions: ['Give each point two or three sentences and link it to the case. No figures are needed.'],
    checkpoints: [],
    answer: [list(a), list(b)],
    guide: [...a.guide.map((g) => step(1, `Part (a): ${lower(g)}`)), ...b.guide.map((g) => step(1, `Part (b): ${lower(g)}`))],
    watch: [
      'Go through the note sentence by sentence. Each sentence about the method holds one error.',
      'Say what is wrong and what should be done instead. Half an answer earns half the marks.',
      'Name the case in your points: the buyer, the doubt, the growth.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const x = CASES.find((v) => s.prompt.text.startsWith(v.firm));
  const text = s.answer.map((p) => p.text).join('\n');
  const points = text.split('\n').filter((l) => /^\d\. /.test(l));
  return x !== undefined && s.checkpoints.length === 0 && points.length === 7 && new Set(points).size === 7 && s.guide.length === 7 && s.guide.every((g) => g.marks === 1) && [x.it, x.buyer, x.grow].every((w) => text.includes(w));
}

export const theoryUnit = unitsFor('V09')(4, 'Case: a tree with four wrong turns', 'Errors in the tree of a project, then limits of a tree, the worth of a way out, or conditions for it', { build, verify });
