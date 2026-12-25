import { toDecimals } from '@/engine/math/round';
import { describe, expect, it } from 'vitest';
import { pack } from '@/content/N/N18.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/N/N18';
import { answerOf, build, rs, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

const num = (s: string) => Number(s.replace(/[₹%,\s+]/g, '').replace('−', '-'));
const rows = (q: McqQuestion) => q.prompt.tables![0]!.rows;
const col = (q: McqQuestion, i = 1) => rows(q).map((r) => num(r[i]!));
const find = (q: McqQuestion, re: RegExp) => num(re.exec(q.prompt.text)![1]!);
const sum = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0);

describe('N18 tools for data analytics: templates', () => {
  templateSuite(templates, {
    atLeast: 24,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'],
    figures: {
      'N18.rows-that-stay': (q) => { const [n, a, b, c, d] = q.prompt.text.match(/\d[\d,]*/g)!.map(num) as [number, number, number, number, number]; return n - a - b - c + d; },
      'N18.total-after-a-bad-join': (q) => sum(rows(q).flatMap((r) => Array.from({ length: num(r[2]!) }, () => num(r[1]!)))),
      'N18.which-cell-explains-the-change': (q) => rows(q).map((r) => [num(r[2]!) - num(r[1]!), r[0]!] as const).reduce((a, b) => (b[0] < a[0] ? b : a))[1],
      'N18.did-price-or-volume-grow': (q) => { const [g, p] = [find(q, /up by ([\d.]+)%/), find(q, /raised by (\d+)%/)]; return (100 * (g - p)) / (100 + p); },
      'N18.which-driver-moves-the-profit': (q) => {
        const [n, p, c, f] = q.prompt.text.match(/\d[\d,]*/g)!.map(num) as [number, number, number, number];
        const s = col(q);
        const gain = [n * p * s[0]!, n * (p - c) * s[1]!, -n * c * s[2]!, -f * s[3]!];
        return ['Price', 'Number sold', 'Variable cost', 'Fixed cost'][gain.indexOf(Math.max(...gain))]!;
      },
      'N18.profit-after-the-hidden-work': (q) => { const [a, b] = rs(q).slice(-2) as [number, number]; const [s, d, o, r] = col(q, q.prompt.text.includes('**Special**') ? 2 : 1) as [number, number, number, number]; return s - (d + a * o + b * r); },
      'N18.amount-behind-a-share': (q) => { const [, shop, way] = /at the (\w+) take by (\w+)/.exec(q.prompt.text)!; return (num(rows(q).find((r) => r[0] === shop)![['Cash', 'UPI', 'Card'].indexOf(way!) + 1]!) / 100) * num(rows(q).find((r) => r[0] === shop)![4]!); },
      'N18.forecast-from-a-printed-output': (q) => { const [a, b, c] = col(q); return a! + b! * find(q, /give for (\d+)/) + c! * find(q, /\) and (\d+)/); },
      'N18.a-line-that-only-climbs': (q) => { const x = col(q); const steps = x.map((v, i) => v - (x[i - 1] ?? 0)); const d = steps.at(-1)! - steps.at(-2)!; return `${d < 0 ? 'Down' : 'Up'} by ₹ ${Math.abs(d)} lakh`; },
      'N18.who-has-really-said-so': (q) => (100 * find(q, /and ([\d,]+) of these/)) / find(q, /its ([\d,]+) buyers/),
      'N18.average-of-the-averages': (q) => sum(col(q, 1).map((s, i) => s * col(q, 2)[i]!)) / sum(col(q, 1)),
      'N18.both-better-and-all-worse': (q) => {
        const m = (a: number, b: number) => (col(q, a)[0]! * col(q, b)[0]! + col(q, a)[1]! * col(q, b)[1]!) / sum(col(q, a));
        const d = m(3, 4) - m(1, 2);
        return `${d < 0 ? 'Down' : 'Up'} by ${toDecimals(Math.round(Math.abs(d) * 10) / 10, 1)} points`;
      },
    },
  });
  intermediateChecks(templates, pack);

  it('no answer is always the same: drivers, directions and lines', () => {
    const seen: Record<string, Map<string, number>> = {};
    const note = (id: string, x: string) => { const m = (seen[id] ??= new Map()); m.set(x, (m.get(x) ?? 0) + 1); };
    for (let seed = 1; seed <= 200; seed++) {
      note('driver', answerOf(build(templates, 'N18.which-driver-moves-the-profit', seed)));
      note('mix', answerOf(build(templates, 'N18.both-better-and-all-worse', seed)).split(' ')[0]!);
      note('line', answerOf(build(templates, 'N18.a-line-that-only-climbs', seed)).split(' ')[0]!);
    }
    expect(seen.driver!.size).toBe(4);
    for (const id of ['driver', 'mix', 'line']) expect(Math.max(...seen[id]!.values()), id).toBeLessThan(150);
    for (const id of ['mix', 'line']) expect(seen[id]!.size).toBe(2);
  });

  it('both better: the explanation says truly what the margins and what the mix have done', () => {
    const kinds = new Set<string>();
    for (let seed = 1; seed <= 300; seed++) {
      const q = build<McqQuestion>(templates, 'N18.both-better-and-all-worse', seed);
      const [a, m, b, n] = [1, 2, 3, 4].map((i) => col(q, i)) as [number[], number[], number[], number[]];
      const of = (s: number[], g: number[]) => (s[0]! * g[0]! + s[1]! * g[1]!) / sum(s);
      const margins = of(a, n) - of(a, m);
      const mix = of(b, n) - of(a, n);
      const said = q.explanation;
      const kind = said.includes('the firm is worse') ? 'worse' : said.includes('points away') ? 'against' : 'with';
      kinds.add(kind);
      expect(kind).toBe(margins + mix < 0 ? 'worse' : mix < 0 ? 'against' : 'with');
      if (kind === 'with') expect(said).toContain(`alone would have brought ${toDecimals(margins, 1)} points. The other ${toDecimals(mix, 1)} come`);
      if (kind === 'against') expect(said).toContain(`took ${toDecimals(-mix, 1)} points away`);
    }
    // The mix seldom loses against the margins, so this case need not come up.
    expect(kinds.size).toBeGreaterThanOrEqual(2);
  });

  it('a question that names programs says of when', () => {
    for (let seed = 1; seed <= 50; seed++) expect(build(templates, 'N18.match-the-programs', seed).prompt.text).toContain('December 2026');
  });
});
