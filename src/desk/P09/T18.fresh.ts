/** T18.d1 and T18.d2: two quantities of goods that spoil over the same six days, and a cash balance over six weeks. */
import { balances, drawn, expectedValue, freshRun } from '@/engine/operations/simulation';
import type { Rng } from '@/generators/rng';
import { SHARING, chanceTable, drawChances, drawNumbers, drawValues, numberTable, plain } from '@/generators/T/T18.shared';
import type { DeskSheet } from '../types';
import { agrees, clean, inr, num, step, unitsFor } from './kit';
import { grab, plainCheck, rupeeCheck } from './T16.kit';
import { add, drawAgain, plus, rangeTable, valuesOf } from './T18.kit';

const unitOf = unitsFor('T18');
const at = (xs: readonly number[], i: number) => xs[i] as number;

// ---------------------------------------------------------------- d1: two quantities

const STALLS = [
  { firm: 'Kusum Flowers', goods: 'garlands', one: 'garland', after: 'faded garlands go to a dye maker' },
  { firm: 'Annapurna Bakery', goods: 'cakes', one: 'cake', after: 'old cakes go to a farm as feed' },
  { firm: 'Vatika Salads', goods: 'fruit bowls', one: 'bowl', after: 'what is left goes to a juice stall' },
  { firm: 'Metro News Corner', goods: 'magazines', one: 'magazine', after: 'old copies are sold as waste paper' },
  { firm: 'Himkan Ices', goods: 'ice cream cups', one: 'cup', after: 'soft cups are sold to a canteen' },
] as const;

