import { describe, expect, it } from 'vitest';
import { pack } from '@/content/T/T06.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/T/T06';
import { build, cap, n, rs, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

const rows = (q: McqQuestion) => q.prompt.tables![0]!.rows;
const col = (q: McqQuestion, c = 1) => rows(q).map((r) => n(r[c]));
const total = (a: number[]) => a.reduce((x, y) => x + y, 0);
const nums = (q: McqQuestion, re: RegExp) => re.exec(q.prompt.text)!.slice(1).map((x) => n(x));

describe('T06 material requirements planning: templates', () => {
  templateSuite(templates, {
    atLeast: 20,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'],
    figures: {
      'T06.parts-for-an-order': (q) => {
        const [order, a, c, b] = nums(q, /order for ([\d,]+) .+? needs (\d+) .+? and (\d+) loose .+? needs (\d+) /);
        // Unit by unit.
        let t = 0;
        for (let i = 0; i < order!; i++) t += c! + Array.from({ length: a! }, () => b!).reduce((x, y) => x + y, 0);
        return t;
      },
      'T06.products-from-the-stock': (q) => Math.floor(Math.min(...rows(q).map((r) => n(r[2]) / n(r[1])))),
      'T06.dependent-and-independent-need': (q) => {
        const [a, b, x, y, s1, s2, s3] = nums(q, /takes (\d+) of them and model B (\d+)\. For June, ([\d,]+) .+? and ([\d,]+) of .+?: ([\d,]+), ([\d,]+), ([\d,]+) in/);
        return a! * x! + b! * y! + (s1! + s2! + s3!) / 3;
      },
      'T06.net-requirement': (q) => {
        const [need, stock, due, safe] = nums(q, /needs ([\d,]+) .+? There are ([\d,]+) in stock, and ([\d,]+) .+? stock of ([\d,]+)/);
        // What must come in so that exactly the safety stock is left.
        let order = 0;
        while (stock! + due! + order - need! < safe!) order += 10;
        return order;
      },
      'T06.week-of-the-order': (q) => {
        const [need, lead] = nums(q, /start of week (\d+)\. The supplier takes (\d+) weeks/);
        return `At the start of week ${need! - lead! - (/one week more/.test(q.prompt.text) ? 1 : 2)}`;
      },
      'T06.net-through-the-levels': (q) => {
        const [order, a, b, s0, s1, s2] = nums(q, /needs ([\d,]+) .+? takes (\d+) .+? takes (\d+) .+?stock are ([\d,]+) .+?, ([\d,]+) .+? and ([\d,]+) /);
        const subs = (order! - s0!) * a! - s1!;
        return subs * b! - s2!;
      },
      'T06.gross-from-the-level-above': (q) => {
        const lead = q.prompt.text.includes('takes one week') ? 1 : 2;
        const [b, spare, week] = nums(q, /Each .+? takes (\d+) .+? shop needs (\d+) .+? in week (\d+)/);
        const i = rows(q).findIndex((r) => n(r[0]) === week);
        return n(rows(q)[i + lead]![1]) * b! + spare!;
      },
      'T06.first-order': (q) => {
        let stock = cap(q, /\. ([\d,]+) are in stock/);
        for (const g of col(q)) {
          if (g > stock) return g - stock;
          stock -= g;
        }
        return 0;
      },
      'T06.first-week-without-cover': (q) => {
        let stock = cap(q, /already\. ([\d,]+) are/);
        for (const r of rows(q)) {
          stock += n(r[2]) - n(r[1]);
          if (stock < 0) return `Week ${r[0]}, with ${(-stock).toLocaleString('en-IN')} missing`;
        }
        return '';
      },
      'T06.load-on-a-machine': (q) => total(rows(q).map((r) => (n(r[1]) * n(r[2])) / 60 + n(r[3]))) - cap(q, /has (\d+) hours/),
      'T06.part-used-at-two-levels': (q) => {
        const [order, a, c, d, subs, small] = nums(q, /plans ([\d,]+) .+? together from (\d+) .+? takes (\d+) .+? holds (\d+) .+?stock are ([\d,]+) finished .+? and ([\d,]+) /);
        return order! * c! + (order! * a! - subs!) * d! - small!;
      },
      'T06.time-to-the-finished-product': (q) => {
        const [top, sub, cover, part, metal] = col(q);
        return `${Math.max(top! + sub! + part!, top! + sub! + metal!, top! + cover!)} weeks`;
      },
      'T06.stock-with-fixed-lots': (q) => {
        const lot = cap(q, /in lots of ([\d,]+)/);
        return col(q).reduce((s, g) => (s < g ? s + lot : s) - g, cap(q, /\. ([\d,]+) are in stock/));
      },
      'T06.lot-for-lot-or-one-lot': (q) => {
        const [setUp, hold] = rs(q);
        const g = col(q);
        const one = setUp! + (total(g.slice(1)) + total(g.slice(2)) + g[3]!) * hold!;
        const each = 4 * setUp!;
        return `${one < each ? 'One lot' : 'Lot for lot'}, by ₹ ${Math.abs(one - each).toLocaleString('en-IN')}`;
      },
    },
  });

  it('either way of forming lots wins often, and each branch of the tree can be the longest', () => {
    let one = 0;
    const longest = new Set<number>();
    for (let seed = 1; seed <= 200; seed++) {
      const q = build<McqQuestion>(templates, 'T06.lot-for-lot-or-one-lot', seed);
      if (q.options.find((o) => o.id === q.answer)!.text.startsWith('One')) one++;
      const [top, sub, cover, part, metal] = col(build<McqQuestion>(templates, 'T06.time-to-the-finished-product', seed));
      const ways = [sub! + part!, sub! + metal!, cover!].map((x) => x + top!);
      longest.add(ways.indexOf(Math.max(...ways)));
    }
    expect(one).toBeGreaterThan(40);
    expect(one).toBeLessThan(160);
    expect(longest.size).toBe(3);
  });

  intermediateChecks(templates, pack);
});
