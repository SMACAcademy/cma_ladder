import { describe, expect, it } from 'vitest';
import { pack } from '@/content/T/T26.pack';
import type { McqQuestion, Question } from '@/content/types';
import { templates } from '@/generators/T/T26';
import { answerOf, at, build, cap, cellOf, n, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';
import { length, spare, type Work } from './T24.kit';

const many = (id: string, count = 200) => Array.from({ length: count }, (_, i) => build<McqQuestion>(templates, id, i + 1));
/** Share of the normal curve below z, by adding up thin strips under it. */
const below = (z: number) => {
  const steps = 4000;
  const h = (z + 8) / steps;
  const f = (x: number) => Math.exp((-x * x) / 2) / Math.sqrt(2 * Math.PI);
  let s = 0;
  for (let i = 0; i < steps; i += 1) s += f(-8 + (i + 0.5) * h) * h;
  return s;
};
const pct = (z: number) => Math.round(below(z) * 1e4) / 100;
interface Guess { id: string; before: string[]; o: number; m: number; p: number }
const guesses = (q: Question): Guess[] => {
  const t = q.prompt.tables!.find((x) => x.head.includes('Optimistic'))!;
  const c = t.head.indexOf('Optimistic');
  return t.rows.map((r) => ({ id: r[0]!, before: c === 1 || r[1] === 'None' ? [] : r[1]!.split(', '), o: Number(r[c]), m: Number(r[c + 1]), p: Number(r[c + 2]) }));
};
const mean = (g: { o: number; m: number; p: number }) => (g.o + 4 * g.m + g.p) / 6;
const alone = (q: Question) => ({ o: at(q, 'Optimistic'), m: at(q, 'Most likely'), p: at(q, 'Pessimistic') });
/** Critical activities are those with nothing to spare; their variances add up. */
const project = (q: Question) => {
  const gs = guesses(q);
  const ws: Work[] = gs.map((g) => ({ id: g.id, before: g.before, time: mean(g) }));
  const tight = gs.filter((g) => spare(ws, g.id) === 0);
  // One critical path only: the times of the critical activities add up to the length.
  expect(tight.reduce((s, g) => s + mean(g), 0)).toBe(length(ws));
  return { length: length(ws), sd: Math.sqrt(tight.reduce((s, g) => s + ((g.p - g.o) / 6) ** 2, 0)) };
};
const level = (q: Question) => Number(cellOf(q, `${cap(q, /chance of (\d+)%/)}%`));

describe('T26 PERT: templates', () => {
  templateSuite(templates, {
    atLeast: 22,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'],
    figures: {
      'T26.expected-time-of-an-activity': (q) => mean(alone(q)),
      'T26.estimate-that-is-missing': (q) => {
        const te = cap(q, /expected time of (\d+)/);
        const e = alone(q);
        const name = /What is the ([a-z ]+) time/.exec(q.prompt.text)![1]!;
        const key = name === 'most likely' ? 'm' : name === 'optimistic' ? 'o' : 'p';
        expect(e[key]).toBeNaN();
        const fit = Array.from({ length: 200 }, (_, i) => i).filter((x) => mean({ ...e, [key]: x }) === te);
        expect(fit).toHaveLength(1);
        return fit[0]!;
      },
      'T26.when-one-estimate-changes': (q) => {
        const e = alone(q);
        const rise = cap(q, /raised by (\d+)/);
        return mean(/its pessimistic time is raised/.test(q.prompt.text) ? { ...e, p: e.p + rise } : { ...e, m: e.m + rise });
      },
      'T26.standard-deviation-of-an-activity': (q) => (at(q, 'Pessimistic') - at(q, 'Optimistic')) / 6,
      'T26.activity-with-the-least-certain-time': (q) => {
        const wide = guesses(q).sort((a, b) => b.p - b.o - (a.p - a.o));
        expect(wide[0]!.p - wide[0]!.o).toBeGreaterThan(wide[1]!.p - wide[1]!.o);
        return `Activity ${wide[0]!.id}`;
      },
      'T26.expected-length-of-a-project': (q) => project(q).length,
      'T26.standard-deviation-of-the-critical-path': (q) => Math.sqrt(guesses(q).reduce((s, g) => s + ((g.p - g.o) / 6) ** 2, 0)),
      'T26.distance-of-a-date-in-deviations': (q) => {
        const [m, v, d] = [cap(q, /length of (\d+)/), cap(q, /variance of (\d+)/), cap(q, /finished within (\d+)/)];
        expect(d > m).toBe(/deviations does this date lie after/.test(q.prompt.text));
        return Math.abs(d - m) / Math.sqrt(v);
      },
      'T26.chance-of-meeting-a-date': (q) => pct((cap(q, /finished within (\d+)/) - cap(q, /length of (\d+)/)) / cap(q, /deviation of (\d+)/)),
      'T26.chance-from-the-whole-network': (q) => {
        const p = project(q);
        return pct((cap(q, /finished within (\d+)/) - p.length) / p.sd);
      },
      'T26.chance-of-ending-between-two-dates': (q) => {
        const [m, s] = [cap(q, /length of (\d+)/), cap(q, /deviation of (\d+)/)];
        const [, a, b] = /ends between (\d+) and (\d+)/.exec(q.prompt.text)!;
        // As from the table, each of the two areas is rounded first.
        return Math.round((pct((Number(b) - m) / s) - pct((Number(a) - m) / s)) * 100) / 100;
      },
      'T26.careful-chance-with-two-critical-paths': (q) => {
        const gap = cap(q, /finishing within (\d+)/) - cap(q, /length of (\d+)/);
        return Math.min(pct(gap / Math.sqrt(at(q, 'P'))), pct(gap / Math.sqrt(at(q, 'Q'))));
      },
      'T26.penalty-to-be-expected': (q) => {
        const z = (cap(q, /more than (\d+)/) - cap(q, /length of (\d+)/)) / cap(q, /deviation of (\d+)/);
        return Math.round(((100 - pct(z)) / 100) * n(/penalty of (₹ ?[\d,]+)/.exec(q.prompt.text)![1]!));
      },
      'T26.date-for-a-wanted-chance': (q) => cap(q, /length of (\d+)/) + level(q) * Math.sqrt(cap(q, /variance of (\d+)/)),
      'T26.time-to-be-cut-for-a-wanted-chance': (q) => {
        const cut = cap(q, /length of (\d+)/) - (cap(q, /end within (\d+)/) - level(q) * cap(q, /deviation of (\d+)/));
        expect(cut).toBeGreaterThan(0);
        return cut;
      },
    },
  });
  intermediateChecks(templates, pack);

  it('each question on a chance says that only the critical path is looked at, or which path to take, and prints its z', () => {
    for (const id of ['chance-of-meeting-a-date', 'chance-from-the-whole-network', 'chance-of-ending-between-two-dates', 'penalty-to-be-expected', 'date-for-a-wanted-chance', 'time-to-be-cut-for-a-wanted-chance']) for (const q of many(`T26.${id}`, 40)) {
      expect(q.conventions!.join(' '), id).toMatch(/Only the critical path is looked at/);
      expect(q.prompt.tables!.some((t) => t.head.includes('z')), id).toBe(true);
    }
    for (const q of many('T26.careful-chance-with-two-critical-paths', 40)) expect(q.prompt.text).toMatch(/the path that gives the lower chance/);
  });

  it('no feedback calls a figure a plain average when it is not one', () => {
    for (const q of many('T26.when-one-estimate-changes')) {
      const e = alone(q);
      const plain = (e.o + e.m + e.p + cap(q, /raised by (\d+)/)) / 3;
      for (const o of q.options) if (JSON.stringify(o).includes('plain average')) expect(Number(o.text)).toBeCloseTo(plain, 1);
    }
  });

  it('advice does not repeat before twelve cases', () => {
    expect(new Set(many('T26.what-a-chance-tells', 400).map((q) => q.prompt.text)).size).toBeGreaterThanOrEqual(12);
  });

  it('every table of the normal curve is right', () => {
    let seen = 0;
    for (const t of templates) for (const q of many(t.id, 40)) for (const x of q.prompt.tables ?? []) {
      if (x.head[0] === 'z') for (const r of x.rows) { expect(Number(r[1]), r[0]).toBe(Math.round((below(Number(r[0])) - 0.5) * 1e4) / 1e4); seen += 1; }
      if (x.head[1] === 'z') for (const r of x.rows) { expect(Math.abs(below(Number(r[1])) * 100 - n(r[0]!)), r[0]).toBeLessThan(0.1); seen += 1; }
    }
    expect(seen).toBeGreaterThan(500);
  });

  it('estimates rise from best to worst, and dates lie on both sides of the expected end', () => {
    for (const id of ['T26.expected-length-of-a-project', 'T26.chance-from-the-whole-network', 'T26.standard-deviation-of-the-critical-path']) {
      for (const q of many(id)) for (const g of guesses(q)) {
        expect(g.o).toBeGreaterThan(0);
        expect(g.m).toBeGreaterThan(g.o);
        expect(g.p).toBeGreaterThan(g.m);
      }
    }
    for (const id of ['T26.chance-of-meeting-a-date', 'T26.chance-from-the-whole-network']) {
      const early = many(id).filter((q) => n(answerOf(q)) < 50).length;
      expect(early, id).toBeGreaterThan(60);
      expect(early, id).toBeLessThan(140);
    }
  });
});