function buildStall(rng: Rng): DeskSheet | null {
  const s = rng.pick(STALLS);
  const chances = drawChances(rng, 4);
  if (!chances) return null;
  const values = drawValues(rng, 4, [20, 30, 40, 50, 60], [10, 20]);
  const numbers = drawNumbers(rng, 6);
  const run = drawn(values, chances, numbers);
  const [q1, q2] = [at(values, 1), at(values, 2)];
  const cost = rng.int(12, 60);
  const price = cost + rng.int(5, 40);
  const scrap = rng.int(2, 10);
  const [a, b] = [q1, q2].map((q) => {
    const days = freshRun(q, run, { price, cost, scrap });
    return { q, days, sold: add(days.map((d) => d.sold)), left: add(days.map((d) => d.left)), profit: add(days.map((d) => d.profit)) };
  }) as [Plan, Plan];
  const long = expectedValue(values, chances);
  if (new Set(run).size < 3 || a.left === 0 || a.sold === b.sold || !clean(a.profit, b.profit) || Math.min(a.profit, b.profit, Math.abs(a.profit - b.profit)) <= 100) return null;
  const best = a.profit > b.profit ? a : b;
  const profitOf = (p: Plan, sold: number) => sold * price + (6 * p.q - sold) * scrap - 6 * p.q * cost;
  const line = (p: Plan) => `Sales ${p.sold} × ${inr(price)} = ${inr(p.sold * price)}; left over ${6 * p.q} − ${p.sold} = ${p.left}, at ${inr(scrap)}: ${inr(p.left * scrap)}; bought 6 × ${p.q} × ${inr(cost)} = ${inr(6 * p.q * cost)}\nProfit: ${inr(p.sold * price)} + ${inr(p.left * scrap)} − ${inr(6 * p.q * cost)} = **${inr(p.profit)}**`;
  return {
    prompt: {
      text: `${s.firm} buys ${s.goods} every morning at ${inr(cost)} each and sells them at ${inr(price)}. They do not keep: ${s.after} at ${inr(scrap)} each. The first table shows how often each demand occurs, and the second gives random numbers for six days.\n\n(a) Share out the numbers 00 to 99 and find the demand of the six days.\n(b) Find the profit of the six days if ${q1} are bought every morning.\n(c) Do the same for ${q2} a day.\n(d) Which quantity do you advise? Compare the average demand of the six days with the expected demand, and say how far the result can be trusted.`,
      tables: [chanceTable(`Demand (${s.goods})`, values, chances), numberTable('Day', [['Random number', numbers]])],
    },
    conventions: [SHARING, 'Demand that cannot be met is lost, without further cost.'],
    checkpoints: [
      plainCheck('demand', 'Total demand of the six days', add(run), 'Find the range of each number, and add up the six demands.'),
      plainCheck('sold1', `Sold in six days with ${q1} a day`, a.sold, 'On each day the smaller of demand and stock.'),
      rupeeCheck('profit1', `Profit with ${q1} a day`, a.profit, 'Sales and scrap, less all goods bought.', (own) => profitOf(a, own.sold1 ?? 0)),
      plainCheck('sold2', `Sold in six days with ${q2} a day`, b.sold, 'On each day the smaller of demand and stock.'),
      rupeeCheck('profit2', `Profit with ${q2} a day`, b.profit, 'Sales and scrap, less all goods bought.', (own) => profitOf(b, own.sold2 ?? 0)),
      rupeeCheck('gap', 'Difference between the two profits', Math.abs(a.profit - b.profit), 'The larger profit less the smaller one.', (own) => Math.abs((own.profit1 ?? 0) - (own.profit2 ?? 0))),
    ],
    answer: [
      { text: '**(a) Ranges and demand**', tables: [rangeTable('Demand', values, chances)] },
      {
        text: '**The six days**',
        tables: [{
          head: ['Day', 'Random number', 'Demand', `Sold of ${q1}`, `Sold of ${q2}`],
          rows: [...run.map((d, i) => [String(i + 1), String(numbers[i]).padStart(2, '0'), String(d), String(a.days[i]?.sold), String(b.days[i]?.sold)]), ['**Total**', '', `**${num(add(run))}**`, `**${num(a.sold)}**`, `**${num(b.sold)}**`]],
        }],
      },
      { text: `**(b) ${q1} a day**\n${line(a)}` },
      { text: `**(c) ${q2} a day**\n${line(b)}` },
      { text: `**(d) Advice**\nBuying **${best.q} a day** brings ${inr(Math.abs(a.profit - b.profit))} more in these six days.\nAverage demand in the run: ${num(add(run))} ÷ 6 = ${plain(Math.round((add(run) / 6) * 10) / 10)}. Expected demand: ${values.map((v, i) => `${v} × ${chances[i]}%`).join(' + ')} = ${plain(long)}.\nSix days are a small sample, and other random numbers could turn the result round. The firm should run the model for some hundred days before it decides, with the same numbers for both quantities.` },
    ],
    guide: [
      step(1, 'Ranges of the random numbers without gap or overlap'),
      step(1, `Demand of the six days: ${run.join(', ')}`),
      step(1, `${num(a.sold)} sold and ${num(a.left)} left with ${q1} a day`),
      step(1, `Profit of ${inr(a.profit)} with ${q1} a day`),
      step(1, `${num(b.sold)} sold and ${num(b.left)} left with ${q2} a day`),
      step(1, `Profit of ${inr(b.profit)} with ${q2} a day`),
      step(0.5, `Advises ${best.q} a day`),
      step(0.5, 'Says that six days are too few, with the average and the expected demand'),
    ],
    watch: [
      'A range ends one below the sum of the chances. The next one begins with that sum.',
      'Compare demand and stock on each day. The totals of the six days hide what is left over.',
      'All goods bought are paid for, not only those sold.',
    ],
  };
}
/** Six days with one quantity. */
interface Plan {
  q: number;
  days: ReturnType<typeof freshRun>;
  sold: number;
  left: number;
  profit: number;
}

