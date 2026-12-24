import { describe, expect, it } from 'vitest';
import type { McqQuestion } from '@/content/types';
import { pack } from '@/content/A/A35.pack';
import { templates } from '@/generators/A/A35';
import { answerOf, at, build, cap, n, templateSuite } from './C01.suite';
import { levelSuite } from './C11.suite';

const nums = (q: McqQuestion) => [...q.prompt.text.matchAll(/₹ ([\d,]+)/g)].map((m) => n(m[1]));
const rows = (q: McqQuestion) => q.prompt.tables?.[0]?.rows ?? [];
const words = { 'one-half': [1, 2], 'two-thirds': [2, 3], 'three-fifths': [3, 5], 'three-fourths': [3, 4] } as const;
const part = (q: McqQuestion): readonly [number, number] => Object.entries(words).find(([w]) => q.prompt.text.includes(w))?.[1] ?? [NaN, NaN];
const near = (x: number) => Math.round(x * 100) / 100;

describe('A35 bills of exchange: templates', () => {
  templateSuite(templates, {
    atLeast: 24,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'],
    figures: {
      'A35.discount-for-the-days-left': (q) => {
        const d = [...q.prompt.text.matchAll(/(\d+ \w+ 2026)/g)].map((m) => Date.parse(`${m[1]} UTC`) / 86_400_000);
        const left = (d[0] ?? NaN) + cap(q, /payable (\d+) days/) + 3 - (d[1] ?? NaN);
        return Math.round(((nums(q)[0] ?? NaN) / 36_500) * cap(q, /at (\d+)% a year/) * left);
      },
      'A35.bank-credit-for-bills-collected': (q) => rows(q).reduce((s, r) => s + (/paid$/.test(r[0] ?? '') ? n(r[1]) : /charges/.test(r[0] ?? '') ? -n(r[1]) : 0), 0),
      'A35.contingent-liability-for-bills': (q) => {
        const of = (re: RegExp) => rows(q).filter((r) => re.test(`${r[0]} ${r[1]}`)).reduce((s, r) => s + n(r[2]), 0);
        return of(/./) - of(/met|In hand|collection/);
      },
      // The bill, the discount that comes back and the noting charges.
      'A35.debt-back-after-an-endorsed-bill-fails': (q) => {
        const [debt = NaN, cheque = NaN, bill = NaN, noting = NaN] = nums(q);
        return bill + (debt - cheque - bill) + noting;
      },
      'A35.balance-owed-by-a-customer': (q) => at(q, 'Goods sold on credit in the year') + at(q, 'Noting charges on the first bill, paid by the bank') - ['Second bill, retired under rebate', 'Third bill, not yet due on 31 March', 'Cheques received', 'Goods returned'].reduce((s, l) => s + at(q, l), 0),
      'A35.new-bill-after-part-payment': (q) => {
        const [old = NaN, noting = NaN, paid = NaN] = nums(q);
        const rest = old - paid + noting;
        return rest + (rest * cap(q, /interest at (\d+)%/) * cap(q, /new bill at (\d+) months/)) / 1200;
      },
      'A35.first-of-two-bills-for-one-debt': (q) => {
        const all = (nums(q)[0] ?? NaN) + (nums(q)[1] ?? NaN);
        return (all * (600 + cap(q, /Interest at (\d+)%/) * cap(q, /by a bill at (\d+) months/))) / 1200;
      },
      'A35.rate-hidden-in-the-new-bill': (q) => {
        const [old = NaN, noting = NaN, paid = NaN, fresh = NaN] = nums(q);
        return ((fresh / (old + noting - paid) - 1) * 1200) / cap(q, /at (\d+) months\. Interest/);
      },
      'A35.paid-to-retire-three-bills': (q) => rows(q).reduce((s, r) => s + n(r[0]) - (n(r[0]) * cap(q, /rebate of (\d+)%/) * (parseInt(r[1] ?? '', 10) - parseInt(r[2] ?? '', 10))) / 1200, 0),
      'A35.money-sent-from-the-proceeds': (q) => {
        const got = (nums(q)[0] ?? NaN) * (1 - (cap(q, /at (\d+) months/) * cap(q, /at (\d+)% a year/)) / 1200);
        return near(got - (got * part(q)[0]) / part(q)[1]);
      },
      'A35.money-sent-before-the-due-date': (q) => ((nums(q)[0] ?? NaN) * part(q)[0]) / part(q)[1],
      'A35.two-bills-drawn-on-each-other': (q) => {
        const [x = NaN, y = NaN] = nums(q).map((b) => b * (1 - (cap(q, /run for (\d+) months/) * cap(q, /at (\d+)% a year/)) / 1200));
        return near(x - (x + y) / 2);
      },
      'A35.money-sent-out-of-a-second-bill': (q) => {
        const [x = NaN, , got = NaN] = nums(q);
        const [a, b] = part(q);
        return near((got * a) / b - (x * a) / b);
      },
      'A35.bad-debt-after-a-dividend': (q) => {
        const claim = nums(q).reduce((s, x) => s + x, 0);
        return near(claim - (claim * cap(q, /pays (\d+) paise/)) / 100);
      },
      'A35.dividend-on-the-whole-claim': (q) => (cap(q, /pay (\d+) paise/) / 100) * (n(rows(q)[0]?.[1]) + n(rows(q)[1]?.[1]) + n(rows(q)[3]?.[1]) - n(rows(q)[4]?.[1])),
      // What was owed before the dividend: own part of the first bill, the money sent and own part of the discount.
      'A35.loss-when-an-accommodated-party-fails': (q) => {
        const [x = NaN, y = NaN, got = NaN, sent = NaN] = nums(q);
        const [a, b] = part(q);
        return near(((x * a) / b + sent + ((y - got) * a) / b) * (1 - cap(q, /pays (\d+) paise/) / 100));
      },
    },
  });
  levelSuite(templates, pack);

  it('the due date after sight is right when worked with the calendar of the machine', () => {
    for (let seed = 1; seed <= 120; seed += 1) {
      const q = build(templates, 'A35.due-date-after-sight', seed) as McqQuestion;
      const d = new Date(`${/accepted on (\d+ \w+ \d{4})/.exec(q.prompt.text)?.[1]} UTC`);
      d.setUTCMonth(d.getUTCMonth() + cap(q, /payable (\d+) month/));
      d.setUTCDate(d.getUTCDate() + 3);
      if (['0-26', '7-15', '9-2'].includes(`${d.getUTCMonth()}-${d.getUTCDate()}`)) d.setUTCDate(d.getUTCDate() - 1);
      const right = d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
      expect(answerOf(q), `seed ${seed}`).toBe(right);
      expect(d.getUTCDay()).not.toBe(0);
    }
  });
});
