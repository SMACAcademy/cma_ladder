/** A71.d4: holders choose between shares, new debentures and money: workings, journal and the change in borrowings. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { grab, journal, money, pickCompany, statement } from './company.kit';
import { agrees, clean, inr, num, step, unitsFor } from './kit';

function build(rng: Rng): DeskSheet | null {
  const who = pickCompany(rng);
  const n = rng.step(10_000, 30_000, 1000);
  const back = rng.pick([4, 5, 8, 10]);
  const [x, y] = rng.pick([[40, 30], [50, 20], [30, 40], [50, 30], [60, 25]] as const);
  const premium = rng.pick([10, 11, 15, 16, 20, 25, 30]);
  const at = 10 + premium;
  const d = rng.pick([4, 5, 10]);
  const [old, fresh] = [rng.pick([11, 12]), rng.pick([8, 9])];
  const part = (p: number) => (n * p) / 100;
  const sum = (p: number) => part(p) * (100 + back);
  const shares = sum(x) / at;
  const debs = sum(y) / (100 - d);
  const rest = 100 - x - y;
  const cash = sum(rest);
  if (!clean(part(x), part(y), shares, debs) || debs > 40_000) return null;
  const nominal = n * 100;
  const [oldName, newName] = [`${old}% Debentures`, `${fresh}% Debentures`];
  const all = nominal + n * back;
  return {
    prompt: {
      text: `${who} has ${num(n)} ${oldName} of ₹ 100 each, redeemable today at a premium of ${back}%. The premium was recorded at the time of issue. The company offers the holders a choice: (i) equity shares with a face value of ₹ 10, issued at a premium of ${inr(premium)}, (ii) ${newName} of ₹ 100 each at a discount of ${d}%, redeemable at par, or (iii) money. Holders of ${x}% of the debentures choose shares, holders of ${y}% choose new debentures, and the others want money. The full sum due is settled in each case.\n\nFind the number of shares and of new debentures, give the journal entries, and show how much the debentures of the company fall in total.`,
    },
    conventions: ['Interest up to today has been paid. No entry for reserves is asked for.'],
    checkpoints: [
      money('due', 'Sum due to all holders', all, 'Face value and premium.'),
      { id: 'shares', label: 'Equity shares issued (number)', unit: 'plain', value: shares, tolerance: 0.4, look: 'The sum due to the first group, divided by the issue price of a share.', fromOwn: (o) => ((o.due ?? 0) * x) / 100 / at },
      { id: 'debs', label: 'New debentures issued (number)', unit: 'plain', value: debs, tolerance: 0.4, look: 'The sum due to the second group, divided by what one new debenture settles.', fromOwn: (o) => ((o.due ?? 0) * y) / 100 / (100 - d) },
      money('cash', 'Paid in money', cash, 'The third group gets the premium as well.', (o) => ((o.due ?? 0) * rest) / 100),
      money('fall', 'Fall in the total of debentures (face value)', nominal - debs * 100, 'The old ones go, and the new ones come at their face value.', (o) => nominal - (o.debs ?? 0) * 100),
    ],
    answer: [
      {
        text: '**Settlement**',
        tables: [
          statement('What each group receives', [
            ['Debentures given up', num(part(x)), num(part(y)), num(part(rest))],
            [`Sum due at ₹ ${100 + back}, ₹`, sum(x), sum(y), sum(rest)],
            ['Divided by', `₹ ${at}`, `₹ ${100 - d}`, 'paid in money'],
            ['**Issued**', `**${num(shares)} shares**`, `**${num(debs)} debentures**`, '—'],
          ], ['(i) Shares', '(ii) New debentures', '(iii) Money']),
        ],
      },
      {
        text: '**Entries**',
        tables: [
          journal(`Journal of ${who}`, [
            { dr: [[oldName, nominal], ['Premium on Redemption of Debentures', n * back]], cr: [['Debentureholders', all]], being: 'sum due to the holders on redemption' },
            { dr: [['Debentureholders', sum(x)]], cr: [['Equity Share Capital', shares * 10], ['Securities Premium', shares * premium]], being: `${num(shares)} equity shares issued at ${inr(at)}` },
            { dr: [['Debentureholders', sum(y)], ['Discount on Issue of Debentures', debs * d]], cr: [[newName, debs * 100]], being: `${num(debs)} new debentures issued at ₹ ${100 - d}` },
            { dr: [['Debentureholders', cash]], cr: [['Bank', cash]], being: 'other holders paid' },
          ]),
        ],
      },
      { text: `**Debentures in total**\n${inr(nominal)} of old debentures are gone, and ${inr(debs * 100)} of new ones have come. The total falls by ${inr(nominal - debs * 100)}. Share capital and premium rise by ${inr(sum(x))}.` },
    ],
    guide: [
      step(1, `Sum due to all holders, ${inr(all)}, with the premium`),
      step(1, `${num(shares)} shares, from the issue price of ${inr(at)}`),
      step(1, `${num(debs)} new debentures, from the issue price of ₹ ${100 - d}`),
      step(1, 'Entry that makes the sum due to the holders'),
      step(1, 'Entry for the shares, with capital and premium apart'),
      step(1, `Entry for the new debentures, with a discount of ${inr(debs * d)}`),
      step(0.5, `${inr(cash)} paid in money`),
      step(0.5, `Debentures fall by ${inr(nominal - debs * 100)} in total`),
    ],
    watch: [
      'The holders who convert have a claim to the premium on redemption too.',
      'Divide by the issue price of the new paper, not by its face value.',
      'The new debentures stand in the books at face value, and the discount is a separate cost.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [n, back, premium, d, x, y] = [/has ([\d,]+) \d+% Deb/, /today at a premium of (\d+)%/, /premium of ₹ (\d+)/, /discount of (\d+)%/, /Holders of (\d+)%/, /holders of (\d+)% choose new/].map((re) => grab(s, re)) as [number, number, number, number, number, number];
  const due = n * (100 + back);
  const debs = (due * y) / 100 / (100 - d);
  return agrees(s, { due, shares: (due * x) / 100 / (10 + premium), debs, cash: (due * (100 - x - y)) / 100, fall: (n - debs) * 100 });
}

export const convertUnit = unitsFor('A71')(4, 'Shares, new debentures or money', 'Conversion workings and the journal', { build, verify });