function verifyStall(s: DeskSheet): boolean {
  const run = valuesOf(s, 0, 1);
  const [cost, price, scrap] = [grab(s, /morning at ₹ ([\d,]+)/), grab(s, /sells them at ₹ ([\d,]+)/), grab(s, /: .* at ₹ ([\d,]+) each\. The first/)];
  const plan = (q: number) => {
    // Piece by piece: each one is sold if somebody asks for it, and scrapped if not.
    let [sold, profit] = [0, 0];
    for (const d of run) for (let k = 1; k <= q; k++) { sold += k <= d ? 1 : 0; profit += (k <= d ? price : scrap) - cost; }
    return { sold, profit };
  };
  const [a, b] = [plan(grab(s, /if (\d+) are bought/)), plan(grab(s, /same for (\d+) a day/))];
  return agrees(s, { demand: add(run), sold1: a.sold, profit1: a.profit, sold2: b.sold, profit2: b.profit, gap: Math.abs(a.profit - b.profit) });
}

export const stallUnit = unitOf(1, 'Two quantities over six simulated days', 'Ranges of random numbers, six days of demand, the profit of two plans, and how far to trust it', { build: drawAgain(buildStall), verify: verifyStall });

// ---------------------------------------------------------------- d2: cash over six weeks

const FIRMS = ['Triveni Transport', 'Alaknanda Printers', 'Rudra Fabricators', 'Sneha Toys', 'Mohini Sarees', 'Jyoti Caterers'] as const;

