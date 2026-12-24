import { describe, expect, it } from 'vitest';
import { pack } from '@/content/C/C46.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/C/C46';
import { answerOf, at, build, cap, n, pc, rs, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

const rowsOf = (q: McqQuestion) => (q.prompt.tables?.[0]?.rows ?? []).map((r) => [r[0] as string, ...r.slice(1).map((c) => n(c))] as [string, ...number[]]);

describe('C46 divisions and their returns: templates', () => {
  templateSuite(templates, {
    atLeast: 24,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'],
    figures: {
      'C46.roe-with-borrowed-assets': (q) => {
        // Assets of 100.
        const [m = NaN, d = NaN] = pc(q);
        return (m * cap(q, /assets ([\d.]+) times/)) / (100 - d) * 100;
      },
      'C46.sales-needed-for-a-target-roe': (q) => {
        const [, now = NaN, target = NaN] = pc(q);
        const profit = ((rs(q)[0] ?? NaN) / cap(q, /multiplier is ([\d.]+)\. A/)) * target;
        return profit / now;
      },
      'C46.what-raised-the-return-on-equity': (q) => {
        const [s, p, a, e] = rowsOf(q).map((r) => r[2]! / r[1]!) as [number, number, number, number];
        if (p / s > 1.01) return 'A higher profit margin';
        return s / a > 1.01 ? 'Faster turnover of assets' : a / e > 1.01 ? 'More use of borrowed money' : '';
      },
      'C46.one-factor-of-the-five': (q) => (/tax burden/.test(q.prompt.text) ? (100 * at(q, 'Net profit')) / (at(q, 'Net profit') + at(q, 'Tax')) : (100 * (at(q, 'Net profit') + at(q, 'Tax'))) / at(q, 'Operating profit')),
      'C46.roe-from-five-factors': (q) => {
        const [o = NaN, i = NaN, t = NaN] = pc(q);
        return o * (1 - i / 100) * (1 - t / 100) * cap(q, /over ([\d.]+) times a year/) * cap(q, /are ([\d.]+) times the equity/);
      },
      'C46.roe-after-a-cheaper-loan': (q) => {
        const [e = NaN, l = NaN, p = NaN] = rs(q);
        const t = n(q.conventions[0]) / 100;
        return (100 * (p - l * ((pc(q)[1] ?? NaN) / 100)) * (1 - t)) / e;
      },
      'C46.assets-from-margin-and-roi': (q) => (rs(q)[0] ?? NaN) / ((pc(q)[1] ?? NaN) / (pc(q)[0] ?? NaN)),
      'C46.assets-to-release-for-a-target-roi': (q) => (rs(q)[1] ?? NaN) - (rs(q)[0] ?? NaN) / ((pc(q)[0] ?? NaN) / 100),
      'C46.roi-on-average-book-value': (q) => {
        const [c = NaN, b = NaN, d = NaN, p = NaN] = rs(q);
        return (100 * p) / ((c - b + (c - b - d)) / 2);
      },
      'C46.roi-as-a-machine-ages': (q) => {
        const [c = NaN, e = NaN] = rs(q);
        const d = c / cap(q, /life of (\d+)/);
        const left = c - d * (/its third year/.test(q.prompt.text) ? 2 : 3);
        return (100 * (e - d)) / left;
      },
      'C46.roi-after-entries-left-out': (q) => {
        const [p = NaN, a = NaN, b = NaN, s = NaN] = rs(q);
        return (100 * (p + s - b)) / (a + s - b);
      },
      'C46.residual-income-of-a-year': (q) => {
        const [p = NaN, a = NaN, b = NaN] = rs(q);
        return p - ((pc(q)[0] ?? NaN) / 100) * ((a + b) / 2);
      },
      'C46.required-rate-behind-residual-income': (q) => (100 * ((rs(q)[1] ?? NaN) - (rs(q)[2] ?? NaN))) / (rs(q)[0] ?? NaN),
      'C46.residual-income-of-the-manager': (q) => {
        const [s, v, f, d, a] = rowsOf(q).map((r) => r[1]) as [number, number, number, number, number];
        return s - v - f - d - (a * (pc(q)[0] ?? NaN)) / 100;
      },
      'C46.best-division-by-each-measure': (q) => {
        const rate = (pc(q)[0] ?? NaN) / 100;
        const best = (f: (a: number, p: number) => number) => rowsOf(q).reduce((x, y) => (f(y[1]!, y[2]!) > f(x[1]!, x[2]!) ? y : x))[0];
        return `${best((a, p) => p / a)} by ROI, ${best((a, p) => p - rate * a)} by RI`;
      },
      'C46.which-manager-acts-against-the-company': (q) => {
        const k = cap(q, /capital is (\d+)%/) / 100;
        const bad = rowsOf(q).filter(([, a, p, c, g]) => (p! + g!) / (a! + c!) > p! / a! !== g! - k * c! > 0).map((r) => r[0]);
        return bad.length === 2 ? 'Both of them' : bad.length === 0 ? 'Neither of them' : `Only the manager of ${bad[0]}`;
      },
      'C46.earnings-that-keep-residual-income': (q) => {
        const c = rs(q)[0] ?? NaN;
        return c / cap(q, /last (\d+) years/) + (c * (pc(q)[1] ?? NaN)) / 100;
      },
    },
  });
  intermediateChecks(templates, pack);

  it('each factor, each burden and each kind of conflict comes up', () => {
    const seen = { factor: new Set<string>(), burden: new Set<string>(), conflict: new Set<string>() };
    for (let seed = 1; seed <= 200; seed++) {
      seen.factor.add(answerOf(build<McqQuestion>(templates, 'C46.what-raised-the-return-on-equity', seed)));
      seen.burden.add(/\*\*(\w+) burden/.exec(build<McqQuestion>(templates, 'C46.one-factor-of-the-five', seed).prompt.text)?.[1] ?? '');
      seen.conflict.add(answerOf(build<McqQuestion>(templates, 'C46.which-manager-acts-against-the-company', seed)).replace(/of [A-Z]\w+/, ''));
    }
    expect([seen.factor.size, seen.burden.size, seen.conflict.size]).toEqual([3, 2, 3]);
  });

  it('no second option can be defended', () => {
    for (let seed = 1; seed <= 300; seed++) {
      // A margin of 8% also gives more than the 18% that is wanted: the question asks for exactly 18%.
      const s = build<McqQuestion>(templates, 'C46.what-the-ratios-say', seed);
      if (/wants 18%/.test(s.prompt.text)) expect(s.prompt.text).toContain('to exactly 18%');
      // Taking out old machines could lift the rate: new ones are added.
      expect(build<McqQuestion>(templates, 'C46.this-year-and-the-long-run', seed).prompt.text).not.toContain('replace old ones');
      // After a rise in prices, original cost does make old divisions look better.
      expect(JSON.stringify(build<McqQuestion>(templates, 'C46.true-profit-and-assets-used', seed))).not.toContain('gross cost makes old divisions look better');
    }
  });

  it('the reason after a wrong choice says when the label fits and does not claim that it fits here', () => {
    for (const id of ['C46.effect-of-running-in-divisions', 'C46.which-factor-does-it-raise', 'C46.this-year-and-the-long-run']) {
      for (let seed = 1; seed <= 60; seed++) for (const e of build<McqQuestion>(templates, id, seed).errors) expect(e.why, id).toMatch(/^That is so|when/);
    }
  });

  it('keyed answers on conduct follow the rates in the scene', () => {
    // The division earns 20% and capital costs 12%.
    for (let seed = 1; seed <= 200; seed++) {
      const q = build<McqQuestion>(templates, 'C46.this-year-and-the-long-run', seed);
      const rate = /(\d+)% a year/.exec(q.prompt.text)?.[1];
      if (rate) expect(answerOf(q)).toBe(Number(rate) > 12 ? 'ROI falls now, but the company gains' : 'ROI falls now, and the company loses');
    }
  });
});
