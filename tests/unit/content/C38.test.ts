import { describe, expect, it } from 'vitest';
import { pack } from '@/content/C/C38.pack';
import type { McqQuestion, Question } from '@/content/types';
import { templates } from '@/generators/C/C38';
import { answerOf, at, build, cap, n, pc, rs, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

const inr = (x: number) => `₹ ${Math.round(Math.abs(x)).toLocaleString('en-IN')}`;
const noteUnits = (q: Question) => n(/([\d,]+) units/.exec('conventions' in q ? (q.conventions[0] ?? '') : '')?.[1]);
const labels = (q: McqQuestion) => (q.prompt.tables?.[0]?.rows ?? []).map((r) => r[0] as string);
/** The divisions in the order they are named: the one that makes the part, then the one that uses it. */
const divisions = (q: McqQuestion) => [...q.prompt.text.matchAll(/[Tt]he (\w+ Division)/g)].map((m) => m[1] as string);

/** Profit at each selling price, unit by unit, for a given cost of the part. */
const levels = (q: McqQuestion, part: number) => {
  const own = cap(q, /adds variable cost of ₹ ([\d,]+)/);
  return (q.prompt.tables?.[0]?.rows ?? []).map((r) => ({ price: n(r[0]), earns: n(r[1]) * n(r[0]) - n(r[1]) * own - n(r[1]) * part }));
};
const top = (xs: { price: number; earns: number }[]) => xs.reduce((a, b) => (b.earns > a.earns ? b : a));

describe('C38 transfer prices, methods and goal congruence: templates', () => {
  templateSuite(templates, {
    atLeast: 24,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'],
    figures: {
      'C38.profit-after-a-new-transfer-price': (q) => {
        const [maker, user] = labels(q) as [string, string];
        const [old, now] = rs(q) as [number, number];
        const units = cap(q, /took ([\d,]+) /);
        // Take the old transfers out of each profit and put the new ones in.
        const after = { [maker]: at(q, maker) - units * old + units * now, [user]: at(q, user) + units * old - units * now };
        const who = /what profit will the (.+?) show/.exec(q.prompt.text)?.[1] as string;
        return after[who] ?? (after[maker] as number) + (after[user] as number);
      },
      'C38.full-cost-plus-a-mark-up': (q) => {
        const units = noteUnits(q);
        const all = units * (at(q, 'Direct material, per unit') + at(q, 'Direct wages, per unit') + at(q, 'Variable overhead, per unit')) + at(q, 'Fixed overhead for the year');
        return (all * (100 + (pc(q)[0] as number))) / 100 / units;
      },
      'C38.price-for-a-return-on-capital': (q) => {
        // At this price the year's sales less cost give the return.
        const [price, units] = [n(answerOf(q)), noteUnits(q)];
        const profit = units * price - units * at(q, 'Variable cost per unit') - at(q, 'Fixed cost for the year');
        expect((profit / (at(q, 'Fixed assets') + at(q, 'Stocks and debtors'))) * 100).toBeCloseTo(pc(q)[0] as number, 6);
        return price;
      },
      'C38.price-that-meets-a-profit-target': (q) => {
        const [p, extra, surplus] = rs(q) as [number, number, number];
        const [all, out, t] = [cap(q, /can make ([\d,]+)/), cap(q, /sells ([\d,]+)/), n(answerOf(q))];
        const v = at(q, 'Variable cost per unit sold outside');
        const profit = out * p + (all - out) * t - all * v - (all - out) * extra - at(q, 'Fixed cost for the year');
        expect(profit).toBeCloseTo((at(q, 'Capital') * (pc(q)[0] as number)) / 100 + surplus, 4);
        return t;
      },
      'C38.inefficiency-passed-on': (q) => {
        const cost = (c: number, units: number) => {
          const [kg, price] = [.../(\d+) kg at ₹ (\d+)/.exec(q.prompt.tables?.[0]?.rows[0]?.[c] ?? '')!].slice(1).map(Number) as [number, number];
          return units * (kg * price + at(q, 'Wages per unit', c)) + at(q, 'Fixed cost for the year', c);
        };
        const [planned, made] = [at(q, 'Output (units)', 1), at(q, 'Output (units)', 2)];
        return cost(2, made) - (cost(1, planned) * made) / planned;
      },
      'C38.adjusted-market-price': (q) => {
        const [market, inside] = rs(q) as [number, number];
        // What an outside sale leaves, plus the carriage still paid on a transfer.
        return market - at(q, 'Commission') - at(q, 'Packing') - at(q, 'Carriage') + inside;
      },
      'C38.division-profit-at-market-price': (q) => {
        const rows = labels(q);
        const [own, added, sales] = rows.map((l) => at(q, l)) as [number, number, number];
        const [units, price] = [cap(q, /made ([\d,]+)/), rs(q)[0] as number];
        const moved = units * price * ((pc(q)[0] as number) / 100);
        const who = /What profit did the (.+?) make/.exec(q.prompt.text)?.[1] as string;
        return rows[0]?.endsWith(who) ? units * price - moved + moved - own : sales - moved - added;
      },
      'C38.gain-from-an-agreed-price': (q) => {
        const [out, v, , t] = rs(q) as [number, number, number, number];
        const units = cap(q, /buys ([\d,]+)/);
        const who = /profit of (.+?) rise/.exec(q.prompt.text)?.[1] as string;
        const [user, maker] = divisions(q) as [string, string];
        const gain = { [`the ${user}`]: units * out - units * t, [`the ${maker}`]: units * t - units * v, 'the company': units * out - units * v };
        return gain[who] as number;
      },
      'C38.price-that-shares-the-gain': (q) => {
        const [out, test, v] = rs(q) as [number, number, number];
        const t = n(answerOf(q));
        const m = /ratio (\d):(\d)/.exec(q.prompt.text)!;
        expect((t - v) * Number(m[2])).toBe((out + test - t) * Number(m[1]));
        return t;
      },
      'C38.two-part-charge-for-a-year': (q) => {
        const [v, capital, fixed] = rs(q) as [number, number, number];
        const [share, rate] = pc(q) as [number, number];
        return (share / 100) * fixed + (rate / 100) * capital + cap(q, /but took ([\d,]+)/) * v;
      },
      'C38.company-profit-under-dual-prices': (q) => {
        const [market, v] = rs(q) as [number, number];
        const units = cap(q, /year ([\d,]+) were/);
        const [a, b] = labels(q).map((l) => at(q, l)) as [number, number];
        // Bring the supplier to the price the buyer pays, then add.
        return a - units * market + units * v + b;
      },
      'C38.when-the-buyer-goes-outside': (q) => {
        const [, v, , , out, rent] = rs(q) as number[] as [number, number, number, number, number, number];
        const change = rent + cap(q, /needs ([\d,]+)/) * v - cap(q, /needs ([\d,]+)/) * out;
        return `The company’s profit ${change > 0 ? 'rises' : 'falls'} by ${inr(change)}`;
      },
      'C38.order-judged-at-the-transfer-price': (q) => {
        const [t, v, own, offer] = rs(q) as [number, number, number, number];
        const takes = offer > own + t;
        const lost = /has idle capacity/.test(q.prompt.text) ? v : t;
        const withOrder = offer - own - lost;
        const effect = takes ? withOrder : -withOrder;
        return `The manager ${takes ? 'accepts' : 'refuses'} the order, and the company is ${effect > 0 ? 'better' : 'worse'} off by ${inr(effect)} a unit`;
      },
      'C38.price-the-buying-manager-sets': (q) => inr(top(levels(q, cap(q, /transfer price is ₹ ([\d,]+)/))).price),
      'C38.profit-lost-through-the-price': (q) => {
        const mine = top(levels(q, cap(q, /transfer price is ₹ ([\d,]+)/)));
        const wide = levels(q, cap(q, /is only ₹ ([\d,]+)/));
        return top(wide).earns - (wide.find((x) => x.price === mine.price)?.earns ?? NaN);
      },
    },
  });
  intermediateChecks(templates, pack);

  it('a slip that would give a loss is never printed as a profit of that size', () => {
    const wrong = (q: McqQuestion, mistake: RegExp) => q.errors.filter((e) => mistake.test(e.mistake)).map((e) => n(q.options.find((o) => o.id === e.value)?.text));
    for (let seed = 1; seed <= 300; seed++) {
      const d = build<McqQuestion>(templates, 'C38.company-profit-under-dual-prices', seed);
      const [market, v] = rs(d) as [number, number];
      const [units, both] = [cap(d, /year ([\d,]+) were/), labels(d).reduce((s, l) => s + at(d, l), 0)];
      for (const x of wrong(d, /whole market value/)) expect(x, d.id).toBe(both - units * market);
      for (const x of wrong(d, /^Took out the variable cost/)) expect(x, d.id).toBe(both - units * v);
      const m = build<McqQuestion>(templates, 'C38.division-profit-at-market-price', seed);
      const [own, added, sales] = labels(m).map((l) => at(m, l)) as [number, number, number];
      const all = cap(m, /made ([\d,]+)/) * (rs(m)[0] as number);
      for (const x of wrong(m, /^Left out the income from transfers/)) expect(x, m.id).toBe(Math.round(all * (1 - (pc(m)[0] as number) / 100) - own));
      for (const x of wrong(m, /^Charged all the units/)) expect(x, m.id).toBe(sales - added - all);
      const g = build<McqQuestion>(templates, 'C38.gain-from-an-agreed-price', seed);
      const [out, cost, full, t] = rs(g) as [number, number, number, number];
      const makes = /profit of the company rise/.test(g.prompt.text) ? out : t;
      for (const x of wrong(g, /^Charged the units with a share/)) expect(x, g.id).toBe(cap(g, /buys ([\d,]+)/) * (makes - cost - (full - cost)));
    }
  });

  it('directed answers go both ways', () => {
    const share = (id: string, re: RegExp) => Array.from({ length: 200 }, (_, i) => re.test(answerOf(build<McqQuestion>(templates, id, i + 1)))).filter(Boolean).length;
    for (const [id, re] of [['C38.when-the-buyer-goes-outside', /rises/], ['C38.order-judged-at-the-transfer-price', /refuses/], ['C38.order-judged-at-the-transfer-price', /better/]] as const) {
      expect(share(id, re), id).toBeGreaterThan(40);
      expect(share(id, re), id).toBeLessThan(160);
    }
  });

  it('keyed methods and aims agree with words in the scene', () => {
    for (let seed = 1; seed <= 200; seed++) {
      const q = build<McqQuestion>(templates, 'C38.name-the-method', seed);
      const t = q.prompt.text;
      const want = /credited with ₹|In the books/.test(t) ? 'Dual pricing' : /kept ready|fixed sum/.test(t) ? 'Two-part charge' : /bargain|hands|hard talking/.test(t) ? 'Negotiated price' : /auction|outside sellers/.test(t) ? 'Market price' : /15%|18%/.test(t) ? 'Full cost plus a mark-up' : /Before the year|normal working/.test(t) ? 'Standard full cost' : /has spent|whatever it comes to/.test(t) ? 'Actual full cost' : 'Variable cost';
      expect(answerOf(q), t).toBe(want);
    }
  });
});
