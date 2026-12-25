/** V16.d1, a whole question: losses by class, order of payment, the risk that the lender keeps, and advice to a careful investor. */
import { fill, holdingMonths, proRata, retentionPct } from '@/engine/investment/securitisation';
import type { Rng } from '@/generators/rng';
import { wholeQuestion } from '../desk';
import type { Checkpoint, DeskSheet } from '../types';
import { agrees, grab, inr, num, onEdge, patient, step, unitsFor } from './V13.kit';

const CASTS = [
  { firm: 'Vindhya Wheels Finance', buyer: 'a pension fund' },
  { firm: 'Gomti Asset Credit', buyer: 'an insurance company' },
  { firm: 'Palash Finance', buyer: 'a provident fund' },
  { firm: 'Sahyadri Loans', buyer: 'an insurance company' },
  { firm: 'Chilika Credit', buyer: 'a pension fund' },
] as const;
const POOLS = [
  { loans: 'truck loans', months: 48, home: false },
  { loans: 'car loans', months: 60, home: false },
  { loans: 'loans on machines', months: 36, home: false },
  { loans: 'two-wheeler loans', months: 24, home: false },
  { loans: 'loans on phones and fridges', months: 18, home: false },
  { loans: 'home loans', months: 180, home: true },
] as const;

/** A sum in lakhs of rupees to be typed in. */
export const lakhs = (id: string, label: string, value: number, look: string, fromOwn?: Checkpoint['fromOwn'], tolerance = 0): Checkpoint => ({
  id, label: `${label}, in lakh of rupees`, unit: 'plain', value, tolerance, look, ...(fromOwn ? { fromOwn } : {}),
});
export const lakh = (x: number): string => `${inr(x)} lakh`;
const one = (x: number): string => `${num(Math.floor(x))}.${Math.round(x * 10) % 10}%`;

interface Facts { a: number; b: number; c: number; spread: number; cover: number; fail: number; lost: number; back: number; months: number; home: boolean }
function sums({ a, b, c, spread, cover, fail, lost, back, months, home }: Facts) {
  const pool = a + b + c;
  const layers = [spread, c, cover, b, a];
  const usual = (pool * fail * lost) / 10_000;
  const crisis = usual * 3;
  const [rank, rata] = [fill(back, [a, b, c]), proRata(back, [a, b, c])];
  const least = (pool * retentionPct(months, home)) / 100;
  const left = pool - back;
  return {
    pool, usual, crisis, low: fill(usual, layers), high: fill(crisis, layers), aRank: a - (rank[0] ?? 0), aRata: a - (rata[0] ?? 0), least, left,
    front: ((b + c) / pool) * 100, frontRank: ((b + c) / left) * 100,
  };
}

