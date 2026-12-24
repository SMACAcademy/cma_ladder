/** K11.d1: the toy department of a store shows a loss. Three proposals, links with other departments, and the rent that would turn the choice. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { grab, moves, rupeeCheck, statement } from './K09.kit';
import { agrees, clean, figure, inr, num, step, unitsFor } from './kit';

const K = 1000;
const NAMES = ['Clothes', 'Shoes', 'Toys', 'Books'] as const;

function build(rng: Rng): DeskSheet | null {
  const firm = rng.pick(['Navrang Stores', 'Tribhuvan Stores', 'Janpriya Stores', 'Chandni Stores']);
  const sales = [100 * K * rng.int(30, 50), 100 * K * rng.int(15, 28), 100 * K * rng.int(8, 14), 100 * K * rng.int(10, 20)] as const;
  const ratio = [rng.pick([30, 40]), rng.pick([30, 40]), rng.pick([30, 40]), rng.pick([30, 40])] as const;
  const earn = sales.map((s, i) => (s * ratio[i as 0]) / 100) as [number, number, number, number];
  const general = sales.map((s) => s / 10);
  const margin = 10 * K * rng.int(1, sales[2] / (100 * K) - 2);
  const own = [10 * K * rng.int(20, 45), 10 * K * rng.int(12, 25), earn[2] - margin, 10 * K * rng.int(8, 14)] as const;
  const result = earn.map((e, i) => e - (own[i as 0]) - (general[i] as number));
  const [down, more, books] = [rng.int(2, 6), rng.int(5, 12), rng.int(4, 10)];
  const [seller, rent] = [12 * K * rng.int(9, 14), 12 * K * rng.int(4, 12)];
  const [cut, units] = [rng.pick([5, 10]), 5 * rng.int(4, 9)];
  const lost = (earn[1] * down) / 100;
  const closed = -margin - lost;
  const one = closed + (earn[0] * more) / 100 - seller;
  const two = closed + rent + (earn[3] * books) / 100;
  const cheaper = (sales[2] * (100 - cut) * (100 + units)) / 10_000 - ((sales[2] - earn[2]) * (100 + units)) / 100;
  const three = cheaper - earn[2];
  if (result.some((x, i) => i !== 2 && x <= 0)) return null;
  const all = [one, two, three] as const;
  const sorted = [...all].sort((a, b) => b - a) as [number, number, number];
  if (sorted[0] < 8 * K || sorted[0] - sorted[1] < 6 * K || all.some((x) => Math.abs(x) < 3 * K) || !clean(one, two, three, lost)) return null;
  const best = all.indexOf(sorted[0]);
  const rival = Math.max(one, three, 0);
  const turn = rent + rival - two;
  if (turn < 12 * K || turn > 400 * K) return null;
  const loss = -(result[2] as number);
  const what = ['give the floor to clothes', 'let the floor to the café', 'keep the toys and cut their prices'][best] as string;

  return {
    prompt: {
      text: [
        `${firm} has four departments. The accounts of the last year are below. General cost is shared at 10% of sales and would not change under any proposal.`,
        '',
        `The accountant says: “Toys lose ${inr(loss)} a year. If we close the department and do nothing else, we shall be ${inr(loss)} better off.” The owner has three proposals:`,
        '',
        `1. Close toys, and give the floor to clothes. The contribution of clothes would go up by ${more}%, and one more seller would be needed at ${inr(seller)} a year.`,
        `2. Close toys, and let the floor to a café for ${inr(rent)} a year. Its guests would lift the contribution of books by ${books}%.`,
        `3. Keep toys, and cut their prices by ${cut}%. The number of toys sold would go up by ${units}%.`,
        '',
        `Families often buy shoes when they come for toys. If toys are closed, shoes lose ${down}% of their contribution. The own cost of toys stops if the department is closed, and stays the same under Proposal 3.`,
        '',
        '(a) What do toys really bring to the store? Is the accountant right?',
        '(b) Find the change in yearly profit under each proposal, compared with today. Which one is best?',
        `(c) At what yearly rent from the café would Proposal 2 be just as good as the best of the other choices: today’s plan, Proposal 1 and Proposal 3?`,
        '(d) Write a short recommendation. Say which figure in it is least certain, and name two points beyond the figures.',
      ].join('\n'),
      tables: [{
        head: ['For the year (₹)', ...NAMES],
        rows: [
          ['Sales', ...sales.map(num)],
          ['Variable cost', ...sales.map((s, i) => num(s - (earn[i as 0])))],
          ['Contribution', ...earn.map(num)],
          ['Own pay and cost', ...own.map(num)],
          ['General cost', ...general.map(num)],
          ['Profit or loss', ...result.map((x) => (x < 0 ? `−${num(-x)}` : num(x)))],
        ],
      }],
    },
    conventions: ['Variable cost of a toy does not change with its price.', 'Leave out interest and the cost of moving goods about.'],
    checkpoints: [
      rupeeCheck('margin', 'What toys bring after their own cost', margin, 'Contribution, less the cost that would stop with the department.'),
      rupeeCheck('one', 'Proposal 1, rise or fall in profit: the amount, without a sign', Math.abs(one), 'Toys and a part of shoes are lost. Clothes gain, and a seller is paid.', (o) => Math.abs(-(o.margin ?? 0) - lost + (earn[0] * more) / 100 - seller)),
      rupeeCheck('two', 'Proposal 2, rise or fall in profit: the amount, without a sign', Math.abs(two), 'Toys and a part of shoes are lost. Rent comes in, and books gain.', (o) => Math.abs(-(o.margin ?? 0) - lost + rent + (earn[3] * books) / 100)),
      rupeeCheck('three', 'Proposal 3, rise or fall in profit: the amount, without a sign', Math.abs(three), 'Sales at the new price and number, less variable cost for the new number, against the contribution of today.'),
      rupeeCheck('turn', 'Rent at which Proposal 2 is as good', turn, 'Move the rent by the gap between Proposal 2 and the best of the other choices. Today’s plan is one of them.'),
    ],
    answer: [
      { text: `**(a) What toys bring**\n${inr(earn[2])} − ${inr(own[2])} = **${inr(margin)}** a year towards general cost. The share of ${inr(general[2] as number)} would go on without toys.\nThe accountant is wrong. With the department closed and nothing else done, the store would lose this ${inr(margin)} and ${down}% of the contribution of shoes, ${inr(lost)}. Its profit would **fall by ${inr(-closed)}**.` },
      {
        text: '**(b) The three proposals**',
        tables: [statement('Gains and losses against today (₹)', ['Proposal 1', 'Proposal 2'], [
          [`Clothes, ${more}% more`, (earn[0] * more) / 100, null],
          ['Rent from the café', null, rent],
          [`Books, ${books}% more`, null, (earn[3] * books) / 100],
          ['Less: Toys given up', margin, margin],
          [`Less: Shoes, ${down}% less`, lost, lost],
          ['Less: Further seller', seller, null],
        ])],
      },
      {
        text: [
          `**Proposal 1:** profit ${moves(one)}.`,
          `**Proposal 2:** profit ${moves(two)}.`,
          `**Proposal 3:** new sales ${inr(sales[2])} × ${(100 - cut) / 100} × ${(100 + units) / 100} = ${inr((sales[2] * (100 - cut) * (100 + units)) / 10_000)}. Variable cost ${inr(sales[2] - earn[2])} × ${(100 + units) / 100} = ${inr(((sales[2] - earn[2]) * (100 + units)) / 100)}. Contribution ${inr(cheaper)}, against ${inr(earn[2])} today. Profit ${moves(three)}.`,
          `**Proposal ${best + 1} is best.**`,
        ].join('\n'),
      },
      { text: `**(c) Rent that makes Proposal 2 as good**\nThe best of the other choices is ${rival === 0 ? 'today’s plan, with no change' : `Proposal ${one > three ? 1 : 3}, with a gain of ${inr(rival)}`}. Proposal 2 ${two > 0 ? `gains ${inr(two)}` : `loses ${inr(-two)}`}, so the rent may ${turn < rent ? 'fall' : 'have to rise'} by ${inr(Math.abs(turn - rent))}, from ${inr(rent)} to **${inr(turn)}** a year.` },
      {
        text: [
          '**(d) Recommendation**',
          `The store should ${what}. This adds ${inr(sorted[0])} a year, ${inr(sorted[0] - Math.max(sorted[1], 0))} more than the next best plan. It should not close toys merely because the accounts show a loss.`,
          best === 0
            ? `Least certain is the rise of ${more}% in clothes. Each 1% is worth ${inr(earn[0] / 100)}, so the store should first try a larger clothes corner for a season.`
            : best === 1
              ? `Least certain is the rise of ${books}% in books, since café guests may not buy. The rent is safe once the lease is signed.`
              : `Least certain is the rise of ${units}% in the number of toys sold. A trial over one festival season would show it before all prices are changed.`,
          'Points beyond the figures:',
          best === 2 ? '1. Other toy shops may cut their prices too, and then the rise in sales does not last.' : '1. The sellers of the toy department have to be moved or paid for leaving, and the figures hold nothing for this.',
          best === 2 ? '2. Buyers may take low prices for low quality, which would harm the name of the store.' : '2. Families may stop coming at all without toys, so that clothes and books suffer as well as shoes.',
        ].join('\n'),
      },
    ],
    guide: [
      step(0.5, `Toys bring ${inr(margin)} after their own cost`),
      step(1, `Accountant wrong: general cost goes on, and closing alone lowers profit by ${inr(-closed)}`),
      step(0.5, `Shoes lose ${inr(lost)}, counted in Proposals 1 and 2`),
      step(1, `Proposal 1: profit ${moves(one)}`),
      step(1, `Proposal 2: profit ${moves(two)}`),
      step(1, `Proposal 3: contribution of ${inr(cheaper)}, and profit ${moves(three)}`),
      step(0.5, `Rent of ${inr(turn)} at which Proposal 2 is as good`),
      step(0.5, 'Recommendation that names the plan and its gain'),
      step(1, 'The least certain figure, and two points tied to this store'),
    ],
    watch: [
      'Take off only the cost that stops. The share of general cost moves to the other departments.',
      'Use the contribution of shoes, clothes and books, not their sales.',
      'In Proposal 3 the price falls on all toys, and variable cost rises with the number sold.',
      'Compare each proposal with today. Doing nothing is a choice too.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const g = (re: RegExp) => grab(s, re);
  const f = (row: string, col: number) => figure(s, row, col);
  // Profit of the whole store before general cost, under each plan.
  const own = [1, 2, 3, 4].map((c) => f('Own pay and cost', c)) as [number, number, number, number];
  const [clothes, shoes, toys, books] = [1, 2, 3, 4].map((c) => f('Sales', c) - f('Variable cost', c)) as [number, number, number, number];
  const pay = own.reduce((a, b) => a + b, 0);
  const today = clothes + shoes + toys + books - pay;
  const less = 1 - g(/shoes lose (\d+)%/) / 100;
  const one = clothes * (1 + g(/clothes would go up by (\d+)%/) / 100) + shoes * less + books - pay + own[2] - g(/needed at ₹ ([\d,]+)/);
  const rent = g(/café for ₹ ([\d,]+)/);
  const two = clothes + shoes * less + books * (1 + g(/books by (\d+)%/) / 100) - pay + own[2] + rent;
  const many = 1 + g(/sold would go up by (\d+)%/) / 100;
  const three = today - toys + many * (f('Sales', 3) * (1 - g(/prices by (\d+)%/) / 100) - f('Variable cost', 3));
  const size = (x: number) => Math.round(Math.abs(x - today));
  return agrees(s, { margin: toys - own[2], one: size(one), two: size(two), three: size(three), turn: Math.round(rent + Math.max(one, three, today) - two) });
}

export const toysUnit = unitsFor('K11')(1, 'A department that shows a loss, and three proposals', 'What the department brings, three plans against today, the rent that turns the choice, and a recommendation', { build, verify });
