import { describe, expect, it } from 'vitest';
import { pack } from '@/content/V/V15.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/V/V15';
import { answerOf, build, cap, n, pc, rs, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

const round = Math.round;
const rows = (q: McqQuestion, i = 0) => q.prompt.tables![i]!.rows;
const g = (q: McqQuestion, start: string) => n(q.prompt.tables!.flatMap((t) => t.rows).find((r) => r[0]!.startsWith(start))![1]!);
const pow = (pct: number, y: number) => (1 + pct / 100) ** -y;
const level = (pct: number, y: number) => (1 - pow(pct, y)) / (pct / 100);
const usd = (q: McqQuestion) => cap(q, /US \$ ([\d,]+)/);
const [BID, ASK] = [1, 2];
const quote = (q: McqQuestion, side: number) => { const r = rows(q)[0]!; expect(Number(r[BID])).toBeLessThan(Number(r[ASK])); return Number(r[side]); };
const inr = (x: number) => `₹ ${round(x).toLocaleString('en-IN')}`;
/** Checks an answer that rounds on the way, against an exact working. */
const close = (exact: number, q: McqQuestion, by = 2) => { expect(Math.abs(exact - n(answerOf(q)))).toBeLessThan(by); return n(answerOf(q)); };

describe('V15 Cross-border leases, and sale and lease back: templates', () => {
  templateSuite(templates, {
    atLeast: 21,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'],
    figures: {
      'V15.cash-on-the-day-of-the-sale': (q) => { const [p, b, l] = rs(q) as [number, number, number]; return round(p - l - ((p - b) * pc(q)[0]!) / 100); },
      'V15.price-that-leaves-a-wanted-sum': (q) => {
        const [want, b, l] = rs(q) as [number, number, number];
        const p = n(answerOf(q));
        expect(Math.abs(p - ((p - b) * pc(q)[0]!) / 100 - l - want)).toBeLessThan(1);
        return p;
      },
      'V15.rent-quoted-per-thousand': (q) => {
        const [p, share] = rs(q) as [number, number];
        const times = { month: 12, quarter: 4, 'half-year': 2 }[/end of each (\S+)\. The/.exec(q.prompt.text)![1]!]!;
        const years = cap(q, /back for (\d) years/);
        expect(share * times * years).toBeGreaterThan(1000);
        return (p / 1000) * share * times;
      },
      'V15.rate-hidden-in-a-lease-back': (q) => {
        const [p, rent, end] = rs(q) as [number, number, number];
        const y = cap(q, /back for (\d) years/);
        let [low, high] = [0, 100];
        for (let i = 0; i < 60; i++) { const m = (low + high) / 2; if (rent * level(m, y) + end * pow(m, y) > p) low = m; else high = m; }
        return round(low);
      },
      'V15.does-the-deal-pay': (q) => {
        const [p, rent] = rs(q) as [number, number];
        const y = cap(q, /for (\d) years/);
        const [b, dep, end, tax, a, f] = ['Written', 'Depreciation', 'Sale after', 'Tax rate', 'Annuity', 'Factor'].map((s) => g(q, s)) as [number, number, number, number, number, number];
        expect(dep * y).toBe(b);
        const k = Number((g(q, 'Loan rate') * (1 - tax / 100)).toFixed(4));
        expect(rows(q).some((r) => r[0] === `Annuity factor at ${k}%`)).toBe(true);
        expect([a, f]).toEqual([expect.closeTo(level(k, y), 4), expect.closeTo(pow(k, y), 4)]);
        const t = tax / 100;
        const gain = p - (p - b) * t - rent * (1 - t) * a - dep * t * a - end * (1 - t) * f;
        const said = answerOf(q);
        expect(Math.abs(Math.abs(gain) - n(said))).toBeLessThan(3);
        return gain > 0 ? `Sell and lease back, for a gain of ${inr(n(said))}` : `Keep it, as the deal would lose ${inr(n(said))}`;
      },
      'V15.highest-rent-for-the-seller': (q) => {
        const [p, b] = rs(q) as [number, number];
        const [tax, loan, k] = pc(q) as [number, number, number];
        const y = cap(q, /back for (\d) years/);
        const a = cap(q, /% is (\d\.\d{4})/);
        expect(k).toBeCloseTo(loan * (1 - tax / 100), 6);
        expect(a).toBeCloseTo(level(k, y), 4);
        const t = tax / 100;
        return close((p - (p - b) * t) / a / (1 - t) - ((b / y) * t) / (1 - t), q);
      },
      'V15.new-owners-tax-saving': (q) => round((((rs(q)[1]! * Number(/(\d+)% a year/.exec(q.conventions.join(' '))![1])) / 100) * pc(q)[0]!) / 100),
      'V15.rent-that-the-new-owner-needs': (q) => {
        const [p, b, end] = rs(q) as [number, number, number];
        const [tax, k] = pc(q) as [number, number];
        const y = cap(q, /for (\d) years/);
        const [a, f] = [g(q, 'Annuity'), g(q, 'Factor')];
        expect([a, f]).toEqual([expect.closeTo(level(k, y), 4), expect.closeTo(pow(k, y), 4)]);
        const rent = n(answerOf(q));
        const t = tax / 100;
        expect(Math.abs((rent * (1 - t) + (b / y) * t) * a + end * (1 - t) * f - p)).toBeLessThan(4);
        return rent;
      },
      'V15.rupees-for-a-dollar-rent': (q) => round(usd(q) * quote(q, q.prompt.text.includes('receives') ? BID : ASK)),
      'V15.rent-after-a-fall-of-the-rupee': (q) => {
        const ask = quote(q, ASK);
        const then = Number((ask * (1 + pc(q)[0]! / 100) ** cap(q, /end of year (\d)/)).toFixed(2));
        return round(usd(q) * (then - ask));
      },
      'V15.dollar-rate-and-rupee-rate': (q) => {
        const [f, x] = pc(q).map((v) => 1 + v / 100) as [number, number];
        const v = q.prompt.text.includes('counted in rupees') ? f * x : x / f;
        return round((v - 1) * 10_000 + 1e-7) / 100;
      },
      'V15.rent-with-tax-at-source-on-top': (q) => {
        const full = usd(q) / (1 - pc(q)[0]! / 100);
        return round(full * quote(q, ASK));
      },
      'V15.dollar-lease-or-rupee-lease': (q) => {
        const ask = quote(q, ASK);
        const up = 1 + pc(q)[0]! / 100;
        const f = rows(q, 1).map((r) => n(r[1]!));
        const k = Number(/at (\d+)%/.exec(rows(q, 1)[0]![0]!)![1]);
        f.forEach((x, i) => expect(x).toBeCloseTo(pow(k, i + 1), 4));
        const dollar = f.reduce((s, x, i) => s + usd(q) * Number((ask * up ** (i + 1)).toFixed(2)) * x, 0);
        const rupee = rs(q)[0]! * f.reduce((s, x) => s + x, 0);
        const said = n(answerOf(q));
        expect(Math.abs(Math.abs(dollar - rupee) - said)).toBeLessThan(4);
        return `The ${dollar < rupee ? 'dollar' : 'rupee'} lease, by ${inr(said)}`;
      },
      'V15.tax-saved-in-two-countries': (q) => {
        const p = rs(q)[0]!;
        const both = [...q.prompt.text.matchAll(/over (\d+) years at a tax rate of (\d+)%/g)].map((m) => [Number(m[1]), Number(m[2])] as const);
        expect(both).toHaveLength(2);
        const k = Number(/at (\d+)%/.exec(rows(q)[0]![0]!)![1]);
        both.forEach(([y], i) => expect(n(rows(q)[i]![1]!)).toBeCloseTo(level(k, y), 4));
        return close(both.reduce((s, [y, t], i) => s + ((p / y) * t * n(rows(q)[i]![1]!)) / 100, 0), q);
      },
    },
  });
  intermediateChecks(templates, pack);

  it('each side wins at times', () => {
    const over = (id: string, start: string) => Array.from({ length: 200 }, (_, i) => answerOf(build<McqQuestion>(templates, id, i + 1))).filter((s) => s.startsWith(start)).length;
    for (const [id, start] of [['V15.does-the-deal-pay', 'Sell'], ['V15.dollar-lease-or-rupee-lease', 'The dollar']] as const) {
      expect(over(id, start), id).toBeGreaterThan(50);
      expect(over(id, start), id).toBeLessThan(150);
    }
  });
});