function buildCash(rng: Rng): DeskSheet | null {
  const [c1, c2] = [drawChances(rng, 4), drawChances(rng, 4)];
  if (!c1 || !c2) return null;
  const [v1, v2] = [drawValues(rng, 4, [40, 50, 60], [10, 20]), drawValues(rng, 4, [40, 50, 60, 70], [10, 20])];
  const [n1, n2] = [drawNumbers(rng, 6), drawNumbers(rng, 6)];
  const [r, p] = [drawn(v1, c1, n1), drawn(v2, c2, n2)];
  const open = rng.step(30, 90, 10);
  const line = balances(open, r, p);
  const [close, low] = [at(line, 5), Math.min(...line)];
  const [e1, e2] = [expectedValue(v1, c1), expectedValue(v2, c2)];
  const hope = Math.round((open + 6 * (e1 - e2)) * 1e6) / 1e6;
  if (low >= 0 || close <= 0 || !clean(close, hope, -low) || hope === close || add(r) === add(p)) return null;
  const show = (b: number) => (b < 0 ? `−${num(-b)}` : num(b));
  const week = line.indexOf(low) + 1;
  const bad = line.filter((b) => b < 0).length;
  return {
    prompt: {
      text: `${rng.pick(FIRMS)} has ₹ ${open} thousand in the bank. Receipts and payments of a week vary by chance, and they do not depend on each other. The tables give the chances and random numbers for six weeks.\n\n(a) Share out the numbers 00 to 99 for receipts and for payments.\n(b) Simulate the six weeks. Show receipts, payments and the balance at the end of each week.\n(c) In how many of the weeks does the firm end with a loan from the bank, and how large must the limit for the loan be?\n(d) What balance would you expect after six weeks from the average receipts and payments? Why is this figure of no help for part (c)?`,
      tables: [chanceTable('Receipts (₹ thousand)', v1, c1), chanceTable('Payments (₹ thousand)', v2, c2), numberTable('Week', [['Number for receipts', n1], ['Number for payments', n2]])],
    },
    conventions: [SHARING, 'All amounts are in thousands of rupees. If the money is not enough, the bank lends the rest. Interest is left out.'],
    checkpoints: [
      plainCheck('in', 'Receipts of the six weeks (₹ thousand)', add(r), 'Use the first table and the first row of random numbers.'),
      plainCheck('out', 'Payments of the six weeks (₹ thousand)', add(p), 'Use the second table and the second row of random numbers.'),
      plainCheck('close', 'Balance at the end of week 6 (₹ thousand)', close, 'Opening balance, plus all receipts, less all payments.', (own) => open + (own.in ?? 0) - (own.out ?? 0)),
      plainCheck('loan', 'Limit needed for the loan (₹ thousand)', -low, 'Look for the lowest balance of the six weeks.'),
      plainCheck('hope', 'Expected balance after six weeks (₹ thousand)', hope, 'Weigh receipts and payments with their chances. The difference of a week comes six times.'),
      plainCheck('gap', 'Difference between the simulated and the expected balance (₹ thousand)', Math.abs(close - hope), 'Compare the two balances after week 6.', (own) => Math.abs((own.close ?? 0) - (own.hope ?? 0))),
    ],
    answer: [
      { text: '**(a) Ranges**', tables: [rangeTable('Receipts', v1, c1), rangeTable('Payments', v2, c2)] },
      {
        text: '**(b) Six weeks (₹ thousand)**',
        tables: [{
          head: ['Week', 'Numbers', 'Receipts', 'Payments', 'Balance at the end'],
          rows: [['Opening', '', '', '', String(open)], ...line.map((b, i) => [String(i + 1), `${String(n1[i]).padStart(2, '0')} and ${String(n2[i]).padStart(2, '0')}`, String(r[i]), String(p[i]), show(b)]), ['**Total**', '', `**${num(add(r))}**`, `**${num(add(p))}**`, '']],
        }],
      },
      { text: `Check: ${open} + ${num(add(r))} − ${num(add(p))} = **${num(close)}**` },
      { text: `**(c) Loan**\n${bad === 1 ? 'One week ends' : `${bad} weeks end`} with a loan. The lowest balance is ${show(low)}, at the end of week ${week}. The limit must be at least **₹ ${num(-low)} thousand**.` },
      { text: `**(d) Expected balance**\nReceipts of a week: ${v1.map((v, i) => `${v} × ${c1[i]}%`).join(' + ')} = ${plain(e1)}\nPayments of a week: ${v2.map((v, i) => `${v} × ${c2[i]}%`).join(' + ')} = ${plain(e2)}\nAfter six weeks: ${open} + 6 × (${plain(e1)} − ${plain(e2)}) = **${show(hope)}**\nThe simulated balance differs from this by ${num(Math.abs(close - hope))}. Averages say nothing about the order of good and bad weeks. A loan is needed when payments bunch together, and only a run week by week shows this. For a safe limit, the firm should simulate many such periods.` },
    ],
    guide: [
      step(1, 'Ranges for receipts and for payments'),
      step(1, `Receipts of the six weeks: ${plus(r)} = ${num(add(r))}`),
      step(1, `Payments of the six weeks: ${plus(p)} = ${num(add(p))}`),
      step(1, `Balances carried from week to week, ${num(close)} at the end`),
      step(1, `Loan in ${bad} of the weeks, and a limit of ${num(-low)} from the lowest balance`),
      step(1, `Expected balance of ${show(hope)} after six weeks`),
      step(1, 'Says that averages hide the order of good and bad weeks'),
    ],
    watch: [
      'Do not mix up the two rows of random numbers. Each belongs to its own table.',
      'Carry a balance below nil forward too. The loan of one week is part of the next one.',
      'The limit for the loan depends on the lowest balance, not on the last one.',
    ],
  };
}

function verifyCash(s: DeskSheet): boolean {
  const [r, p] = [valuesOf(s, 0, 2, 0), valuesOf(s, 1, 2, 1)];
  const open = grab(s, /has ₹ (\d+) thousand/);
  const ends = r.map((_, i) => open + add(r.slice(0, i + 1)) - add(p.slice(0, i + 1)));
  const mean = (t: number) => (s.prompt.tables?.[t]?.rows ?? []).reduce((a, [v, c]) => a + (Number(v) * parseInt(c ?? '', 10)) / 100, 0);
  const hope = Math.round((open + 6 * mean(0) - 6 * mean(1)) * 1e6) / 1e6;
  return agrees(s, { in: add(r), out: add(p), close: at(ends, 5), loan: Math.max(...ends.map((b) => -b)), hope, gap: Math.abs(at(ends, 5) - hope) });
}

export const cashUnit = unitOf(2, 'Cash over six simulated weeks', 'Two tables of chances, a balance from week to week, the limit for a loan, and what averages hide', { build: drawAgain(buildCash), verify: verifyCash });
