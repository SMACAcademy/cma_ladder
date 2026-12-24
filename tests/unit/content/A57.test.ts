import { describe, expect } from 'vitest';
import { pack } from '@/content/A/A57.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/A/A57';
import { at, n, pc, rs, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

const DOWN = 'Paid on delivery';
const pays = (q: McqQuestion) => (q.prompt.tables?.[0]?.rows ?? []).filter((r) => /^Instalment/.test(r[0] ?? '')).map((r) => n(r[1]));
const add = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0);
const nth = (q: McqQuestion) => ['first', 'second', 'third', 'fourth', 'fifth'].indexOf(/does the (\w+) instalment/.exec(q.prompt.text)?.[1] ?? '');
/** The debt after each payment, and the interest before it. */
const run = (owed: number, r: number, xs: readonly number[]) => {
  const out: { interest: number; left: number }[] = [];
  let d = owed;
  for (const x of xs) {
    const interest = (d * r) / 100;
    d = d + interest - x;
    out.push({ interest, left: d });
  }
  return out;
};
/** Each instalment brought back to the day of delivery. */
const today = (xs: readonly number[], r: number) => add(xs.map((x, i) => x / (1 + r / 100) ** (i + 1)));

describe('A57 hire purchase: templates', () => {
  templateSuite(templates, {
    atLeast: 24,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'],
    figures: {
      'A57.total-interest': (q) => at(q, DOWN) + add(pays(q)) - (rs(q)[0] as number),
      'A57.interest-in-the-first-instalment': (q) => {
        const [cash, down, x] = rs(q) as [number, number, number];
        return run(cash - down, pc(q)[0] as number, [x])[0]!.interest;
      },
      'A57.interest-in-the-second-instalment': (q) => {
        const [cash, down, x] = rs(q) as [number, number, number];
        return run(cash - down, pc(q)[0] as number, [x, 0])[1]!.interest;
      },
      'A57.last-instalment': (q) => {
        const [cash, down, x, y] = rs(q) as [number, number, number, number];
        return run(cash - down, pc(q)[0] as number, [x, y, 0])[2]!.left;
      },
      'A57.cash-price-from-the-annuity-factor': (q) => {
        const [down, each] = rs(q) as [number, number];
        const years = { three: 3, four: 4, five: 5 }[/and (\w+) yearly/.exec(q.prompt.text)?.[1] as 'three'];
        // The factor is rounded to four places, so the exact sum may differ by a few rupees.
        const exact = down + today(Array<number>(years).fill(each), pc(q)[0] as number);
        const f = Number(/₹ (\d\.\d{4})/.exec(q.prompt.text)?.[1]);
        return Math.abs(exact - (down + each * f)) < 6 ? Math.round(down + each * f) : NaN;
      },
      'A57.cash-price-worked-back': (q) => at(q, DOWN) + today(pays(q), pc(q)[0] as number),
      'A57.interest-when-the-cash-price-is-not-given': (q) => run(today(pays(q), pc(q)[0] as number), pc(q)[0] as number, pays(q))[1]!.interest,
      'A57.cash-price-with-a-deposit-in-per-cent': (q) => {
        const [d, r] = pc(q) as [number, number];
        return (today(rs(q).slice(0, 2), r) * 100) / (100 - d);
      },
      'A57.interest-in-the-ratio-of-what-is-outstanding': (q) => {
        const xs = pays(q);
        const left = [add(xs), add(xs.slice(1)), xs[2] as number];
        return ((at(q, DOWN) + add(xs) - (rs(q)[0] as number)) * (left[nth(q)] as number)) / add(left);
      },
      'A57.interest-by-the-sum-of-the-digits': (q) => {
        const [down, each, cash] = rs(q) as [number, number, number];
        const years = { three: 3, four: 4, five: 5 }[/and (\w+) equal/.exec(q.prompt.text)?.[1] as 'three'];
        const digits = add(Array.from({ length: years }, (_, i) => i + 1));
        return ((down + years * each - cash) / digits) * (years - nth(q));
      },
      'A57.cash-price-from-falling-instalments': (q) => {
        const xs = pays(q);
        const fall = (xs[1] as number) - (xs[2] as number);
        // Take the interest out of each instalment: one fall in the last, two in the one before, and so on.
        return at(q, DOWN) + add(xs.map((x, i) => x - fall * (xs.length - i)));
      },
      'A57.rate-from-falling-instalments': (q) => {
        const xs = pays(q);
        const interest = add(xs.map((_, i) => ((xs[0] as number) - (xs[1] as number)) * (xs.length - i)));
        const cash = add(xs) - interest;
        return (100 * ((xs[0] as number) - cash / xs.length)) / cash;
      },
      'A57.asset-in-the-balance-sheet': (q) => {
        // The first rate is the interest: a wrong option rests on it, so it has to be stated.
        expect(q.prompt.text).toMatch(/Interest is \d+% a year\. Depreciation is/);
        const cash = rs(q)[1] as number;
        return cash - (cash * (pc(q)[1] as number)) / 100;
      },
      'A57.owed-to-the-seller': (q) => {
        const [cash, down, x] = rs(q) as [number, number, number];
        return run(cash - down, pc(q)[0] as number, [x])[0]!.left;
      },
      'A57.charge-to-profit-and-loss': (q) => {
        const [cash, down, x] = rs(q) as [number, number, number];
        const [r, d] = pc(q) as [number, number];
        return run(cash - down, r, [x, 0])[1]!.interest + ((cash - (cash * d) / 100) * d) / 100;
      },
      'A57.interest-suspense-balance': (q) => {
        const [hp, cash, down, ...xs] = rs(q) as [number, number, number, ...number[]];
        return hp - cash - add(run(cash - down, pc(q)[0] as number, xs).map((l) => l.interest));
      },
      'A57.asset-account-under-the-accrual-method': (q) => {
        const [cash, down, x, y] = rs(q) as [number, number, number, number];
        return down + add(run(cash - down, pc(q)[0] as number, [x, y]).map((l, i) => (i === 0 ? x : y) - l.interest));
      },
      'A57.net-asset-under-the-accrual-method': (q) => {
        const [cash, down, x] = rs(q) as [number, number, number];
        const [r, d] = pc(q) as [number, number];
        return cash - run(cash - down, r, [x])[0]!.left - (cash * d) / 100;
      },
      'A57.seller-profit-of-the-first-year': (q) => {
        const [cost, cash, , down] = rs(q) as [number, number, number, number];
        return cash - cost + run(cash - down, pc(q)[0] as number, [0])[0]!.interest;
      },
      'A57.interest-when-years-do-not-match': (q) => {
        const [cash, down, x] = rs(q) as [number, number, number];
        const [one, two] = run(cash - down, pc(q)[0] as number, [x, 0]);
        // Months from 1 April 2026 to the end of the first year of the agreement.
        const months = /30 June 2026/.test(q.prompt.text) ? 3 : /30 September 2026/.test(q.prompt.text) ? 6 : 9;
        return (one!.interest / 12) * months + (two!.interest / 12) * (12 - months);
      },
    },
  });
  intermediateChecks(templates, pack);
});
