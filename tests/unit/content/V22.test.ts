import { describe, expect, it } from 'vitest';
import { pack } from '@/content/V/V22.pack';
import type { McqQuestion } from '@/content/types';
import { roundTo } from '@/engine/math/round';
import { templates } from '@/generators/V/V22';
import { answerOf, build, cap, n, pc, rs, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

const round = (x: number) => roundTo(x, 0);
const table = (q: McqQuestion) => q.prompt.tables![0]!;
const pv = (r: number, t: number) => roundTo((1 + r / 100) ** -t, 3);
const ann = (r: number, t: number) => roundTo(Array.from({ length: t }, (_, i) => (1 + r / 100) ** -(i + 1)).reduce((a, b) => a + b, 0), 3);
const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
/** Duration of a level bond by the closed formula: a second way beside the weighted average. */
const closed = (c: number, y: number, t: number) => {
  const [i, k] = [y / 100, c / 100];
  return (1 + i) / i - (1 + i + t * (k - i)) / (k * ((1 + i) ** t - 1) + i);
};
/** Straight worth of a convertible from the printed factors. */
const straight = (q: McqQuestion) => {
  const [c, y] = pc(q) as [number, number];
  const t = cap(q, /in (\d+) years/);
  const row = table(q).rows[0]!;
  expect([n(row[0]), Number(row[1]), Number(row[2])]).toEqual([y, ann(y, t), pv(y, t)]);
  return round(c * 10 * Number(row[1]) + 1000 * Number(row[2]));
};
/** The printed worths belong to the payments and the rate. */
const worths = (q: McqQuestion) => {
  const y = Number(/at (\d+)%/.exec(table(q).head[2]!)![1]);
  return { y, v: table(q).rows.map((r) => { expect(n(r[2])).toBe(round(n(r[1]) / (1 + y / 100) ** n(r[0]))); return n(r[2]); }) };
};

describe('V22 Duration, convexity and convertible bonds: templates', () => {
  templateSuite(templates, {
    atLeast: 28,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8'],
    figures: {
      'V22.duration-from-present-values': (q) => { const { v } = worths(q); return sum(v.map((x, i) => (x / sum(v)) * (i + 1))); },
      'V22.duration-of-a-coupon-bond': (q) => {
        const [c, y] = pc(q) as [number, number];
        const back = /repaid at ₹ ([\d,]+\d)/.exec(q.prompt.text);
        const f = table(q).rows[0]!.slice(1).map(Number);
        f.forEach((x, i) => expect(x).toBe(pv(y, i + 1)));
        const v = f.map((x, i) => x * (c * 10 + (i === f.length - 1 ? (back ? n(back[1]) : 1000) : 0)));
        const d = sum(v.map((x, i) => x * (i + 1))) / sum(v);
        if (!back) expect(Math.abs(d - closed(c, y, f.length))).toBeLessThan(0.004);
        return d;
      },
      'V22.duration-of-a-bond-at-face-value': (q) => {
        const [y, t] = [pc(q)[0]!, cap(q, /in (\d+) years/)];
        expect(Number(table(q).rows[0]![1])).toBe(ann(y, t - 1));
        const d = 1 + ann(y, t - 1);
        expect(Math.abs(d - closed(y, y, t))).toBeLessThan(0.001);
        return d;
      },
      'V22.order-of-four-durations': (q) => {
        const y = pc(q)[0]!;
        return table(q).rows.map((r) => ({ b: r[0]!, d: r[2] === 'no coupon' ? n(r[1]) : closed(n(r[2]), y, n(r[1])) })).sort((a, b) => a.d - b.d).map((x) => x.b).join(', ');
      },
      'V22.duration-of-a-portfolio': (q) => {
        const rows = table(q).rows.map((r) => [n(r[1]) * n(r[2]), Number(r[3])] as [number, number]);
        return sum(rows.map(([v, d]) => v * d)) / sum(rows.map(([v]) => v));
      },
      'V22.money-for-the-longer-bond': (q) => {
        const m = /in (\d+) years\. It.*yield of (\d+)%.*runs for (\d+) years and has a duration of ([\d.]+) years.*runs for (\d+) years and has a duration of ([\d.]+) years/.exec(q.prompt.text)!.slice(1).map(Number) as [number, number, number, number, number, number];
        const [h, y, l1, a, l2, b] = m;
        expect(cap(q, /years is worth (0\.\d+)/)).toBe(pv(y, h));
        // Such durations exist: some coupon rate from 5% to 12% gives them.
        for (const [life, d] of [[l1, a], [l2, b]] as const) expect(closed(12, y, life) - 0.051 <= d && d <= closed(5, y, life) + 0.051, `${q.id} ${life} ${d}`).toBe(true);
        const total = round(rs(q)[0]! * pv(y, h));
        const x = round((total * (h - a)) / (b - a));
        expect(((total - x) * a + x * b) / total).toBeCloseTo(h, 4);
        return x;
      },
      'V22.money-to-move-after-a-year': (q) => {
        const m = /Now (\d+) years.*worth ₹ ([\d,]+) and have a duration of ([\d.]+) years.*worth ₹ ([\d,]+) and have a duration of ([\d.]+) years/.exec(q.prompt.text)!.slice(1).map(n) as [number, number, number, number, number];
        const [h, s, a, l, b] = m;
        const x = round(l - ((s + l) * (h - a)) / (b - a));
        expect(((s + x) * a + (l - x) * b) / (s + l)).toBeCloseTo(h, 4);
        return x;
      },
      'V22.price-after-a-small-move-of-the-yield': (q) => {
        const [price, y] = [cap(q, /costs ₹ ([\d,]+\d)\./), pc(q)[0]!];
        const pct = (cap(q, /duration ([\d.]+) years/) / (1 + y / 100)) * (cap(q, /by (\d+) basis/) / 100);
        return price * (1 + (/yield falls/.test(q.prompt.text) ? pct : -pct) / 100);
      },
      'V22.loss-of-a-holding-with-half-yearly-yields': (q) => round((rs(q)[0]! * (cap(q, /duration is ([\d.]+)/) / (1 + pc(q)[0]! / 200)) * cap(q, /by (\d+) basis/)) / 10_000),
      'V22.move-of-the-yield-behind-a-new-price': (q) => {
        const [p0, p1] = rs(q) as [number, number];
        expect(q.prompt.text.includes('risen?')).toBe(p1 < p0);
        return round(((Math.abs(p1 - p0) / p0) * 10_000) / (cap(q, /duration ([\d.]+) years/) / (1 + pc(q)[0]! / 100)));
      },
      'V22.duration-from-three-prices': (q) => {
        const [low, mid, high] = table(q).rows.map((r) => n(r[1])) as [number, number, number];
        const wide = n(table(q).rows[2]![0]) - n(table(q).rows[0]![0]);
        expect(low > mid && mid > high).toBe(true);
        return ((low - high) * 100) / (mid * wide);
      },
      'V22.price-change-with-convexity': (q) => {
        const x = (cap(q, /by ([\d.]+) percentage/) / 100) * (q.prompt.text.includes('yield rises') ? 1 : -1);
        const change = -cap(q, /duration of ([\d.]+) and/) * x + (cap(q, /convexity of (\d+)/) * x * x) / 2;
        expect(change < 0).toBe(x > 0);
        return Math.abs(change) * 100;
      },
      'V22.convexity-from-present-values': (q) => { const { y, v } = worths(q); return sum(v.map((x, i) => x * (i + 1) * (i + 2))) / sum(v) / (1 + y / 100) ** 2; },
      'V22.premium-for-one-share-from-the-conversion-price': (q) => {
        const [face, k, price, share] = rs(q) as [number, number, number, number];
        expect(Number.isInteger(face / k)).toBe(true);
        return (price - (face / k) * share) / (face / k);
      },
      'V22.least-worth-of-a-convertible': (q) => Math.max(straight(q), cap(q, /into (\d+) shares/) * cap(q, /share costs ₹ ([\d,]+)\./)),
      'V22.fall-down-to-the-worth-as-a-plain-bond': (q) => (1 - straight(q) / rs(q)[0]!) * 100,
      'V22.years-until-the-premium-is-earned-back': (q) => {
        const [price, , share, dividend] = rs(q) as [number, number, number, number];
        const k = cap(q, /into (\d+) shares/);
        return (price - k * share) / (pc(q)[0]! * 10 - k * dividend);
      },
      'V22.share-price-for-a-forced-conversion': (q) => {
        const [face, k, call] = rs(q) as [number, number, number];
        return (call * (1 + pc(q)[0]! / 100)) / (face / k);
      },
      'V22.what-a-holder-does-when-the-bond-is-called': (q) => {
        const [, call, share, dealer] = rs(q) as [number, number, number, number];
        const worth = share * cap(q, /into (\d+) shares/);
        expect(dealer).toBeLessThan(Math.max(worth, call));
        return worth > call ? `Change the bond into shares worth ₹ ${worth.toLocaleString('en-IN')}` : `Take the call price of ₹ ${call.toLocaleString('en-IN')} in cash`;
      },
      'V22.convertible-against-shares-after-a-fall': (q) => {
        const [money, price, share, plain] = rs(q) as [number, number, number, number];
        const left = 1 - pc(q)[0]! / 100;
        const count = cap(q, /either (\d+) convertible/);
        expect(count * price).toBe(money);
        return round(count * Math.max(plain, cap(q, /into (\d+) shares/) * share * left) - (money / share) * share * left);
      },
      'V22.premium-of-a-warrant': (q) => {
        const [w, k, share] = rs(q) as [number, number, number];
        return w - (/buy one/.test(q.prompt.text) ? 1 : cap(q, /buy (\d+) new/)) * (share - k);
      },
      'V22.return-on-warrants-at-the-end': (q) => {
        const [share, w, k] = rs(q) as [number, number, number];
        return ((share * (1 + pc(q)[0]! / 100) - k) / w - 1) * 100;
      },
      'V22.share-price-after-all-warrants-are-used': (q) => {
        const [old, m] = [cap(q, /has ([\d,]+) shares/), cap(q, /lenders ([\d,]+) warrants/)];
        const [share, k] = rs(q) as [number, number];
        return (old * share + m * k) / (old + m) - k;
      },
    },
  });
  intermediateChecks(templates, pack);

  it('directions and verdicts go both ways', () => {
    const kinds: Record<string, (q: McqQuestion) => string> = {
      'V22.price-after-a-small-move-of-the-yield': (q) => String(q.prompt.text.includes('yield rises')),
      'V22.move-of-the-yield-behind-a-new-price': (q) => String(q.prompt.text.includes('risen?')),
      'V22.price-change-with-convexity': (q) => String(q.prompt.text.includes('yield rises')),
      'V22.least-worth-of-a-convertible': (q) => String(n(answerOf(q)) === cap(q, /into (\d+) shares/) * cap(q, /share costs ₹ ([\d,]+)\./)),
      'V22.what-a-holder-does-when-the-bond-is-called': (q) => answerOf(q).slice(0, 6),
      'V22.duration-from-three-prices': (q) => String(q.prompt.text.includes('may call')),
    };
    for (const [id, of] of Object.entries(kinds)) {
      const seen = Array.from({ length: 200 }, (_, i) => of(build<McqQuestion>(templates, id, i + 1)));
      const first = seen.filter((x) => x === seen[0]).length;
      expect(new Set(seen).size, id).toBe(2);
      expect(Math.min(first, 200 - first), id).toBeGreaterThan(30);
    }
  });
});
