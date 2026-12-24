import { toDecimals } from '@/engine/math/round';
import { describe, expect, it } from 'vitest';
import { pack } from '@/content/N/N11.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/N/N11';
import { answerOf, build, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

/** Area of the normal curve up to z, by strips. The printed table has four places, so a rupee answer is worked with these. */
const cache = new Map<number, number>();
const upTo = (z: number): number => {
  const key = Math.round(z * 1e4);
  if (!cache.has(key)) {
    const w = (z + 8) / 8000;
    let a = 0;
    for (let i = 0; i < 8000; i++) a += Math.exp(-((-8 + (i + 0.5) * w) ** 2) / 2) * w;
    cache.set(key, Math.round((a / Math.sqrt(2 * Math.PI)) * 1e4) / 1e4);
  }
  return cache.get(key)!;
};
const n = (x: string) => Number(x.replace(/[₹,\s]/g, ''));
const find = (q: McqQuestion, re: RegExp) => n(re.exec(q.prompt.text)![1]!);
const all = (q: McqQuestion, re: RegExp) => [...q.prompt.text.matchAll(re)].map((m) => n(m[1]!));
const rows = (q: McqQuestion, t = 0) => q.prompt.tables![t]!.rows;
const mean = (q: McqQuestion) => find(q, /expected length of (\d+)/);
const sd = (q: McqQuestion) => find(q, /deviation of (\d+)/);
const pct = (x: number) => Math.round(x * 1e6) / 1e4;
const money = (q: McqQuestion) => all(q, /₹ ([\d,]+)/g);
const level = (q: McqQuestion) => { const m = /(\d+)% lies below ([\d.]+) .+ Within ([\d.]+)/.exec(q.conventions.join(' '))!; return { one: Number(m[2]), two: Number(m[3]) }; };

describe('N11 PERT: templates', () => {
  templateSuite(templates, {
    atLeast: 20,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'],
    figures: {
      'N11.extreme-estimate-worked-back': (q) => {
        const [m, te, s] = [find(q, /most likely time of (\d+)/), find(q, /expected time of (\d+)/), sd(q)];
        // Try all whole pairs of extremes.
        for (let o = 0; o <= m; o++) for (let p = m; p < 200; p++) if (o + 4 * m + p === 6 * te && p - o === 6 * s) return /\*\*pess/.test(q.prompt.text) ? p : o;
        return NaN;
      },
      'N11.spread-of-many-equal-steps': (q) => { const [k, o, , p] = /has (\d+) activities.+?estimates (\d+), (\d+) and (\d+)/.exec(q.prompt.text)!.slice(1).map(Number) as [number, number, number, number]; return Math.sqrt((k * (p - o) ** 2) / 36); },
      'N11.spread-left-for-one-activity': (q) => { let x = 0; const others = rows(q).reduce((a, r) => a + n(r[1]!) ** 2, 0); while (others + (x + 1) ** 2 <= sd(q) ** 2) x++; return x; },
      'N11.path-that-is-longest-on-average': (q) => {
        const chains: number[] = [];
        for (const r of rows(q)) { const t = (n(r[2]!) + 4 * n(r[3]!) + n(r[4]!)) / 6; if (r[1] === 'None') chains.push(t); else chains[chains.length - 1]! += t; }
        expect(chains).toHaveLength(2);
        return Math.max(...chains);
      },
      'N11.chance-of-a-penalty': (q) => pct(upTo((mean(q) + find(q, /begin only (\d+)/) - find(q, /finished within (\d+)/)) / sd(q))),
      'N11.date-from-another-date': (q) => {
        const [m, d] = [find(q, /need (\d+)/), find(q, /done within (\d+)/)];
        const [p1, p2] = all(q, /chance of ([\d.]+)%/g) as [number, number];
        const z = (p: number) => { let x = 0; while (upTo(x) < p / 100 - 0.00005) x += 0.05; return Math.round(x * 100) / 100; };
        return m + (z(p2) * (d - m)) / z(p1);
      },
      'N11.chance-seen-at-a-review': (q) => {
        const today = find(q, /At the end of week (\d+)/);
        const next = /and ([A-E]) begins/.exec(q.prompt.text)![1]!;
        const open = rows(q).filter((r) => r[0]! >= next);
        const spread = Math.sqrt(open.reduce((a, r) => a + n(r[2]!) ** 2, 0));
        return pct(upTo((find(q, /by the end of week (\d+)/) - today - open.reduce((a, r) => a + n(r[1]!), 0)) / spread));
      },
      'N11.both-paths-in-time': (q) => pct(rows(q).reduce((c, r) => c * upTo((find(q, /within (\d+)/) - n(r[1]!)) / n(r[2]!)), 1)),
      'N11.path-most-likely-to-be-late': (q) => {
        const risk = rows(q).map((r) => ({ id: r[0], late: 1 - upTo((find(q, /within (\d+)/) - n(r[1]!)) / n(r[2]!)) })).sort((a, b) => b.late - a.late);
        return `${risk[0]!.id}, with ${toDecimals(pct(risk[0]!.late), 2)}%`;
      },
      'N11.stretch-that-holds-the-end': (q) => { const k = level(q).two * sd(q); return `Weeks ${toDecimals(mean(q) - k, 2)} to ${toDecimals(mean(q) + k, 2)}`; },
      'N11.bid-that-covers-the-cost': (q) => { const [fixed, week] = money(q) as [number, number]; return fixed + week * (mean(q) + level(q).one * sd(q)); },
      'N11.chance-behind-a-price': (q) => { const [price, fixed, week] = money(q) as [number, number, number]; return pct(upTo(((price - fixed) / week - mean(q)) / sd(q))); },
      'N11.expected-gain-of-a-risky-project': (q) => { const [cost, high, low] = money(q) as [number, number, number]; const p = upTo((find(q, /within (\d+)/) - mean(q)) / sd(q)); return low - cost + p * (high - low); },
      'N11.most-to-pay-for-weeks-won': (q) => { const [z1, z2] = [0, find(q, /path by (\d+)/)].map((c) => (find(q, /within (\d+)/) - mean(q) + c) / sd(q)) as [number, number]; return money(q)[0]! * (upTo(z2) - upTo(z1)); },
    },
  });
  intermediateChecks(templates, pack);

  const many = (id: string) => Array.from({ length: 200 }, (_, i) => build<McqQuestion>(templates, id, i + 1));

  it('the levels of the bids are true of the normal curve', () => {
    for (const q of many('N11.stretch-that-holds-the-end').slice(0, 40)) {
      const share = find(q, /chance of (\d+)%/) / 100;
      expect(upTo(level(q).one)).toBeCloseTo(share, 2);
      expect(2 * upTo(level(q).two) - 1).toBeCloseTo(share, 2);
    }
  });

  it('says in every question on a chance which paths count', () => {
    for (const t of templates) for (const q of many(t.id).slice(0, 25)) {
      if (!/deviation/.test(JSON.stringify(q.prompt)) || !/chance|likely|gain|worth/.test(q.prompt.text) || q.kind !== 'mcq' || t.conceptId === 'c1' || !q.prompt.text.includes(' is to ')) continue;
      expect(q.conventions.join(' '), q.id).toMatch(/Only the critical path|single chain|share no activity|^The lengths of the paths/);
    }
  });

  it('the same path or side is not always right, and one week is a week', () => {
    const worst = many('N11.path-most-likely-to-be-late');
    for (const id of ['P', 'Q', 'R']) expect(worst.filter((q) => answerOf(q).startsWith(id)).length).toBeGreaterThan(30);
    const longest = worst.filter((q) => /also the longest path/.test(q.explanation)).length / worst.length;
    expect(longest).toBeGreaterThan(0.15);
    expect(longest).toBeLessThan(0.6);
    for (const t of templates) for (const q of many(t.id).slice(0, 60)) expect(JSON.stringify(q), q.id).not.toMatch(/\b1 (days|weeks)\b/);
  });
});