function build(rng: Rng): DeskSheet | null {
  const [who, p] = [rng.pick(CASTS), rng.pick(POOLS)];
  const pool = rng.step(10_000, 40_000, 2_000);
  const [cPct, bPct] = [rng.int(6, 9), rng.pick([8, 10, 12])];
  const [c, b] = [(pool * cPct) / 100, (pool * bPct) / 100];
  const a = pool - b - c;
  const [spread, cover] = [(pool * rng.pick([2, 3, 4])) / 100, (pool * rng.pick([2, 3])) / 100];
  const [fail, lost] = [rng.int(6, 11), rng.pick([40, 50, 60, 70])];
  const back = (pool * rng.pick([20, 25, 30])) / 100;
  const s = sums({ a, b, c, spread, cover, fail, lost, back, months: p.months, home: p.home });
  const hitB = s.high[3] ?? 0;
  const partB = (hitB / b) * 100;
  if (partB < 15 || partB > 90 || (s.low[1] ?? 0) <= 0 || (s.low[2] ?? 0) > 0 || onEdge(partB * 10, s.frontRank * 10)) return null;
  const enough = c > s.least;
  const gap = Math.abs(c - s.least);
  // Counting the guarantee or the spread as risk kept must not lead to the same gap.
  if ([cover, spread, cover + spread].some((x) => Math.abs(Math.abs(c + x - s.least) - gap) < 1)) return null;
  const pct = retentionPct(p.months, p.home);
  const names = ['Excess spread', 'Class C', 'Guarantee', 'Class B', 'Class A'];
  const sizes = [spread, c, cover, b, a];
  return {
    prompt: {
      text: `${who.firm} plans to sell ${p.loans} with a book value of ${lakh(pool)} to a trust. All loans were given for ${p.months} months. The trust issues three classes of certificates.\n- Losses are borne in this order: the excess spread, class C, a guarantee given by a bank that has nothing else to do with the deal, class B, class A.\n- ${who.firm} keeps the whole of class C. Classes A and B are sold.\n- In usual times, ${fail}% of the loans are expected to fail, and ${100 - lost}% of a failed loan is recovered. In a crisis, three times as many fail, with the same recovery.\n- In the first year, borrowers are expected to pay back ${lakh(back)}.\n\n(a) Work out the loss in usual times and in a crisis, and show who bears it.\n(b) What share of its money does the holder of class B lose in the crisis?\n(c) What is still owed on class A after the first year if principal is paid by rank, and if it is paid in proportion? What do the two ways mean for the safety of class A?\n(d) How much of the risk must ${who.firm} keep at least, and is class C enough? For how long must it have held the loans before the sale?\n(e) ${who.buyer.replace(/^a/, 'A')} thinks of buying class A. Advise it.`,
      tables: [{ head: ['Who bears losses', 'Size (₹ lakh)'], rows: names.map((n, i) => [n, num(sizes[i] ?? 0)]) }],
    },
    conventions: ['The RBI’s rules in force in December 2026 apply. Take the excess spread as a sum for the whole life of the deal, which bears losses only and is no part of the risk to be kept.', 'For (c), no loan has failed yet.'],
    checkpoints: [
      lakhs('crisis', 'Loss of the pool in a crisis', s.crisis, 'Loans that fail × the part that is not recovered.'),
      lakhs('hitB', 'Loss of class B in a crisis', hitB, 'Take off the spread, class C and the guarantee first.', (o) => Math.min(b, Math.max(0, (o.crisis ?? 0) - spread - c - cover))),
      lakhs('rank', 'Owed on class A after a year, paid by rank', s.aRank, 'All that comes back goes to class A.'),
      lakhs('rata', 'Owed on class A after a year, paid in proportion', s.aRata, 'Class A gets its share of the pool.'),
      lakhs('least', 'Least risk to be kept', s.least, 'The share depends on the term of the loans, and on whether they are home loans.'),
      lakhs('gap', 'Class C against this least sum, without a sign', gap, 'Class C less the least sum.', (o) => Math.abs(c - (o.least ?? 0))),
    ],
    answer: [
      {
        text: `**(a) Losses**\nUsual times: ${num(pool)} × ${fail}% × ${lost}% = **${lakh(s.usual)}**.\nCrisis: three times as much, **${lakh(s.crisis)}**.`,
        tables: [{ head: ['₹ lakh', 'Size', 'Usual times', 'Crisis'], rows: names.map((n, i) => [n, num(sizes[i] ?? 0), num(s.low[i] ?? 0), num(s.high[i] ?? 0)]) }],
      },
      { text: `**(b) Class B in the crisis**\nBefore it stand ${num(spread)} + ${num(c)} + ${num(cover)} = ${lakh(spread + c + cover)}. The rest, ${num(s.crisis)} − ${num(spread + c + cover)} = **${lakh(hitB)}**, falls on class B. This is ${num(hitB)} ÷ ${num(b)} = **${one(partB)}** of its money. Class A loses nothing.` },
      { text: `**(c) Order of payment**\nBy rank: ${num(a)} − ${num(back)} = **${lakh(s.aRank)}**. Classes B and C are now ${num(b + c)} of ${num(s.left)}, or ${one(s.frontRank)} of the pool, after ${num(s.front)}% at the start.\nIn proportion: ${num(a)} − ${num(back)} × ${num(a)} ÷ ${num(pool)} = **${lakh(s.aRata)}**. The share of B and C stays at ${num(s.front)}%.\nPayment by rank makes class A safer from year to year. Payment in proportion does not, and it pays money to class C that might be needed for later losses.` },
      { text: `**(d) Risk to be kept**\n${p.home ? 'Home loans, whatever their term' : p.months > 24 ? 'Loans of more than 24 months' : 'Loans of up to 24 months'}: ${pct}% of the book value, ${num(pool)} × ${pct}% = **${lakh(s.least)}**.\n${enough ? `Class C of ${lakh(c)} is enough, with ${lakh(gap)} to spare.` : `Class C of ${lakh(c)} is **not enough**. ${who.firm} has to keep **${lakh(gap)}** more. Above the first 5%, it is free to choose the classes.`} It may neither sell nor hedge this part. Its whole share in the deal may not exceed 20%.\nEach loan must have been held for at least ${holdingMonths(p.months)} months.` },
      { text: `**(e) Advice**\n**Class A suits a careful investor, if principal is paid by rank.** Losses would have to pass ${lakh(spread + c + cover + b)} before class A loses anything. This is ${one((spread + c + cover + b) / pool * 100)} of the pool, while the crisis costs ${one((s.crisis / pool) * 100)}.\nBefore buying, it should ask how earlier pools of ${who.firm} have done, whether many borrowers live in one region or work in one trade, how good the bank behind the guarantee is, and what happens if borrowers repay early. A good grade does not replace these questions.` },
    ],
    guide: [
      step(1, `Losses of ${lakh(s.usual)} and ${lakh(s.crisis)}, with the recovery taken off`),
      step(1, 'Table that fills the five layers in the right order'),
      step(1, `Class B loses ${lakh(hitB)}, shown as a share of its size`),
      step(1, `Class A stands at ${lakh(s.aRank)} by rank and at ${lakh(s.aRata)} in proportion`),
      step(1, 'Share of the lower classes grows by rank and stays the same in proportion'),
      step(1, `Least risk of ${lakh(s.least)} compared with class C, and ${holdingMonths(p.months)} months of holding`),
      step(1, 'Advice that uses the cushion and the crisis, with at least two questions about the pool'),
    ],
    watch: ['A failed loan is not a full loss. Take off what is recovered.', 'Losses climb from the bottom, payments run from the top.', 'The guarantee comes from a stranger to the deal, so it does not count as risk kept by the lender. Nor does the excess spread.'],
  };
}

