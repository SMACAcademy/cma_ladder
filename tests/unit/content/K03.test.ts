import { describe, expect, it } from 'vitest';
import { pack } from '@/content/K/K03.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/K/K03';
import { anyKey, isTie } from '@/generators/K/K01.shared';
import { makeRng } from '@/generators/rng';
import { answerOf, build, cap, n, pc, rs, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

const rupee = (x: number) => {
  const r = Math.round(x * 100) / 100;
  return `₹ ${r.toLocaleString('en-IN', Number.isInteger(r) ? {} : { minimumFractionDigits: 2 })}`;
};
const table = (q: McqQuestion) => q.prompt.tables![0]!;
const rows = (q: McqQuestion) => table(q).rows.map((r) => r.slice(1).map((x) => n(x)));

describe('K03 value chain analysis and value engineering: templates', () => {
  templateSuite(templates, {
    atLeast: 18,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8'],
    figures: {
      'K03.rise-in-value-at-the-same-function': (q) => (100 * (rs(q)[0]! - rs(q)[1]!)) / rs(q)[1]!,
      'K03.change-in-value-when-both-move': (q) => {
        const [f0, f1] = [cap(q, /(\d+) points of 100/), cap(q, /gets (\d+) points/)];
        const [c0, c1] = rs(q) as [number, number];
        // Points for a rupee, after and before.
        return ((f1 / c1 - f0 / c0) / (f0 / c0)) * 100;
      },
      'K03.cheapest-way-that-does-the-work': (q) => {
        const [force, life] = [cap(q, /least (\d+) kg/), cap(q, /least (\d+) years/)];
        const good = table(q).rows.filter((r) => n(r[3]!) >= force && n(r[4]!) >= life);
        const cost = (r: readonly string[]) => n(r[1]!) + rs(q)[0]! * n(r[2]!);
        const low = Math.min(...good.map(cost));
        expect(good.filter((r) => cost(r) === low)).toHaveLength(1);
        return good.find((r) => cost(r) === low)![0]!;
      },
      'K03.stage-that-earns-best-on-its-capital': (q) => {
        const best = Math.max(...rows(q).map(([, p, k]) => p! / k!));
        return table(q).rows[rows(q).findIndex(([, p, k]) => p! / k! === best)]![0]!;
      },
      'K03.gain-from-taking-over-a-stage': (q) => {
        const [price, own, fixed, capital] = rs(q) as [number, number, number, number];
        const [d, r] = pc(q) as [number, number];
        const u = cap(q, /sells ([\d,]+) /);
        const [user, dealersPay] = [u * price, (u * price * (100 - d)) / 100];
        return rupee(user - dealersPay - u * own - fixed - (capital * r) / 100);
      },
      'K03.price-at-which-the-buyer-is-as-well-off': (q) => {
        const [rival, tariff, repairs, training] = rs(q) as [number, number, number, number];
        const y = cap(q, /for (\d) years/);
        let price = rival;
        for (let i = 0; i < y; i++) price += cap(q, /uses ([\d,]+) units/) * tariff + repairs;
        return rupee(price - training);
      },
      'K03.saving-that-a-strip-down-shows': (q) => {
        const t = table(q).rows;
        const now = t.reduce((s, r) => s + n(r[1]!), 0);
        const best = t.reduce((s, r) => s + (r[3] === 'as good' ? Math.min(n(r[1]!), n(r[2]!)) : n(r[1]!)), 0);
        return rupee(now - best);
      },
      'K03.saving-from-one-idea-in-a-family': (q) => rupee(rows(q).map(([u, s, a]) => u! * s! - a!).filter((x) => x > 0).reduce((a, b) => a + b, 0)),
      'K03.cost-of-a-function-above-its-worth': (q) => {
        const t = table(q);
        const col = t.head.indexOf(/give “([^”]+)”/.exec(q.prompt.text)![1]!);
        for (const r of t.rows) expect(r.slice(2).reduce((s, x) => s + parseFloat(x), 0)).toBe(100);
        const cost = t.rows.reduce((s, r) => s + n(r[1]!) * parseFloat(r[col]!), 0) / 100;
        return rupee(cost - (rs(q)[0]! * pc(q)[0]!) / 100);
      },
      'K03.units-until-the-change-has-paid': (q) => {
        const [screw, clip, fit, tools, scrap] = rs(q) as [number, number, number, number, number];
        const store = cap(q, /store for ([\d,]+) units/);
        return ((tools + store * screw - store * scrap) / (screw - clip - fit)).toLocaleString('en-IN');
      },
      'K03.yearly-gain-from-the-dearer-part': (q) => {
        const [p0, p1, work, lost] = rs(q) as [number, number, number, number];
        const h = cap(q, /runs ([\d,]+) hours/);
        const [l0, l1] = [cap(q, /lasts ([\d,]+) hours\. A better/), cap(q, /₹ [\d,]+ and lasts ([\d,]+) hours\. Each/)];
        const still = cap(q, /for (\d) hour/) * lost;
        return rupee((h / l0) * p0 + (h / l0 - h / l1) * (work + still) - (h / l1) * p1);
      },
    },
  });
  intermediateChecks(templates, pack);

  it('a slip that ends exactly between two printed figures is never offered', () => {
    expect([isTie(122.5), isTie(122.4), isTie(-7.5), isTie(12.345, 2), isTie(12.34, 2)]).toEqual([true, false, true, true, false]);
    const slip = (value: number) => ({ value, mistake: 'm', why: 'w' });
    for (let seed = 1; seed <= 20; seed++) {
      const kept = anyKey(makeRng(String(seed)), [slip(122.5), slip(120), slip(97)]);
      expect(kept.map((e) => e.value).sort((a, b) => a - b)).toEqual([97, 120]);
      expect(kept.filter((e) => e.key)).toHaveLength(1);
    }
  });

  it('the lure of the cheapest way always fails a test', () => {
    for (let seed = 1; seed <= 60; seed++) {
      const q = build<McqQuestion>(templates, 'K03.cheapest-way-that-does-the-work', seed);
      const cost = (r: readonly string[]) => n(r[1]!) + rs(q)[0]! * n(r[2]!);
      const low = [...table(q).rows].sort((a, b) => cost(a) - cost(b))[0]!;
      expect(low[0]).not.toBe(answerOf(q));
    }
  });
});
