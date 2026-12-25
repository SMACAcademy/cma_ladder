import { describe, expect, it } from 'vitest';
import { pack } from '@/content/V/V05.pack';
import type { McqQuestion } from '@/content/types';
import { bestPlan } from '@/engine/operations/linear';
import { templates } from '@/generators/V/V05';
import { answerOf, build, cap, n, pc, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';
import { add, r1, rows } from './V04.kit';

type P = { o: number[]; v: number };
const read = (q: Pick<McqQuestion, 'prompt'>): P[] => rows(q).map((r) => ({ o: r.slice(1, -1).map(n), v: n(r.at(-1)) }));
/** Tries every choice of 0 and 1 in nested form, not by sorted sets. */
function best(ps: P[], budgets: number[], ok: (x: number[]) => boolean = () => true, worth: (x: number[]) => number = (x) => add(ps.map((p, i) => p.v * x[i]!))): { v: number; x: number[] } {
  let top = { v: -1, x: [] as number[] };
  const go = (x: number[]): void => {
    if (x.length < ps.length) { go([...x, 0]); go([...x, 1]); return; }
    if (budgets.every((b, t) => add(ps.map((p, i) => p.o[t]! * x[i]!)) <= b) && ok(x) && worth(x) > top.v + 1e-9) top = { v: worth(x), x };
  };
  go([]);
  return top;
}
const label = (x: number[]) => {
  const l = x.flatMap((v, i) => (v ? ['ABCDE'[i]!] : []));
  return l.length > 1 ? `${l.slice(0, -1).join(', ')} and ${l.at(-1)}` : l.join('');
};
/** What a line says for given values of the variables. */
function holds(line: string, x: Record<string, number>): boolean {
  const side = (s: string) => add([...s.matchAll(/(\d*)x([A-E])|(\d+)/g)].map((m) => (m[2] ? Number(m[1] || 1) * x[m[2]]! : Number(m[3]))));
  const [l, op, r] = line.split(/ (≤|≥|=) /) as [string, string, string];
  return op === '≤' ? side(l) <= side(r) : op === '≥' ? side(l) >= side(r) : side(l) === side(r);
}

describe('V05 capital rationing and integer programming: templates', () => {
  templateSuite(templates, {
    atLeast: 22,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'],
    figures: {
      'V05.best-set-of-four': (q) => best(read(q), [cap(q, /spend ₹ (\d+) lakh/)], (x) => x[3]! <= x[0]!).v,
      'V05.best-set-with-conditions': (q) => best(read(q), [cap(q, /has ₹ (\d+) lakh/)], (x) => x[0]! + x[1]! <= 1 && x[4]! <= x[2]!).v,
      'V05.pair-that-costs-less-together': (q) => {
        const ps = read(q);
        const off = cap(q, /cost ₹ (\d+) lakh less/);
        const budget = cap(q, /spend ₹ (\d+) lakh/);
        return best(ps, [1e9], (x) => add(ps.map((p, i) => p.o[0]! * x[i]!)) - off * x[0]! * x[1]! <= budget, (x) => add(ps.map((p, i) => p.v * x[i]!)) + off * x[0]! * x[1]!).v;
      },
      'V05.value-lost-by-waiting-a-year': (q) => {
        const v = cap(q, /NPV is ₹ (\d+) lakh/);
        const f = Number(/one year is (0\.\d+)/.exec(q.prompt.text)![1]);
        expect(f).toBeCloseTo(1 / (1 + pc(q)[0]! / 100), 3);
        return r1(v - f * v);
      },
      'V05.which-project-waits': (q) => {
        const ps = read(q);
        const short = cap(q, /need ₹ (\d+) lakh/) - cap(q, /only ₹ (\d+) lakh/);
        const free = ps.map((p, i) => ({ i, v: p.o[0]! >= short ? p.v : 1e9 })).sort((a, b) => a.v - b.v);
        return `Project ${'ABCDE'[free[0]!.i]}`;
      },
      'V05.npv-with-a-year-of-delay': (q) => {
        const ps = read(q);
        const f = Number(/one year is (0\.\d+)/.exec(q.conventions.join(' '))![1]);
        return r1(best(ps, [cap(q, /spend ₹ (\d+) lakh/)], undefined, (x) => add(ps.map((p, i) => p.v * (x[i] ? 1 : f)))).v);
      },
      'V05.best-set-over-two-budgets': (q) => label(best(read(q), [cap(q, /spend ₹ (\d+) lakh now/), cap(q, /now and ₹ (\d+) lakh/)], (x) => x[1]! * x[2]! === 0).x),
      'V05.gain-from-a-larger-budget': (q) => {
        const [b, more] = [cap(q, /budget of ₹ (\d+) lakh/), cap(q, /budget by ₹ (\d+) lakh/)];
        return best(read(q), [b + more]).v - best(read(q), [b]).v;
      },
      'V05.condition-as-a-line': (q) => {
        const t = q.prompt.text;
        const [a, b, c] = [...new Set([...t.matchAll(/(?:[Pp]rojects? |, | and | or |of )([A-E])\b/g)].map((m) => m[1]!))].sort() as [string, string, string];
        const rule = (x: Record<string, number>) => {
          const [u, v, w] = [x[a]!, x[b]!, c ? x[c]! : 0];
          if (/same plot|two makes|one town only/.test(t)) return !(u && v);
          if (/second floor|delivery app|by-product/.test(t)) return !(v && !u);
          if (/old boiler|southern market|largest buyer/.test(t)) return !!(u || v);
          if (/office has to move|accounting software/.test(t)) return u !== v;
          if (/railway line|one package/.test(t)) return u === v;
          if (/project managers|dry dock/.test(t)) return u + v + w < 3;
          if (/bridge between|blends the oil/.test(t)) return !w || !!(u && v);
          return !w || !!(u || v);
        };
        const cases = Array.from({ length: 8 }, (_, m) => ({ A: 0, B: 0, C: 0, D: 0, E: 0, [a]: m & 1, [b]: (m >> 1) & 1, [c ?? 'none']: (m >> 2) & 1 }));
        const fits = q.options.filter((o) => cases.every((x) => holds(o.text, x) === rule(x)));
        expect(fits, q.id).toHaveLength(1);
        return fits[0]!.text;
      },
      'V05.line-for-the-second-budget': (q) => {
        const cash = rows(q).map((r) => (r[2]!.startsWith('Pays') ? 1 : -1) * n(r[2]));
        const fresh = cap(q, /fresh money of ₹ (\d+) lakh/);
        return `${cash[0]}xA + ${cash[1]}xB − ${-cash[2]!}xC ≤ ${fresh}${/kept without interest/.test(q.prompt.text) ? ' + s' : ''}`;
      },
      'V05.best-split-over-two-years': (q) => {
        const [a, b] = read(q) as [P, P];
        const lines = [cap(q, /spend ₹ (\d+) lakh now/), cap(q, /now and ₹ (\d+) lakh/)].map((rhs, t) => ({ a: a.o[t]!, b: b.o[t]!, sense: '<=' as const, rhs }));
        return bestPlan([...lines, { a: 1, b: 0, sense: '<=', rhs: 1 }, { a: 0, b: 1, sense: '<=', rhs: 1 }], [a.v, b.v], 'max').value;
      },
      'V05.worth-of-the-next-lakh': (q) => {
        let left = cap(q, /has ₹ (\d+) lakh/);
        for (const p of read(q).sort((x, y) => y.v / y.o[0]! - x.v / x.o[0]!)) { if (left < p.o[0]!) return (p.v / p.o[0]!) * 1_00_000; left -= p.o[0]!; }
        return NaN;
      },
      'V05.highest-loan-rate': (q) => {
        const [v, k] = [Number(/budget is ₹ (0\.\d+)/.exec(q.prompt.text)![1]), pc(q)[0]!];
        return r1(100 * v + k + v * k);
      },
      'V05.npv-that-a-new-project-needs': (q) => {
        const [u, v] = [...q.prompt.text.matchAll(/₹ (0\.\d+)/g)].map((m) => Number(m[1])) as [number, number];
        return r1(cap(q, /needs ₹ (\d+) lakh now/) * u + cap(q, /now and ₹ (\d+) lakh in/) * v);
      },
      'V05.loan-paid-from-a-short-budget': (q) => {
        const r = n(answerOf(q)) / 100;
        const [u, v, f] = [/now adds ₹ (0\.\d+)/, /budget adds ₹ (0\.\d+)/, /one year is (0\.\d+)/].map((re) => Number(re.exec(q.prompt.text)![1])) as [number, number, number];
        // At this rate the loan adds nothing.
        expect(Math.abs(1 + u - (1 + r) * f - (1 + r) * v)).toBeLessThan(0.0002);
        return r * 100;
      },
    },
  });
  intermediateChecks(templates, pack);

  it('the place of the right amount among the four gives nothing away', () => {
    for (const t of templates) {
      const first = build<McqQuestion>(templates, t.id, 1);
      if (first.kind !== 'mcq' || !first.options.every((o) => /^₹ [\d.,]+ lakh$/.test(o.text))) continue;
      const places = [0, 0, 0, 0];
      for (let seed = 1; seed <= 200; seed++) {
        const q = build<McqQuestion>(templates, t.id, seed);
        const right = n(answerOf(q));
        places[q.options.filter((o) => n(o.text) < right).length]! += 1;
        for (const o of q.options) if (o.id !== q.answer) expect(Math.abs(n(o.text) - right), `${t.id} ${seed}`).toBeGreaterThan(0.002 * right);
      }
      expect(Math.max(...places) / 200, `${t.id}: ${places.join(' ')}`).toBeLessThanOrEqual(0.72);
    }
  });
});
