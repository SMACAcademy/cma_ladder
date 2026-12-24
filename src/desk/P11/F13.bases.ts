/** F13.d2: one year on two bases, with the tax provision first outside working capital and then inside it. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { agrees, figure, given, inr, num, pickFirm, rupeeCheck, statement, step, unitsFor } from './F10.kit';

function build(rng: Rng): DeskSheet | null {
  const firm = pickFirm(rng);
  const t = 10_000;
  const k = (a: number, b: number) => t * rng.int(a, b);
  const [profit, depreciation, charge, t0, t1] = [k(25, 60), k(8, 20), k(10, 22), k(5, 15), k(5, 15)];
  const paid = t0 + charge - t1;
  const [shares, machine, dividend] = [k(10, 30), k(25, 60), k(5, 15)];
  const [ffoA, ffoB] = [profit + depreciation, profit - charge + depreciation];
  const upA = ffoA + shares - machine - dividend - paid;
  const upB = ffoB + shares - machine - dividend;
  const [ca0, cl0, dcl] = [k(60, 90), k(25, 40), k(1, 8) * (rng.bool() ? 1 : -1)];
  const [ca1, cl1] = [ca0 + upA + dcl, cl0 + dcl];
  if (t0 === t1 || paid < 60_000 || upA < 30_000 || upB < 30_000 || upA === upB || ca1 === ca0) return null;
  const col = ['Tax not current (₹)', 'Tax current (₹)'];

  return {
    prompt: {
      text: `${firm} gives the figures below for the year ended 31 March 2027. Net profit **before** tax was ${inr(profit)}, after depreciation of ${inr(depreciation)}. Tax of ${inr(charge)} was charged for the year. Equity shares were issued for ${inr(shares)} in cash, machinery was bought for ${inr(machine)}, and an interim dividend of ${inr(dividend)} was paid.\n\nPrepare the fund flow statement twice, side by side:\n(a) with the provision for tax **not** treated as a current liability;\n(b) with the provision for tax treated as a current liability.\nShow the change in working capital from the balances on each basis, and explain in two or three lines why the results differ.`,
      tables: [given('Balances', ['31 March 2026', '31 March 2027'], [['Current assets', ca0, ca1], ['Creditors and dues', cl0, cl1], ['Provision for tax', t0, t1]])],
    },
    conventions: ['Funds from operations are taken before tax on basis (a), and after the tax charged on basis (b).'],
    checkpoints: [
      rupeeCheck('paid', 'Tax paid in the year', paid, 'What was owed at the start and the charge of the year, less what is still owed.'),
      rupeeCheck('ffoA', 'Funds from operations, basis (a)', ffoA, 'Making the provision moved no funds on this basis.'),
      rupeeCheck('ffoB', 'Funds from operations, basis (b)', ffoB, 'Making the provision raised a current liability.', (o) => (o.ffoA ?? 0) - charge),
      rupeeCheck('upA', 'Rise in working capital, basis (a)', upA, 'Leave the provision out of working capital.'),
      rupeeCheck('upB', 'Rise in working capital, basis (b)', upB, 'Take the provision into working capital in both years.', (o) => (o.upA ?? 0) - (t1 - t0)),
    ],
    answer: [
      { text: `**Working notes**\n1. Tax paid = ${num(t0)} + ${num(charge)} − ${num(t1)} = ${inr(paid)}.\n2. Funds from operations, basis (a) = ${num(profit)} + ${num(depreciation)} = ${inr(ffoA)}.\n3. Funds from operations, basis (b) = ${num(profit)} − ${num(charge)} + ${num(depreciation)} = ${inr(ffoB)}.` },
      { text: '**Fund flow statement on both bases**', tables: [statement('Fund Flow Statement for the year ended 31 March 2027', col, [
        ['Funds from operations', ffoA, ffoB], ['Equity shares issued', shares, shares], ['**Total of the sources**', ffoA + shares, ffoB + shares],
        ['Machinery bought', machine, machine], ['Interim dividend paid', dividend, dividend], ['Tax paid', paid, null], ['**Total of the applications**', machine + dividend + paid, machine + dividend],
        ['**Rise in working capital**', upA, upB],
      ])] },
      { text: '**Working capital from the balances**', tables: [statement('Working capital on both bases', [...col], [
        ['31 March 2026', ca0 - cl0, ca0 - cl0 - t0], ['31 March 2027', ca1 - cl1, ca1 - cl1 - t1], ['**Rise**', upA, upB],
      ])] },
      { text: `**Why the results differ**\nThe provision for tax ${t1 > t0 ? 'rose' : 'fell'} by ${inr(Math.abs(t1 - t0))}. On basis (b) this is part of the change in working capital, and on basis (a) it is not. That is the whole gap between ${inr(upA)} and ${inr(upB)}. On (a), tax takes funds when it is paid. On (b), it takes funds when it is charged, and paying it only clears a current liability. Both are accepted, but one basis has to run through the whole answer.` },
    ],
    guide: [
      step(1, `Tax paid of ${inr(paid)}`),
      step(1, `Funds from operations of ${inr(ffoA)} on basis (a)`),
      step(1, `Funds from operations of ${inr(ffoB)} on basis (b)`),
      step(1, 'Tax paid shown as an application on basis (a) only'),
      step(1, `Rise in working capital of ${inr(upA)} on basis (a), agreed with the balances`),
      step(1, `Rise in working capital of ${inr(upB)} on basis (b), agreed with the balances`),
      step(1, 'The gap explained by the change in the provision for tax'),
    ],
    watch: [
      'Do not show the tax paid as an application on basis (b). It would be counted twice.',
      'On basis (b) the provision goes into working capital in both years, not in one.',
      'Compare the two statements with the balances. If one does not agree, the bases have been mixed.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [profit = NaN, dep = NaN, charge = NaN] = [...s.prompt.text.matchAll(/₹ ([\d,]+)/g)].map((m) => Number((m[1] as string).replace(/,/g, '')));
  const d = (l: string) => figure(s, l, 2) - figure(s, l, 1);
  const upA = d('Current assets') - d('Creditors and dues');
  return agrees(s, { paid: charge - d('Provision for tax'), ffoA: profit + dep, ffoB: profit + dep - charge, upA, upB: upA - d('Provision for tax') });
}

export const basesUnit = unitsFor('F13')(2, 'Tax on two bases', 'One fund flow statement with the tax provision outside working capital, and again with it inside', { build, verify });