function verify(s: DeskSheet): boolean {
  const cell = (i: number) => Number((s.prompt.tables?.[0]?.rows[i]?.[1] ?? '').replace(/,/g, ''));
  const [spread, c, cover, b, a] = [0, 1, 2, 3, 4].map(cell) as [number, number, number, number, number];
  const [pool, months, fail, saved, back] = [/book value of ₹ ([\d,]+)/, /given for (\d+) months/, /times, (\d+)% of the loans/, /and (\d+)% of a failed/, /pay back ₹ ([\d,]+)/].map((r) => grab(s, r)) as [number, number, number, number, number];
  const x = sums({ a, b, c, spread, cover, fail, lost: 100 - saved, back, months, home: s.prompt.text.includes('home loans') });
  return x.pool === pool && (s.answer[3]?.text ?? '').includes('is **not enough**') === c < x.least && x.high[4] === 0
    && agrees(s, { crisis: x.crisis, hitB: x.high[3] ?? 0, rank: x.aRank, rata: x.aRata, least: x.least, gap: Math.abs(c - x.least) });
}

export const wholeUnit = wholeQuestion(unitsFor('V16')(1, 'Three classes in good and in bad times', 'Losses by class, order of payment, risk that the lender must keep under the RBI’s rules, and advice to a careful investor', { build: patient(build, 2000), verify }));
