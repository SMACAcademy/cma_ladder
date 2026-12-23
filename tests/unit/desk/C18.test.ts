import { describe, expect, it } from 'vitest';
import { units } from '@/desk/P08/C18';
import { deskSheet } from '@/desk/desk';
import type { DeskSheet, DeskUnit } from '@/desk/types';
import { deskSuite } from './desk.suite';

const unit = (n: number): DeskUnit => units.find((u) => u.id === `C18.d${n}`)!;
const values = (s: DeskSheet) => Object.fromEntries(s.checkpoints.map((c) => [c.id, c.value]));
const cells = (s: DeskSheet) => (s.prompt.tables ?? []).flatMap((t) => t.rows).map((r) => r.slice(1).join(' | '));

deskSuite(units, { theory: ['C18.d4'], noAccounts: ['C18.d1', 'C18.d2'] });

it('numbers its units in order', () => {
  expect(units.map((u) => u.id)).toEqual([1, 2, 3, 4].map((n) => `C18.d${n}`));
});

/** One question of each kind worked by hand; the first lines repeat the printed figures. */
describe('jobs and batches worked by hand', () => {
  it('quotation from last year’s rates', () => {
    const s = deskSheet(unit(1), 11);
    expect(cells(s)).toEqual([
      '— | — | ₹ 38,15,000', '₹ 7,70,000 | ₹ 9,35,000 | ₹ 17,05,000', '₹ 26,40,000 | ₹ 3,40,000 | ₹ 29,80,000', '5,500 | 8,500 | 14,000', '12,000 | — | 12,000', '— | — | ₹ 17,00,000',
    ]);
    for (const x of ['₹ 58,040', '90 labour hours', '140 machine hours', '70 labour hours in assembly', '20% higher', '20% of the price']) expect(s.prompt.text).toContain(x);
    // Wages 90 x 168 + 70 x 132 = 15,120 + 9,240. Overheads 30,800 + 2,800. Works 58,040 + 24,360 + 33,600 = 1,16,000.
    // Office 17,00,000 on 85,00,000 = 20%: 23,200. Total 1,39,200 is 80% of 1,74,000.
    expect(values(s)).toEqual({ rateM: 220, rateA: 40, wages: 24360, works: 116000, total: 139200, price: 174000 });
    expect(s.answer.at(-1)?.text).toContain('= ₹ 870.');
  });

  it('economic batch against the present batch', () => {
    const s = deskSheet(unit(2), 11);
    expect(cells(s)).toEqual(['76,000 units', '4 hours at ₹ 90 an hour', '₹ 780', '₹ 100', '₹ 2', '10% a year on the cost of a unit']);
    expect(s.prompt.text).toContain('batches of 9,500,');
    // Set-up 360 + 780; carrying 2 + 10. 3,800 x 3,800 = 1,44,40,000 = 2 x 76,000 x 1,140 ÷ 12.
    // Now: 8 x 1,140 + 4,750 x 12 = 9,120 + 57,000. Best: 20 x 1,140 + 1,900 x 12 = 22,800 + 22,800.
    expect(values(s)).toEqual({ setUp: 1140, carry: 12, best: 3800, costNow: 66120, costBest: 45600, saving: 20520 });
  });

  it('three jobs through a month', () => {
    const s = deskSheet(unit(3), 11);
    expect(cells(s)).toEqual(['₹ 6,400 | ₹ 11,200 | Nil', '₹ 6,000 | ₹ 11,200 | ₹ 14,800', '₹ 5,800 | ₹ 7,000 | ₹ 3,200']);
    for (const x of ['50% of direct wages', '₹ 1,200 was returned from Job 606', '₹ 1,800 issued for Job 607 was moved to Job 608', '10% of works cost', 'plus 20%']) expect(s.prompt.text).toContain(x);
    // 606: 6,400 + 4,800 + 5,800 + 2,900 = 19,900. 607: 11,200 + 9,400 + 7,000 + 3,500 = 31,100. 608: 16,600 + 3,200 + 1,600 = 21,400.
    // x 1.1 x 1.2 = 1.32: 26,268 and 41,052.
    expect(values(s)).toEqual({ costA: 19900, costB: 31100, wip: 21400, invA: 26268, invB: 41052 });
  });

  it('theory: each question has a loss of each kind, treated in its own way', () => {
    for (let seed = 1; seed <= 40; seed++) {
      const s = deskSheet(unit(4), seed);
      const events = s.prompt.text.split('\n').filter((l) => /^\((i|ii|iii|iv)\)/.test(l));
      const points = (s.answer[0]?.text ?? '').split('\n').slice(1);
      expect(events).toHaveLength(4);
      events.forEach((e, i) => {
        const want = /customer’s drawing|mirror finish/.test(e) ? 'Charge this job' : /every month/.test(e) ? 'Charge works overheads' : 'Write it off';
        expect(points[i], e).toContain(`**${want}.**`);
      });
    }
  });
});
