import { describe, expect, it } from 'vitest';
import { pack } from '@/content/A/A31.pack';
import type { McqQuestion } from '@/content/types';
import { ALL_KINDS, readItem } from '@/generators/A/A31.items';
import { templates } from '@/generators/A/A31';
import { makeRng } from '@/generators/rng';
import { n, pc, rs, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

const inr = (x: number) => `₹ ${Math.abs(x).toLocaleString('en-IN')}`;
const cells = (q: McqQuestion) => (q.prompt.tables?.[0]?.rows ?? []).map((r) => r[1] ?? '');
const amountsIn = (s: string) => [...s.matchAll(/₹ ([\d,]*\d)/g)].map((m) => n(m[1]));

/**
 * What each book shows for the printed fact, and what is true: [cash book, bank, truth], money out below zero.
 * This is not the way the generator holds it.
 */
function books(t: string): [number, number, number] {
  const [a = NaN, b = NaN, c = NaN] = amountsIn(t);
  if (/^Bank charges|standing order/.test(t)) return [0, -a, -a];
  if (/came back unpaid/.test(t)) return [a, 0, 0];
  if (/dishonoured/.test(t)) return [0, -(a + c), -(a + c)];
  if (/entered twice/.test(t)) return [2 * a, a, a];
  if (/dividends|straight into/.test(t)) return [0, a, a];
  if (/rebate/.test(t)) return [-a, b - a, b - a];
  if (/savings account|cancelled/.test(t)) return [-a, 0, 0];
  if (/issued in March/.test(t)) return [-a, -b, -a];
  if (/paid in during/.test(t)) return [a, b, a];
  if (/credited the account/.test(t)) return [0, a, 0];
  if (/charged this account/.test(t)) return [0, -a, 0];
  if (/still in the office/.test(t)) return [a, 0, a];
  throw new Error(t);
}
const correction = (q: McqQuestion) => cells(q).map(books).reduce((s, [book, , truth]) => s + truth - book, 0);
const toBank = (q: McqQuestion) => cells(q).map(books).reduce((s, [book, bank]) => s + bank - book, 0);
const fav = (x: number) => (x > 0 ? `${inr(x)} in the firm’s favour` : `Overdraft of ${inr(x)}`);

describe('A31 cash book and bank reconciliation: templates', () => {
  it('the bank of facts agrees with what the two books show', () => {
    for (const group of Object.values(ALL_KINDS)) {
      for (const make of group) {
        for (let seed = 1; seed <= 40; seed++) {
          const i = make(makeRng(`${seed}`));
          const [book, bank, truth] = books(i.text);
          expect({ own: i.own + 0, bank: i.bank + 0 }, i.text).toEqual({ own: truth - book + 0, bank: truth - bank + 0 });
          expect({ own: (readItem(i.text)?.own ?? NaN) + 0, bank: (readItem(i.text)?.bank ?? NaN) + 0 }).toEqual({ own: i.own + 0, bank: i.bank + 0 });
        }
      }
    }
  });

  templateSuite(templates, {
    atLeast: 22,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6'],
    figures: {
      'A31.cash-column-at-the-end': (q) => {
        const [open, sales, drawn, rent, , paidIn] = cells(q).map((c) => n(c)) as [number, number, number, number, number, number];
        return open + sales + drawn - (rent + paidIn);
      },
      'A31.bank-column-with-a-returned-cheque': (q) => {
        const [open, cheque, , due, got, back, draw] = rs(q) as [number, number, number, number, number, number, number];
        return open + cheque - (due - got) - (back + draw);
      },
      'A31.columns-mixed-up': (q) => {
        const [shown, cheque, deposit, drawn, disc] = rs(q) as [number, number, number, number, number];
        // Rebuild what the clerk entered, take it out, and enter what is right.
        const clerk = 0 - deposit + 0 + disc;
        return shown - clerk + cheque + deposit - drawn;
      },
      'A31.petty-cash-with-an-advance': (q) => {
        const [float, slip] = rs(q) as [number, number];
        return float - (slip + cells(q).reduce((a, c) => a + n(c), 0));
      },
      'A31.cheque-for-a-higher-float': (q) => {
        const [float, spent, , next] = rs(q) as [number, number, number, number];
        return spent + (next - float);
      },
      'A31.amended-cash-book-balance': (q) => (rs(q)[0] as number) + correction(q),
      'A31.amended-overdraft': (q) => fav(correction(q) - (rs(q)[0] as number)),
      'A31.pass-book-from-the-amended-balance': (q) => {
        const [start, issued, paid, inn, credited] = rs(q) as [number, number, number, number, number];
        // Take the firm's entries out and put the bank's entries in.
        return start + issued - inn - paid + credited;
      },
      'A31.pass-book-from-an-overdraft': (q) => fav(toBank(q) - (rs(q)[0] as number)),
      'A31.cash-book-from-the-pass-book': (q) => (rs(q)[0] as number) - toBank(q),
      'A31.unpresented-cheques-next-month': (q) => {
        const [before, drawn, stop, paid, charges] = rs(q) as [number, number, number, number, number];
        return before - stop + drawn + charges - paid;
      },
      'A31.current-and-savings-account': (q) => {
        const [shown, cheque, deposit, right, wrong] = rs(q) as [number, number, number, number, number];
        return shown + (cheque - deposit) + (wrong - right);
      },
      'A31.mistake-that-explains-the-gap': (q) => {
        const [start, out, wait, pass] = rs(q) as [number, number, number, number];
        const gap = pass + wait - out - start;
        return gap > 0 ? `It added a cheque of ${inr(gap / 2)} issued by the firm` : `It deducted a deposit of ${inr(gap / 2)} made by the firm`;
      },
      'A31.discounted-bill-dishonoured': (q) => (rs(q)[0] as number) + (rs(q)[2] as number),
      'A31.rebate-on-a-bill-paid-early': (q) => {
        const [shown, face, interest] = rs(q) as [number, number, number];
        const months = Number(/(\d) months? before/.exec(q.prompt.text)?.[1]);
        return shown + interest + ((face / 100) * (pc(q)[0] as number) * months) / 12;
      },
      'A31.net-change-of-the-cash-book': (q) => {
        const [a, b, c, d] = cells(q).map(amountsIn) as [number[], number[], number[], number[]];
        const x = (a[0] as number) - (a[1] as number) - (b[0] as number) - (c[0] as number) - (c[2] as number) + (d[0] as number) - (d[1] as number);
        return `It ${x > 0 ? 'rises' : 'falls'} by ${inr(x)}`;
      },
    },
  });
  intermediateChecks(templates, pack);
});
