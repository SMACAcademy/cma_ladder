import { describe, expect, it } from 'vitest';
import { pack } from '@/content/C/C37.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/C/C37';
import { answerOf, at, build, cap, n, pc, rs, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

const inr = (x: number) => `₹ ${Math.round(Math.abs(x)).toLocaleString('en-IN')}`;
const say = (up: string, down: string, x: number) => `${x > 0 ? up : down} by ${inr(x)}`;
const profit = (x: number) => say('Yearly profit rises', 'Yearly profit falls', x);
const interest = (q: McqQuestion) => Number(/Interest is (\d+)%/.exec((q.conventions ?? []).join(' '))![1]) / 100;

describe('C37 replace, expand, shut down: templates', () => {
  templateSuite(templates, {
    atLeast: 20,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8'],
    figures: {
      'C37.yearly-cost-of-a-machine': (q) => {
        const life = Number.parseInt(q.prompt.tables![0]!.rows.find((r) => r[0] === 'Life')![1]!, 10);
        const price = at(q, 'Price');
        // Everything paid over the life, spread over its years.
        return (price - at(q, 'Sale value at the end') + life * (price * interest(q) + at(q, 'Running cost for a year'))) / life;
      },
      'C37.keep-a-machine-one-more-year': (q) => {
        const [, now, later, repair, run, yearly] = rs(q) as [number, number, number, number, number, number];
        return say('Keeping it costs less', 'Keeping it costs more', later + yearly - (now + repair + run));
      },
      'C37.machine-that-also-makes-more': (q) => {
        const [price, old, now, fixed] = rs(q) as [number, number, number, number];
        const [units, more] = [cap(q, /sells ([\d,]+) units/), cap(q, /and ([\d,]+) more units/)];
        return profit(units * (old - now) + more * (price - now) - fixed);
      },
      'C37.range-of-the-middle-method': (q) => {
        // Every output in steps of ten is tried.
        const cost = (c: number, u: number) => at(q, 'Fixed cost for a year', c) + u * at(q, 'Variable cost per unit', c);
        const best: number[] = [];
        for (let u = 0; u <= 12_000; u += 10) if (cost(2, u) <= cost(1, u) && cost(2, u) <= cost(3, u)) best.push(u);
        return best.length === 0 ? 'At no output' : `From ${best[0]!.toLocaleString('en-IN')} to ${best[best.length - 1]!.toLocaleString('en-IN')} units`;
      },
      'C37.gain-from-subcontracted-units': (q) => {
        const [, price, sub, selling, fixed] = rs(q) as [number, number, number, number, number];
        const units = cap(q, /want ([\d,]+)/);
        return units * price - units * sub - units * selling - fixed;
      },
      'C37.units-at-which-own-plant-pays': (q) => {
        const [sub, price, own, wages] = rs(q) as [number, number, number, number];
        const units = n(answerOf(q));
        expect(units * sub).toBeCloseTo(units * own + price / cap(q, /lasts (\d+) years/) + price * interest(q) + wages, 4);
        return units;
      },
      'C37.second-shift-or-new-machine': (q) => {
        const [wage, lights, price] = rs(q) as [number, number, number];
        const shift = cap(q, /needs ([\d,]+)/) * wage * ((pc(q)[0] as number) / 100) + lights;
        const machine = price * (1 / cap(q, /last (\d+) years/) + interest(q));
        return say('The second shift is cheaper', 'The new machine is cheaper', machine - shift);
      },
      'C37.extra-sales-an-expansion-needs': (q) => {
        const [invest, fixed] = rs(q) as [number, number];
        const [variable, pct] = pc(q) as [number, number];
        return ((fixed + (invest * pct) / 100) * 100) / (100 - variable);
      },
      'C37.units-to-keep-the-same-profit': (q) => {
        const [price, variable, fixed, more, cut] = rs(q) as [number, number, number, number, number];
        const now = cap(q, /sells ([\d,]+) units/) * (price - variable) - fixed;
        const units = n(answerOf(q));
        expect(units * (price - cut - variable) - fixed - more).toBe(now);
        return units;
      },
      'C37.best-of-four-plans': (q) => {
        const [each, van] = rs(q) as [number, number];
        const rows = q.prompt.tables![0]!.rows;
        return rows.map((r, i) => ({ name: r[0]!, x: n(r[1]!) * each - (i + 1) * van })).reduce((a, b) => (b.x > a.x ? b : a)).name;
      },
      'C37.if-only-half-the-sales-come': (q) => {
        const [price, variable, cut, fixed] = rs(q) as [number, number, number, number];
        const [units, more] = [cap(q, /sells ([\d,]+) units/), cap(q, /sell ([\d,]+) more/)];
        return profit((more / 2) * (price - variable - cut) - units * cut - fixed);
      },
      'C37.cost-of-a-closed-factory': (q) => {
        const [, goes, pay, open] = rs(q) as [number, number, number, number];
        return pay + open + goes * cap(q, /for (\d+) months/);
      },
      'C37.monthly-sales-below-which-closing-pays': (q) => {
        const [price, variable, fixed, goes, once] = rs(q) as [number, number, number, number, number];
        const months = cap(q, /slump of (\d+) months/);
        const units = n(answerOf(q));
        // At this output the slump costs the same, open or closed.
        expect(months * (fixed - units * (price - variable))).toBe(months * goes + once);
        return units;
      },
      'C37.smallest-loss-of-three-choices': (q) => {
        const v = rs(q)[0] as number;
        const loss = [1, 2].map((c) => at(q, 'Fixed cost for the season', c) + at(q, 'Units sold', c) * v - at(q, 'Units sold', c) * at(q, 'Selling price', c));
        return Math.min(...loss, at(q, 'Fixed cost for the season', 3));
      },
      'C37.closing-a-branch-that-helps-another': (q) => {
        const [own, saved, , rent, other] = rs(q) as [number, number, number, number, number];
        return profit(rent + saved - own - (other * (pc(q)[0] as number)) / 100);
      },
    },
  });
  intermediateChecks(templates, pack);

  it('half the sales: names the extra units at which the plan begins to pay', () => {
    let losses = 0;
    for (let seed = 1; seed <= 200; seed++) {
      const q = build<McqQuestion>(templates, 'C37.if-only-half-the-sales-come', seed);
      if (!/falls/.test(answerOf(q))) continue;
      losses += 1;
      const [price, variable, cut, fixed] = rs(q) as [number, number, number, number];
      const [units, more] = [cap(q, /sells ([\d,]+) units/), cap(q, /sell ([\d,]+) more/)];
      const need = n(/at least ([\d,]+) of/.exec(q.explanation)![1]!);
      const gain = (x: number) => x * (price - variable - cut) - units * cut - fixed;
      expect(gain(need)).toBeGreaterThan(0);
      expect(gain(need - 1)).toBeLessThanOrEqual(0);
      expect(need).toBeGreaterThan(more / 2);
      expect(need).toBeLessThanOrEqual(more);
    }
    expect(losses).toBeGreaterThan(50);
  });

  it('smallest loss: never offers a profit as if it were a loss', () => {
    for (let seed = 1; seed <= 200; seed++) {
      const q = build<McqQuestion>(templates, 'C37.smallest-loss-of-three-choices', seed);
      const v = rs(q)[0] as number;
      const mixed = at(q, 'Fixed cost for the season', 1) - at(q, 'Units sold', 1) * (at(q, 'Selling price', 2) - v);
      const slip = q.errors!.find((e) => /higher price for all/.test(e.mistake));
      if (slip) expect(n(q.options.find((o) => o.id === slip.value)!.text)).toBe(mixed);
    }
  });

  it('says how interest and an old machine are treated, wherever the answer depends on it', () => {
    for (let seed = 1; seed <= 40; seed++) {
      const q = (id: string) => build<McqQuestion>(templates, `C37.${id}`, seed);
      for (const id of ['yearly-cost-of-a-machine', 'units-at-which-own-plant-pays', 'second-shift-or-new-machine']) expect((q(id).conventions ?? []).join(' '), id).toMatch(/Interest is \d+% a year on the full price/);
      expect(q('extra-sales-an-expansion-needs').conventions!.join(' ')).toMatch(/no interest or profit/);
      expect(q('machine-that-also-makes-more').prompt.text).toMatch(/for its own depreciation and interest\. The old machine could not be sold/);
    }
  });

  it('advice: the subcontractor for one season and the doubled plant are worked out rightly', () => {
    const seen = new Set<string>();
    for (let seed = 1; seed <= 200; seed++) {
      const q = build<McqQuestion>(templates, 'C37.advice-on-a-plan', seed);
      if (/festival season/.test(q.prompt.text)) {
        seen.add('season');
        // 1,50,000 for the machine, less 2,000 × 20.
        expect(answerOf(q)).toContain('save ₹ 1,10,000');
      }
      if (/double a plant/.test(q.prompt.text)) {
        seen.add('plant');
        // −1 lakh at 75% and +8 lakh at 100%: nil at about 78%, which is not “nearly all”.
        expect(answerOf(q)).toMatch(/more than three quarters/);
      }
    }
    expect(seen.size).toBe(2);
  });

  it('every kind of result comes up, and none too often', () => {
    for (const [id, re, lo, hi] of [
      ['C37.keep-a-machine-one-more-year', /less/, 50, 150],
      ['C37.machine-that-also-makes-more', /rises/, 50, 150],
      ['C37.second-shift-or-new-machine', /shift/, 50, 150],
      ['C37.if-only-half-the-sales-come', /rises/, 50, 150],
      ['C37.closing-a-branch-that-helps-another', /rises/, 50, 150],
      ['C37.range-of-the-middle-method', /^At no/, 40, 110],
      ['C37.best-of-four-plans', /^One/, 8, 90],
      ['C37.best-of-four-plans', /^Two/, 20, 110],
      ['C37.best-of-four-plans', /^Three/, 20, 110],
      ['C37.best-of-four-plans', /^Four/, 8, 90],
    ] as const) {
      const k = Array.from({ length: 200 }, (_, i) => build<McqQuestion>(templates, id, i + 1)).filter((q) => re.test(answerOf(q))).length;
      expect(k, `${id} ${re}`).toBeGreaterThanOrEqual(lo);
      expect(k, `${id} ${re}`).toBeLessThanOrEqual(hi);
    }
    const best = { full: 0, half: 0, close: 0 };
    for (let seed = 1; seed <= 200; seed++) {
      const why = build<McqQuestion>(templates, 'C37.smallest-loss-of-three-choices', seed).explanation;
      best[/^Closing/.test(why) ? 'close' : /half/.test(why) ? 'half' : 'full'] += 1;
    }
    expect(Math.min(best.full, best.half, best.close), JSON.stringify(best)).toBeGreaterThanOrEqual(12);
  });
});
