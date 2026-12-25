import { describe } from 'vitest';
import { pack } from '@/content/A/A70.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/A/A70';
import { cap, pc, rs, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

/** Issue price and redemption price of ₹ 100, from the words of the question. */
const price = (text: string, word: string) => {
  const m = new RegExp(`${word} a (discount|premium) of (\\d+)%`).exec(text);
  return m ? 100 + (m[1] === 'premium' ? 1 : -1) * Number(m[2]) : 100;
};
const number = (q: McqQuestion) => cap(q, /(?:issues|issued|with) ([\d,]+) \d+% Deb/);
const WORDS = ['first', 'second', 'third', 'fourth', 'fifth', 'sixth'];
const place = (q: McqQuestion, re: RegExp) => WORDS.indexOf(re.exec(q.prompt.text)?.[1] ?? '') + 1;
/** Discount borne by each year: the debt is counted down, drawing by drawing. */
function years(q: McqQuestion): number[] {
  const [first, last] = [place(q, /end of the (\w+) year and/), place(q, /up to the (\w+)\./)];
  const nominal = rs(q)[0]!;
  const draw = nominal / (last - first + 1);
  const debt: number[] = [];
  for (let y = 1, left = nominal; y <= last; y++) { debt.push(left); if (y >= first) left -= draw; }
  const lakhYears = debt.reduce((a, b) => a + b, 0);
  return debt.map((d) => (d / lakhYears) * nominal * (1 - price(q.prompt.text, 'at') / 100));
}
const AFTER: Record<string, number> = { '31 October': 5, '30 November': 4, '31 December': 3, '31 January': 2, '28 February': 1 };
const FROM: Record<string, number> = { '1 July': 9, '1 August': 8, '1 October': 6, '1 December': 4, '1 January': 3 };

describe('A70 debentures: templates', () => {
  templateSuite(templates, {
    atLeast: 23,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'],
    figures: {
      'A70.cash-received-on-issue': (q) => number(q) * price(q.prompt.text, 'each at'),
      'A70.debentures-credited-on-allotment': (q) => {
        const p = price(q.prompt.text, 'each at');
        const call = p - cap(q, /₹ (\d+) is payable/) - cap(q, /₹ (\d+) on allotment/);
        return number(q) * (100 - cap(q, /₹ (\d+) is payable/) - call);
      },
      'A70.debentures-issued-for-an-asset': (q) => (rs(q)[0]! - rs(q)[1]!) / price(q.prompt.text, 'each at'),
      'A70.interest-for-a-half-year': (q) => number(q) * pc(q)[0]! * 0.5,
      'A70.interest-paid-after-tax': (q) => { const x = (rs(q)[0]! * pc(q)[0]!) / 200; return x - (x * pc(q)[1]!) / 100; },
      'A70.loss-on-issue-of-debentures': (q) => {
        const [now, end] = [price(q.prompt.text, 'each at'), price(q.prompt.text, 'redeemable at')];
        return number(q) * (end - 100 + (now < 100 ? 100 - now : 0));
      },
      'A70.goodwill-or-capital-reserve': (q) => {
        const x = number(q) * price(q.prompt.text, 'issued at') + rs(q)[1]! - rs(q)[0]!;
        return `₹ ${Math.abs(x).toLocaleString('en-IN')} to ${x > 0 ? 'Goodwill' : 'Capital Reserve'}`;
      },
      'A70.interest-accrued-at-the-year-end': (q) => ((rs(q)[0]! * pc(q)[0]!) / 100 / 12) * AFTER[/and (\d+ \w+), for/.exec(q.prompt.text)![1]!]!,
      'A70.interest-of-a-year-with-a-new-issue': (q) => rs(q)[0]! * (pc(q)[0]! / 100) + rs(q)[1]! * (pc(q)[1]! / 100) * (FROM[/On (\d+ \w+) it/.exec(q.prompt.text)![1]!]! / 12),
      'A70.loss-written-off-by-equal-amounts': (q) => {
        const months = cap(q, /after (\d+) years/) * 12;
        const each = (rs(q)[0]! * (price(q.prompt.text, 'years at') - price(q.prompt.text, '₹ [\\d,]+ at'))) / 100 / months;
        return each * FROM[/^On (\d+ \w+),/.exec(q.prompt.text)![1]!]!;
      },
      'A70.discount-on-debentures-given-to-a-seller': (q) => {
        const settled = rs(q)[0]! + rs(q)[1]! - rs(q)[2]!;
        return (settled * 100) / price(q.prompt.text, 'each at') - settled;
      },
      'A70.finance-cost-with-collateral-debentures': (q) => rs(q)[0]! * (pc(q)[0]! / 100) + rs(q)[1]! * (pc(q)[1]! / 100),
      'A70.face-value-from-the-interest-paid': (q) => rs(q)[0]! / (1 - cap(q, /tax at (\d+)%/) / 100) / (pc(q)[0]! / 200),
      'A70.discount-written-off-by-debentures-outstanding': (q) => years(q)[place(q, /written off in the (\w+) year/) - 1]!,
      'A70.discount-still-to-be-written-off': (q) => years(q).slice(place(q, /show at the end of the (\w+) year/)).reduce((a, b) => a + b, 0),
    },
  });
  intermediateChecks(templates, pack);
});
