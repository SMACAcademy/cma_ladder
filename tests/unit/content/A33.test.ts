import { describe, expect, it } from 'vitest';
import { pack } from '@/content/A/A33.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/A/A33';
import { build, n, pc, rs, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

const inr = (x: number) => `₹ ${Math.abs(x).toLocaleString('en-IN')}`;
const rate = (q: McqQuestion) => Number(/is (\d+)% a year/.exec(q.conventions.join(' '))?.[1]);
/** Dates as months counted from 1 April 2025; an end of month counts to the next first. */
const months = (q: McqQuestion) =>
  [...q.prompt.text.matchAll(/(\d+) (January|March|April|July|October|June|September|December) (20\d\d)/g)].map(([, d, m, y]) => {
    const at = new Date(`${m} 1, ${y} UTC`);
    return (at.getUTCFullYear() - 2025) * 12 + at.getUTCMonth() - 3 + (Number(d) > 1 ? 1 : 0);
  });
const num = (q: McqQuestion, re: RegExp) => n(re.exec(q.prompt.text)?.[1]);
const result = (x: number) => `${x > 0 ? 'Profit' : 'Loss'} of ${inr(x)}`;
const near = (x: number) => Math.round(x * 100) / 100;

describe('A33 depreciation and amortisation: templates', () => {
  templateSuite(templates, {
    atLeast: 26,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'],
    figures: {
      'A33.sum-of-digits-charge': (q) => {
        const [cost, scrap] = rs(q) as [number, number];
        const life = num(q, /last (\d) years/);
        const which = ['first', 'second', 'third', 'fourth'].indexOf(/of the (\w+) year\?/.exec(q.prompt.text)?.[1] ?? '');
        return near(((cost - scrap) * (life - which) * 2) / (life * life + life));
      },
      'A33.machine-hour-charge': (q) => {
        const [cost, install, scrap] = rs(q) as [number, number, number];
        return near((cost + install - scrap) * (num(q, /ran for ([\d,]+) hours/) / num(q, /run for ([\d,]+) hours/)));
      },
      'A33.depletion-of-a-quarry': (q) => {
        const [a, b] = rs(q) as [number, number];
        const [deposit, taken] = [...q.prompt.text.matchAll(/([\d,]+) tonnes/g)].map((m) => n(m[1])) as [number, number];
        return near((((a + b) / deposit) * taken * 100) / (pc(q)[0] as number));
      },
      'A33.charge-with-purchase-and-sale': (q) => {
        const [all, old, fresh] = rs(q) as [number, number, number];
        const [, sold, bought] = months(q) as [number, number, number];
        const f = rate(q) / 100;
        return near(all * f - old * f * (1 - sold / 12) + fresh * f * (1 - bought / 12));
      },
      'A33.book-value-of-three-machines': (q) => {
        const [a, b, c] = rs(q) as [number, number, number];
        const [, second, third] = months(q) as [number, number, number];
        const f = rate(q) / 100;
        return near((a * (1 - f) + b * (1 + (f * second) / 12)) * (1 - f) + c * (1 - f * (1 - third / 12)));
      },
      'A33.balance-after-a-sale': (q) => {
        const [all, cost, install, price] = rs(q) as [number, number, number, number];
        const f = rate(q) / 100;
        // The ledger account, line by line.
        const old = (cost + install) * (1 - f) ** 2;
        const part = (old * f * (months(q)[2] as number)) / 12;
        const loss = old - part - price;
        return near(all - price - part - loss - (all - old) * f);
      },
      'A33.old-machine-in-exchange': (q) => {
        const [cash, price, cost, gone] = rs(q) as [number, number, number, number];
        return result(near(price + gone + (cost * rate(q) * (months(q)[0] as number)) / 1200 - cost - cash));
      },
      'A33.truck-lost-in-an-accident': (q) => {
        const [cost, gone, claim, scrap] = rs(q) as [number, number, number, number];
        return near(cost * (1 - (rate(q) * (months(q)[0] as number)) / 1200) - gone - claim - scrap);
      },
      'A33.provision-after-a-sale': (q) => {
        const [all, opening, sold] = rs(q) as [number, number, number];
        const years = -(months(q)[1] as number) / 12;
        return near(opening + ((all - sold) * rate(q)) / 100 - (sold * rate(q) * years) / 100);
      },
      'A33.change-of-method': (q) => {
        const [a, b] = pc(q) as [number, number];
        const years = -(months(q)[0] as number) / 12;
        return near(((rs(q)[0] as number) * (100 - a * years) * b) / 10_000);
      },
      'A33.effect-of-a-new-method': (q) => {
        const [cost, scrap = 0] = rs(q) as [number, number?];
        const f = (pc(q)[0] as number) / 100;
        const book = cost * (1 - f) * (1 - f);
        const d = near((book - scrap) / num(q, /last (\d) more/) - book * f);
        return `It ${d > 0 ? 'rises' : 'falls'} by ${inr(d)}`;
      },
      'A33.new-life-and-residual': (q) => {
        const [cost, was, now] = rs(q) as [number, number, number];
        const years = -(months(q)[0] as number) / 12;
        const book = cost - ((cost - was) / num(q, /to last (\d+) years/)) * years;
        return near((book - now) / num(q, /only (\d) more/));
      },
      'A33.amount-invested-from-the-fund': (q) => {
        const a = rs(q)[0] as number;
        const i = (pc(q)[0] as number) / 100;
        const held = a + (a + a * i);
        return near(a + held * i);
      },
      'A33.fund-after-the-replacement': (q) => {
        const [cost, fund, book, sold, scrap] = rs(q) as [number, number, number, number, number];
        return fund + (sold - book) - (cost - scrap);
      },
      'A33.net-charge-by-annuity': (q) => {
        const [cost, charge] = rs(q) as [number, number];
        const i = (pc(q)[0] as number) / 100;
        const life = num(q, /for (\d) years/);
        let left = cost;
        const net: number[] = [];
        for (let y = 0; y < life; y++) {
          net.push(charge - left * i);
          left = left + left * i - charge;
        }
        expect(Math.abs(left), 'the lease is written off').toBeLessThan(0.01);
        expect(net.reduce((a, b) => a + b, 0)).toBeCloseTo(cost, 2);
        return near(net[1] as number);
      },
      'A33.gain-on-an-insurance-policy': (q) => {
        const [sum, premium] = rs(q) as [number, number];
        return sum - premium * num(q, /each of the (\d) years/);
      },
      'A33.loose-tools-revalued': (q) => {
        const [open, close, bought, made, sold] = rs(q) as [number, number, number, number, number];
        return open + bought + made - (sold + close);
      },
      'A33.surplus-moved-each-year': (q) => {
        const [cost, gone, value] = rs(q) as [number, number, number];
        const left = num(q, /last (\d+) more/);
        return near(value / left - (cost - gone) / left);
      },
      'A33.fall-after-a-revaluation': (q) => {
        const [book, value, fair] = rs(q) as [number, number, number];
        const now = value - (value / num(q, /had (\d+) years/)) * 2;
        return near(now - fair - (value - book));
      },
      'A33.first-charge-on-a-patent': (q) => {
        const [price, fee] = rs(q) as [number, number];
        return near(((price + fee) * (12 - (months(q)[0] as number))) / 12 / num(q, /only (\d) years/));
      },
      'A33.software-made-in-the-company': (q) => {
        const [research, early, late] = rs(q) as [number, number, number];
        return near(research + early + (late / num(q, /last (\d) years/)) * (1 - (months(q)[1] as number) / 12));
      },
    },
  });
  intermediateChecks(templates, pack);

  it('the revised life always differs from the old one', () => {
    for (let seed = 1; seed <= 100; seed++) {
      const q = build<McqQuestion>(templates, 'A33.new-life-and-residual', seed);
      const years = -(months(q)[0] as number) / 12;
      expect(num(q, /only (\d) more/)).not.toBe(num(q, /to last (\d+) years/) - years);
    }
  });
});
