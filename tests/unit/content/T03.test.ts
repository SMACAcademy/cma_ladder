import { describe, expect, it } from 'vitest';
import { pack } from '@/content/T/T03.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/T/T03';
import { answerOf, build, cap, n, pc, rs, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

const rows = (q: McqQuestion) => q.prompt.tables![0]!.rows.map((r) => r.slice(1).map(n));
const stages = (q: McqQuestion) => rows(q).map(([m, r]) => ({ all: m! * r!, one: r! })).sort((a, b) => a.all - b.all);

describe('T03 capacity planning: templates', () => {
  templateSuite(templates, {
    atLeast: 22,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'],
    figures: {
      'T03.effective-capacity-of-a-week': (q) => {
        const [m, days, shifts, lost, repair, rate] = [/on (\d) like/, /works (\d) days/, /in (\d) shifts/, /stands for (\d) hour/, /needs (\d) hours/, /makes (\d+) units/].map((r) => cap(q, r)) as [number, number, number, number, number, number];
        // Everything that is lost, taken from the week on paper.
        return rate * (m * days * shifts * 8 - m * days * shifts * lost - m * repair);
      },
      'T03.utilisation': (q) => (rows(q)[2]![0]! / rows(q)[0]![0]!) * 100,
      'T03.efficiency': (q) => (rows(q)[2]![0]! / rows(q)[1]![0]!) * 100,
      'T03.output-from-two-rates': (q) => {
        const [a, b] = pc(q) as [number, number];
        const f = (a * b) / 10_000;
        return q.prompt.text.includes('What **output**') ? cap(q, /capacity of ([\d,]+)/) * f : cap(q, /to make ([\d,]+)/) / f;
      },
      'T03.capacity-of-a-line': (q) => stages(q)[0]!.all,
      'T03.output-at-system-efficiency': (q) => (stages(q)[0]!.all * cap(q, /in (\d+) hours/) * pc(q)[0]!) / 100,
      'T03.relief-of-a-bottleneck': (q) => {
        const [a, b] = stages(q);
        expect(a!.all + a!.one).toBeGreaterThan(b!.all);
        return b!.all;
      },
      'T03.input-through-scrap': (q) => {
        const good = cap(q, /\*\*([\d,]+) good/);
        // Forward from the printed answer: it must give the good units.
        let x = n(answerOf(q));
        for (const [r] of rows(q)) x -= (x * r!) / 100;
        expect(x).toBeCloseTo(good, 6);
        return n(answerOf(q));
      },
      'T03.machines-for-a-product': (q) => `${Math.ceil((cap(q, /sell ([\d,]+)/) * cap(q, /takes (\d+)/)) / 60 / (cap(q, /work ([\d,]+)/) * (1 - pc(q)[0]! / 100)) - 1e-9)} machines`,
      'T03.machines-with-set-ups': (q) => {
        const [d, t, b, s] = rows(q) as [number[], number[], number[], number[]];
        const hours = [0, 1].reduce((h, i) => h + (d[i]! * t[i]!) / 60 + (d[i]! / b[i]!) * s[i]!, 0);
        return `${Math.ceil(hours / ((cap(q, /work ([\d,]+)/) * (100 - pc(q)[0]!)) / 100) - 1e-9)} machines`;
      },
      'T03.capacity-cushion': (q) => 100 - (100 * cap(q, /average, ([\d,]+)/)) / cap(q, /make ([\d,]+)/),
      'T03.shortage-while-capacity-lags': (q) => {
        const [now, start] = [cap(q, /can make ([\d,]+)/), cap(q, /1 January (\d+)/)];
        return q.prompt.tables![0]!.rows.filter((r) => Number(r[0]) < start && n(r[1]) > now).reduce((s, r) => s + n(r[1]) - now, 0);
      },
      'T03.best-operating-level': (q) => {
        const best = q.prompt.tables![0]!.rows.map((r) => ({ u: r[0], c: n(r[1]) / n(r[0]) })).sort((a, b) => a.c - b.c)[0]!;
        return `${best.u} units, at ₹ ${best.c} a unit`;
      },
      'T03.when-the-next-machine-pays': (q) => {
        const [[u, f], [, g]] = rows(q) as [number[], number[]];
        return u! + (g! - f!) / rs(q)[0]!;
      },
      'T03.first-output-without-loss': (q) => {
        const c = rs(q)[0]! - rs(q)[1]!;
        const [one, two] = rows(q) as [number[], number[]];
        expect(one[0]! * c).toBeLessThan(one[1]!);
        expect(two[0]! * c).toBeGreaterThanOrEqual(two[1]!);
        return two[1]! / c;
      },
      'T03.extra-cash-from-expansion': (q) => (cap(q, /will be ([\d,]+)/) - cap(q, /can make ([\d,]+)/)) * rs(q)[0]! - rs(q)[1]!,
    },
  });

  it('says on which capacity a rate is based, and that machines are bought whole', () => {
    for (let seed = 1; seed <= 20; seed++) {
      expect(build<McqQuestion>(templates, 'T03.utilisation', seed).conventions.join(' ')).toContain('design capacity');
      expect(build<McqQuestion>(templates, 'T03.efficiency', seed).conventions.join(' ')).toContain('effective capacity');
      for (const id of ['T03.machines-for-a-product', 'T03.machines-with-set-ups']) expect(build<McqQuestion>(templates, id, seed).conventions.join(' ')).toContain('Machines are bought whole');
    }
  });

  it('no loaf of bread leaves a contribution of ₹ 50 or more', () => {
    for (const id of ['T03.when-the-next-machine-pays', 'T03.first-output-without-loss', 'T03.extra-cash-from-expansion']) for (let seed = 1; seed <= 60; seed++) expect(build<McqQuestion>(templates, id, seed).prompt.text).not.toContain('loaves');
  });

  it('the gap of a line is not always closed by the same stage', () => {
    const at = new Set(Array.from({ length: 60 }, (_, i) => {
      const xs = rows(build<McqQuestion>(templates, 'T03.capacity-of-a-line', i + 1)).map(([m, r]) => m! * r!);
      return xs.indexOf(Math.min(...xs));
    }));
    expect(at.size).toBe(4);
  });

  intermediateChecks(templates, pack);
});
