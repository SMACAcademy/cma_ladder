import { describe, expect, it } from 'vitest';
import { pack } from '@/content/K/K30.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/K/K30';
import { build, cap, n, rs, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

const rupee = (x: number) => `₹ ${Math.round(x).toLocaleString('en-IN')}`;
const say = (x: number) => `${rupee(Math.abs(x))} ${x > 0 ? 'favourable' : 'adverse'}`;
/** The last amount with a direction in the text. */
const directed = (q: McqQuestion) => {
  const m = /₹ ([\d,]+) (adverse|favourable)/.exec(q.prompt.text)!;
  return (m[2] === 'adverse' ? -1 : 1) * n(m[1]);
};

describe('K30 sales and profit variances in two systems: templates', () => {
  templateSuite(templates, {
    atLeast: 18,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6'],
    figures: {
      'K30.the-profit-in-the-other-system': (q) => {
        const [given = NaN, rate = NaN] = rs(q);
        const [made, sold] = [cap(q, /made ([\d,]+) units/), cap(q, /and sold ([\d,]+)\./)];
        // From marginal to absorption costing stock takes its overheads along; the other way it gives them back.
        return rupee(given - (q.prompt.text.split('What is')[1]!.includes('absorption') ? sold - made : made - sold) * rate);
      },
      'K30.fixed-overhead-volume-when-sales-differ': (q) => {
        const planned = cap(q, /make and sell ([\d,]+) units/);
        const budget = rs(q)[0]!;
        return say((cap(q, /It made ([\d,]+) units/) / planned) * budget - budget);
      },
      'K30.overhead-variances-that-stay': (q) =>
        say(q.prompt.tables![0]!.rows.filter(([name]) => !/^Fixed overhead (efficiency|capacity)$/.test(name!)).reduce((s, r) => s + (r[1]!.endsWith('adverse') ? -1 : 1) * n(r[1]!.split(' ')[0]), 0)),
      'K30.marginal-profit-with-stock': (q) => {
        const [price = NaN, variable = NaN, fixed = NaN] = rs(q);
        const budget = cap(q, /make and sell ([\d,]+) units/);
        const sold = cap(q, /made and ([\d,]+) sold/);
        return rupee(budget * (price - variable - fixed) + (sold - budget) * (price - variable) + directed(q));
      },
      'K30.fewer-sold-and-more-made': (q) => {
        const [margin = NaN, rate = NaN] = rs(q);
        const [sold, made, budget] = [cap(q, / sold ([\d,]+) units/), cap(q, /still made ([\d,]+) units/), cap(q, /budgeted ([\d,]+)\. The works/)];
        // Marginal costing, and what stock keeps.
        return say((sold - budget) * (margin + rate) + (made - sold) * rate);
      },
      'K30.absorption-profit-from-the-budget': (q) => {
        const [budget = NaN, rate = NaN, change = NaN] = rs(q);
        const [planned, made, sold] = [cap(q, /selling ([\d,]+) units/), cap(q, /month ([\d,]+) units were/), cap(q, /made and ([\d,]+) sold/)];
        const contribution = budget / planned + rate;
        const marginal = sold * (contribution + (/less than the standard/.test(q.prompt.text) ? -change : change)) - planned * rate + directed(q);
        return rupee(marginal + (made - sold) * rate);
      },
      'K30.absorption-rate-from-two-profits': (q) => {
        const [m = NaN, a = NaN] = rs(q);
        return rupee(((a - m) * cap(q, /budget of ([\d,]+) units/)) / (cap(q, /made ([\d,]+) units/) - cap(q, /and sold ([\d,]+)\./)));
      },
      'K30.mix-at-contribution-from-a-full-cost-card': (q) => {
        const rows = q.prompt.tables![0]!.rows.map((r) => r.slice(1).map((x) => n(x)));
        const [total, plan] = [rows[0]![1]! + rows[1]![1]!, rows[0]![0]! + rows[1]![0]!];
        const moved = rows[0]![1]! - (total * rows[0]![0]!) / plan;
        const c = rows.map((r) => r[2]! - r[3]!);
        return say(moved * (c[0]! - c[1]!));
      },
      'K30.share-needed-in-a-smaller-market': (q) => ((cap(q, /share of ([\d.]+)%/) * cap(q, /market of ([\d,]+) units/)) / cap(q, /came to ([\d,]+) units/)),
      'K30.market-size-with-two-products': (q) => {
        const [ca = NaN, cb = NaN] = rs(q);
        const [ua, ub] = [cap(q, /sell ([\d,]+) units/), cap(q, /and ([\d,]+) of its small/)];
        const expected = (ua + ub) / (cap(q, /This was (\d+)%/) / 100);
        return say((cap(q, /came to ([\d,]+) units/) / expected - 1) * (ua * ca + ub * cb));
      },
      'K30.units-that-cover-a-price-cut': (q) => {
        const [price = NaN, full = NaN, fixed = NaN, cut = NaN] = rs(q);
        const units = cap(q, /sells ([\d,]+) units/);
        const c = price - (full - fixed);
        return ((units * c) / (c - cut) - units).toLocaleString('en-IN');
      },
      'K30.bonus-earned-by-stock': (q) => {
        const [limit = NaN, profit = NaN, rate = NaN] = rs(q);
        const pct = cap(q, /gets (\d+)%/) / 100;
        const stock = (cap(q, /([\d,]+) units were made/) - cap(q, /made and ([\d,]+) sold/)) * rate;
        return rupee(pct * Math.min(profit - limit, stock));
      },
    },
  });
  intermediateChecks(templates, pack);

  it('the mix variance at profit points the other way in some of the cards', () => {
    let turned = 0;
    for (let seed = 1; seed <= 200; seed++) {
      const q = build<McqQuestion>(templates, 'K30.mix-at-contribution-from-a-full-cost-card', seed);
      const right = q.options.find((o) => o.id === q.answer)!.text;
      const atProfit = /At profit it would be ₹ [\d,]+ (\w+)/.exec(q.explanation)![1]!;
      if (!right.endsWith(atProfit)) turned++;
    }
    expect(turned).toBeGreaterThan(15);
  });

  it('both efficiency variances of overheads point the same way, as they come from the same hours', () => {
    for (let seed = 1; seed <= 200; seed++) {
      const q = build<McqQuestion>(templates, 'K30.overhead-variances-that-stay', seed);
      const ways = q.prompt.tables![0]!.rows.filter((r) => r[0]!.endsWith('efficiency')).map((r) => r[1]!.split(' ')[1]);
      expect(ways[0]).toBe(ways[1]);
    }
  });

  it('a wrong direction of the overhead volume variance is explained by the output, not as for a cost', () => {
    for (let seed = 1; seed <= 200; seed++) {
      const q = build<McqQuestion>(templates, 'K30.fixed-overhead-volume-when-sales-differ', seed);
      expect(JSON.stringify(q)).not.toContain('Actual above standard is adverse for a cost');
      const [, made, sold] = /It made ([\d,]+) units and sold ([\d,]+)\./.exec(q.prompt.text)!.map((x) => Number(x.replace(/,/g, '')));
      expect(JSON.stringify(q.conventions ?? q)).toEqual(sold! > made! ? expect.stringContaining('came from stock') : expect.not.stringContaining('came from stock'));
    }
  });
});
