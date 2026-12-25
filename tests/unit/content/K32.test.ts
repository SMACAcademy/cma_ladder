import { describe, expect, it } from 'vitest';
import { pack } from '@/content/K/K32.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/K/K32';
import { answerOf, build, cap, n, rs, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

const rupee = (x: number) => `₹ ${Math.round(x).toLocaleString('en-IN')}`;
const say = (x: number) => `${rupee(Math.abs(x))} ${x > 0 ? 'favourable' : 'adverse'}`;
/** The factor of a change such as 'selling prices have risen by 5%'. */
const factor = (q: McqQuestion, who: string) => {
  const m = new RegExp(`${who} have (risen|fallen) by (\\d+)%|${who} has (risen|fallen) by (\\d+)%`).exec(q.prompt.text)!;
  const up = (m[1] ?? m[3]) === 'risen';
  return 1 + ((up ? 1 : -1) * Number(m[2] ?? m[4])) / 100;
};
/** All variances of the text, adverse below zero. */
const signed = (q: McqQuestion) => [...q.prompt.text.matchAll(/₹ ([\d,]+) (adverse|favourable)/g)].map((m) => n(m[1]!) * (m[2] === 'adverse' ? -1 : 1));

describe('K32 reconciling profits: templates', () => {
  templateSuite(templates, {
    atLeast: 18,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'],
    figures: {
      'K32.from-standard-to-actual-profit': (q) => {
        const [budget, actual] = rs(q) as [number, number];
        return say(actual - (budget / cap(q, /on ([\d,]+) units/)) * cap(q, /([\d,]+) units were made and sold/));
      },
      'K32.this-year-at-last-years-prices': (q) => rupee(rs(q)[1]! / factor(q, 'selling prices')),
      'K32.sales-price-variance-against-last-year': (q) => say(rs(q)[1]! - rs(q)[1]! / factor(q, 'selling prices')),
      'K32.usage-after-price-and-volume': (q) => say(rs(q)[0]! * factor(q, 'output') - rs(q)[1]! / factor(q, 'prices of the materials')),
      'K32.wages-of-two-years-by-hours': (q) => {
        const [w0, w1] = rs(q) as [number, number];
        const [h0, h1] = [cap(q, /for ([\d,]+) hours\. This/), cap(q, /for ([\d,]+) hours, and/)];
        const [r0, r1] = [w0 / h0, w1 / h1];
        return say(q.prompt.text.includes('labour rate variance') ? (r0 - r1) * h1 : h0 * factor(q, 'output') * r0 - h1 * r0);
      },
      'K32.what-the-volume-did-to-the-profit': (q) => {
        const [s0, v0, , s1] = rs(q) as [number, number, number, number];
        const share = s1 / factor(q, 'selling prices') / s0;
        return say(s0 * share - v0 * share - (s0 - v0));
      },
      'K32.usage-of-all-variable-costs': (q) => {
        const rows = q.prompt.tables![0]!.rows.map((r) => [n(r[1]!), n(r[2]!), 1 + Number(r[3]!.replace('−', '-').replace('%', '')) / 100] as const);
        const share = rows[0]![1] / rows[0]![2] / rows[0]![0];
        return say([1, 2, 3].reduce((s, i) => s + rows[i]![0] * share - rows[i]![1] / rows[i]![2], 0));
      },
      'K32.units-from-the-wage-records': (q) => {
        const [byRate, byPace] = signed(q) as [number, number];
        const worked = cap(q, /for ([\d,]+) hours\./);
        const std = (rs(q)[0]! + byRate) / worked;
        return (rs(q)[0]! + byRate + byPace) / std / cap(q, /time is (\d+) hours/);
      },
      'K32.standard-profit-of-an-unfinished-statement': (q) => {
        const [sales, spent] = rs(q) as [number, number];
        const [price, use] = signed(q) as [number, number];
        const [m, l, o] = rs(q).slice(-3) as [number, number, number];
        return rupee(sales - ((spent + price + use) / m) * (m + l + o));
      },
      'K32.material-left-in-the-store': (q) => {
        const [byPrice, byUse] = signed(q) as [number, number];
        const paid = cap(q, /₹ ([\d,]+) a kg had been paid/);
        const std = cap(q, /standard ₹ ([\d,]+)\./);
        const used = cap(q, /([\d,]+) units were made/) * cap(q, /standard of (\d+) kg/) - byUse / std;
        return byPrice / (std - paid) - used;
      },
      'K32.gap-between-statement-and-books': (q) => rupee((cap(q, /bought ([\d,]+) kg/) - cap(q, /used ([\d,]+) kg/)) * Math.abs(rs(q)[0]! - rs(q)[1]!)),
    },
  });
  intermediateChecks(templates, pack);

  it('the unfinished statement sells every unit at one whole standard price', () => {
    for (let seed = 1; seed <= 200; seed++) {
      const q = build<McqQuestion>(templates, 'K32.standard-profit-of-an-unfinished-statement', seed);
      expect(q.conventions).toContain('All units were sold at the standard price.');
      const [sales, spent] = rs(q) as [number, number];
      const [price, use] = signed(q) as [number, number];
      const units = (spent + price + use) / rs(q).at(-3)!;
      expect(sales % units).toBe(0);
    }
  });

  it('the line on the wrong side: moving it closes the gap, and no other line does', () => {
    for (let seed = 1; seed <= 200; seed++) {
      const q = build<McqQuestion>(templates, 'K32.the-line-on-the-wrong-side', seed);
      const [books, budget, shown] = rs(q) as [number, number, number];
      const rows = q.prompt.tables![0]!.rows.map((r) => [r[0]!, n(r[1]!.replace(/[^\d,]/g, '')) * (r[1]!.includes('favourable') ? 1 : -1)] as const);
      expect(budget + rows.reduce((s, r) => s + r[1], 0)).toBe(books);
      const fits = rows.filter((r) => shown + 2 * r[1] === books).map((r) => r[0]);
      expect(fits).toEqual([answerOf(q)]);
    }
  });
});
