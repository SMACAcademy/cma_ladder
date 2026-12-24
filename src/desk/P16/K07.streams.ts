/** K07.d1, a whole question: two value streams, the profit in the accounts, the usual report, and whether the weaker stream should be closed. */
import { table } from '@/content/rich';
import type { Rng } from '@/generators/rng';
import { wholeQuestion } from '../desk';
import type { DeskSheet } from '../types';
import { grab } from '../P08/C22.kit';
import { amount, answerText, at, cellsOf, patient } from './K06.kit';
import { agrees, clean, inr, num, step, unitsFor } from './kit';

const CASTS = [
  { firm: 'Mrinal Homeware', a: 'Kettles', b: 'Toasters', other: 'toasters' },
  { firm: 'Suvarna Furniture', a: 'Desks', b: 'Shelves', other: 'shelves' },
  { firm: 'Tejasvi Tools', a: 'Drills', b: 'Saws', other: 'saws' },
  { firm: 'Urmila Cycles', a: 'Bicycles', b: 'Trailers', other: 'trailers' },
  { firm: 'Vibhuti Lights', a: 'Wall lamps', b: 'Torches', other: 'torches' },
] as const;

function build(rng: Rng): DeskSheet | null {
  const c = rng.pick(CASTS);
  const K = 1_000;
  const hall = rng.pick([2_000, 2_400, 3_000, 4_000]);
  const perM = rng.pick([80, 100, 120, 150]);
  const make = (sales: number, material: number, pay: number, machines: number, m2: number) => ({ sales, material, pay, machines, m2, space: m2 * perM });
  const saleA = rng.step(1_500, 3_000, 100) * K;
  const saleB = rng.step(600, 1_400, 100) * K;
  const part = (sale: number, low: number, high: number) => Math.round((sale * rng.int(low, high)) / 100 / 5_000) * 5_000;
  const a = make(saleA, part(saleA, 40, 48), part(saleA, 14, 20), part(saleA, 6, 10), Math.round((hall * rng.pick([0.4, 0.45, 0.5])) / 50) * 50);
  // Dear work: sales may not even cover the costs that end with the stream.
  const dear = rng.bool() ? 4 : 0;
  const b = make(saleB, part(saleB, 46 + dear, 54 + dear), part(saleB, 20 + 2 * dear, 26 + 2 * dear), part(saleB, 11 + dear, 16 + dear), Math.round((hall * rng.pick([0.2, 0.25, 0.3])) / 50) * 50);
  const rent = hall * perM;
  const idle = rent - a.space - b.space;
  const firm = rng.step(150, 400, 10) * K;
  const open = rng.step(500, 1_200, 10) * K;
  const end = open - rng.pick([1, 1, -1]) * rng.step(60, 220, 10) * K;
  const costOf = (x: typeof a) => x.material + x.pay + x.machines + x.space;
  const [costA, costB] = [costOf(a), costOf(b)];
  const [profitA, profitB] = [saleA - costA, saleB - costB];
  const rest = firm + idle;
  const before = profitA + profitB - rest;
  const accounts = before + end - open;
  const share = (rest * saleB) / (saleA + saleB);
  const usual = profitB - share;
  const ends = b.material + b.pay + b.machines;
  const stay = saleB - ends;
  if (!clean(share, idle) || accounts < 50 * K || usual > -20 * K || profitA < 100 * K || Math.abs(stay) < 25 * K || Math.abs(profitB) < 5 * K) return null;
  const keep = stay > 0;
  const word = (x: number) => (x < 0 ? `a loss of ${inr(-x)}` : `a profit of ${inr(x)}`);
  const cell = (x: number) => (x < 0 ? `−${num(-x)}` : num(x));
  return {
    prompt: {
      text: `${c.firm} has two value streams, “${c.a}” and “${c.b}”, in one hall of ${num(hall)} square metres. The hall is leased at ${inr(rent)} a month. The board, the audit and the yearly accounts cost ${inr(firm)} a month.\n\nThe value of all stock at full cost was ${inr(open)} at the start of the month and ${inr(end)} at its end. The statements of the streams charge all costs of the month at once.\n\nThe usual report spreads all costs that belong to no stream over the streams by sales. The finance head reads it and says: “${c.b} make a loss. We should give them up.” Without this stream, its material, pay and machines would no longer cost anything. The lease and the other costs would go on, and nobody else would use the space. In the next year, neither prices nor costs of the streams can be changed, no more of “${c.a}” can be sold, and no other product is ready.\n\n(a) Draw up the statements of both value streams for the month. (4 marks)\n(b) Lead from them to the profit in the accounts of the firm. (3 marks)\n(c) What does the usual report show for “${c.b}”? (2 marks)\n(d) How would the monthly profit of the firm change without “${c.b}”? Leave the change in stock aside. (2 marks)\n(e) Answer the finance head, and say what each of the three figures for “${c.b}” is good for. (3 marks)`,
      tables: [table(['For the month (₹)', c.a, c.b], [
        ['Sales', num(a.sales), num(b.sales)],
        ['Material used', num(a.material), num(b.material)],
        ['Pay of all who work for the stream', num(a.pay), num(b.pay)],
        ['Machines and repairs', num(a.machines), num(b.machines)],
        ['Space used (square metres)', num(a.m2), num(b.m2)],
      ])],
    },
    conventions: ['A stream is charged for the space that it uses, at the lease for a square metre. Space that nobody uses is a cost of the firm.', 'Sales, costs and space of the month are typical of the next year. Ignore tax.'],
    checkpoints: [
      amount('costA', `${c.a}: all costs of the stream`, costA, 'Material, pay, machines and the space used.'),
      amount('costB', `${c.b}: all costs of the stream`, costB, 'Square metres used × lease for a square metre, with the other three.'),
      amount('rest', 'Costs that belong to no stream', rest, 'Board, audit and accounts, but also the space that nobody uses.'),
      amount('accounts', 'Profit in the accounts', accounts, 'Both streams less the costs of the firm, then the change in stock.', (own) => saleA + saleB - (own.costA ?? 0) - (own.costB ?? 0) - (own.rest ?? 0) + end - open),
      amount('usual', `Usual report: loss of “${c.b}”`, -usual, 'The costs that belong to no stream are spread by sales.', (own) => (own.costB ?? 0) + ((own.rest ?? 0) * saleB) / (saleA + saleB) - saleB),
      amount('change', `Change in the monthly profit without “${c.b}” (amount only)`, Math.abs(stay), 'Which costs end, and which go on?', (own) => Math.abs(saleB - ((own.costB ?? 0) - b.space))),
    ],
    answer: [
      { text: `**(a) Statements of the value streams**\nLease for a square metre: ${inr(rent)} ÷ ${num(hall)} = ${inr(perM)}.`, tables: [{ caption: 'Value streams (₹)', head: ['Item', c.a, c.b], rows: [['Sales', num(saleA), num(saleB)], ['Material used', num(a.material), num(b.material)], ['Pay', num(a.pay), num(b.pay)], ['Machines and repairs', num(a.machines), num(b.machines)], ['Space used', num(a.space), num(b.space)], ['All costs', num(costA), num(costB)], ['Profit of the stream', cell(profitA), cell(profitB)]] }] },
      { text: '**(b) From the streams to the accounts**', tables: [{ caption: 'Profit of the firm (₹)', head: ['Item', 'Amount'], rows: [['Both streams', cell(profitA + profitB)], ['Less board, audit and yearly accounts', num(firm)], [`Less space that nobody uses (${num(hall - a.m2 - b.m2)} square metres)`, num(idle)], ['Before the change in stock', cell(before)], [end < open ? 'Less fall in stock' : 'Add rise in stock', num(Math.abs(end - open))], ['Profit in the accounts', num(accounts)]] }] },
      { text: `Costs that belong to no stream: ${inr(firm)} + ${inr(idle)} = ${inr(rest)}.` },
      { text: `**(c) The usual report**\nShare of “${c.b}”: ${inr(rest)} × ${num(saleB)} ÷ ${num(saleA + saleB)} = ${inr(share)}. ${profitB < 0 ? `Loss of the stream ${inr(-profitB)} + ${inr(share)}` : `${inr(share)} − profit of the stream ${inr(profitB)}`} = **a loss of ${inr(-usual)}**.` },
      { text: `**(d) Without “${c.b}”**\nSales of ${inr(saleB)} would end, and costs of ${inr(b.material)} + ${inr(b.pay)} + ${inr(b.machines)} = ${inr(ends)}. The profit of the firm would ${keep ? 'fall' : 'rise'} by **${inr(Math.abs(stay))}** a month.` },
      {
        text: [
          '**(e) Answer to the finance head**',
          keep
            ? `**Do not give up “${c.b}” now.** The firm would lose ${inr(stay)} a month. The usual report charges it with ${inr(share)} for costs that would go on, and ${inr(b.space)} for space that must be paid for in any case.`
            : `**Giving up “${c.b}” is right, but not because of the usual report.** Its sales do not even cover the costs that would end with it. The firm gains ${inr(-stay)} a month. The loss in the usual report is much larger, but ${inr(share + b.space)} of it is for space and for the firm as a whole. This would go on, and “${c.a}” would have to earn it.`,
          `**The three figures.** The usual report spreads costs that ${c.other} do not cause. It is no guide for this decision. The statement of the stream shows ${word(profitB)}. It tells the people of the stream whether all that they use is earned. The change of ${inr(Math.abs(stay))} answers the question that is asked here: what would be different?`,
          keep
            ? `**What next.** ${profitB < 0 ? 'In the long run, the stream should earn its space as well.' : 'In the long run, both streams together must cover the costs of the firm.'} If another use for the space is found, or if prices and costs can be changed, the matter should be looked at again.`
            : `**What next.** Customers of “${c.b}” should be told in time, and a use for the ${num(b.m2)} square metres should be sought. It would add to the gain.`,
          `**A word on stock.** ${end < open ? `Stock fell by ${inr(open - end)}. This lowers the profit in the accounts, but says nothing against the work of the year.` : `Stock grew by ${inr(end - open)}. This raises the profit in the accounts, though nothing more was sold.`} A line of its own makes this plain.`,
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `Space at ${inr(perM)} a square metre, and all costs of “${c.a}”: ${inr(costA)}`),
      step(1, `All costs of “${c.b}”: ${inr(costB)}, with ${word(profitB)}`),
      step(0.5, `Costs that belong to no stream: ${inr(rest)}, unused space included`),
      step(0.5, `${end < open ? 'Fall in stock taken off' : 'Rise in stock added'}: ${inr(Math.abs(end - open))}`),
      step(0.5, `Profit in the accounts: ${inr(accounts)}`),
      step(1, `Usual report: share of ${inr(share)} and a loss of ${inr(-usual)}`),
      step(1, `Without the stream: profit ${keep ? 'falls' : 'rises'} by ${inr(Math.abs(stay))}`),
      step(1, `Clear answer: ${keep ? 'keep the stream' : 'give the stream up'}, as only costs that end count`),
      step(0.5, 'What each of the three figures is good for'),
    ],
    watch: [
      'Space that nobody uses must not be pushed into the streams.',
      'The lease goes on if a stream is closed. It is no saving.',
      'A cost that is spread by sales does not end when the sales end.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [sales, material, pay, machines, m2] = ['Sales', 'Material used', 'Pay of all who work for the stream', 'Machines and repairs', 'Space used (square metres)'].map((l) => cellsOf(s, l)) as [number[], number[], number[], number[], number[]];
  const g = (re: RegExp) => grab(s, re);
  const [hall, rent, firm, open, end] = [g(/one hall of ([\d,]+)/), g(/leased at ₹ ([\d,]+)/), g(/accounts cost ₹ ([\d,]+)/), g(/full cost was ₹ ([\d,]+)/), g(/and ₹ ([\d,]+) at its end/)];
  const direct = [0, 1].map((i) => at(material, i) + at(pay, i) + at(machines, i));
  const cost = direct.map((x, i) => x + (rent * at(m2, i)) / hall);
  const rest = firm + rent * (1 - (at(m2, 0) + at(m2, 1)) / hall);
  const all = at(sales, 0) + at(sales, 1);
  // The accounts, straight from all payments: sales − everything spent + change in stock.
  const accounts = all - at(direct, 0) - at(direct, 1) - rent - firm + end - open;
  const stay = at(sales, 1) - at(direct, 1);
  return answerText(s).includes(stay > 0 ? '**Do not give up' : '**Giving up')
    && agrees(s, { costA: at(cost, 0), costB: at(cost, 1), rest, accounts, usual: at(cost, 1) + (rest * at(sales, 1)) / all - at(sales, 1), change: Math.abs(stay) });
}

export const streamsUnit = wholeQuestion(unitsFor('K07')(1, 'Two streams and a loss on paper', 'Statements of two value streams, the profit in the accounts, the usual report, and whether a stream should be given up', { build: patient(build, 1500), verify }));
