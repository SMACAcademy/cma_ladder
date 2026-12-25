import { describe, expect, it } from 'vitest';
import { pack } from '@/content/V/V02.pack';
import type { McqQuestion } from '@/content/types';
import { roundTo } from '@/engine/math/round';
import { templates } from '@/generators/V/V02';
import { answerOf, build, cap, n, pc, rs, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

const round = (x: number) => roundTo(x, 0);
const inr = (x: number) => `₹ ${Math.abs(x).toLocaleString('en-IN')}`;
const read = (s: string) => n(s.replace(/−/g, '')) * (s.includes('−') ? -1 : 1);
const table = (q: McqQuestion) => q.prompt.tables![0]!;
const col = (q: McqQuestion, i: number) => table(q).rows.map((r) => read(r[i]!));
const pv = (f: readonly number[], pct: number) => f.reduce((s, x, i) => s + x / (1 + pct / 100) ** i, 0);
/** The rate between nil and 300% by halving; the flows must start below nil and end above it at nil per cent. */
function irr(f: readonly number[]): number {
  let [low, high] = [0, 300];
  for (let i = 0; i < 80; i++) {
    const mid = (low + high) / 2;
    if (pv(f, mid) > 0) low = mid;
    else high = mid;
  }
  return low;
}
/** Printed factors belong to the printed rate. */
function factors(q: McqQuestion): number[] {
  const i = table(q).head.findIndex((h) => h.startsWith('Factor'));
  const rate = Number(/(\d+)%/.exec(table(q).head[i]!)![1]);
  const f = table(q).rows.map((r) => Number(r[i]));
  f.forEach((x, y) => expect(x).toBeCloseTo((1 + rate / 100) ** -(y + 1), 3));
  return f;
}

describe('V02 NPV against IRR: templates', () => {
  templateSuite(templates, {
    atLeast: 21,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'],
    figures: {
      'V02.which-project-can-have-two-rates': (q) => {
        const turns = [1, 2, 3, 4].map((i) => {
          const s = table(q).rows.map((r) => r[i]!.includes('−'));
          return s.filter((x, y) => y > 0 && x !== s[y - 1]).length;
        });
        expect(turns.filter((t) => t > 1)).toHaveLength(1);
        return table(q).head[turns.findIndex((t) => t > 1) + 1]!;
      },
      'V02.money-first-and-costs-later': (q) => {
        const [get, pay] = rs(q) as [number, number];
        const k = pc(q)[0]!;
        const good = get > pay / (1 + k / 100) ** 2;
        const rate = round((Math.sqrt(pay / get) - 1) * 100);
        return `${good ? 'Accept' : 'Reject'}, as ${rate}% is ${good ? 'below' : 'above'} the cost of capital`;
      },
      'V02.when-does-a-project-with-two-rates-pay': (q) => {
        const [a, b, c] = rs(q) as [number, number, number];
        const s = q.prompt.text.includes('film company') ? 1 : -1;
        const f = [s * a, -s * b, s * c];
        const [low, high] = pc(q) as [number, number];
        for (const x of [low, high]) expect(Math.abs(pv(f, x))).toBeLessThan(1);
        return pv(f, (low + high) / 2) > 0 ? `Only if it lies between ${low}% and ${high}%` : `Only if it is below ${low}% or above ${high}%`;
      },
      'V02.where-two-profiles-cross': (q) => {
        const lead = table(q).rows.map((r) => read(r[1]!) > read(r[2]!));
        const i = lead.indexOf(true);
        expect(lead.slice(i).every(Boolean)).toBe(true);
        return `Between ${table(q).rows[i - 1]![0]} and ${table(q).rows[i]![0]}`;
      },
      'V02.crossover-of-uneven-flows': (q) => {
        const [a, b] = [col(q, 1), col(q, 2)];
        return round(irr(b.map((x, i) => x - a[i]!)));
      },
      'V02.what-the-extra-outlay-earns': (q) => {
        const [c1, b1, c2, b2] = rs(q) as [number, number, number, number];
        const f = Array.from({ length: cap(q, /end of year (\d)/) + 1 }, () => 0);
        f[0] = c1 - c2;
        f[f.length - 1] = b2 - b1;
        return irr(f);
      },
      'V02.three-sizes-step-by-step': (q) => {
        const k = pc(q)[0]!;
        const [c, y] = [col(q, 1), col(q, 2)];
        // Go on while the step pays.
        let i = 0;
        const step = (j: number) => ((y[j]! - y[j - 1]!) / (c[j]! - c[j - 1]!)) * 100;
        while (i < 2 && step(i + 1) > k) i++;
        const worth = c.map((x, j) => y[j]! / (k / 100) - x);
        expect(worth[i]).toBe(Math.max(...worth));
        const name = ['Small', 'Medium', 'Large'];
        return i === 2 ? `Large, as the step from Medium to Large earns ${round(step(2))}%` : `${name[i]}, as the step from ${name[i]} to ${name[i + 1]} earns only ${round(step(i + 1))}%`;
      },
      'V02.what-the-owner-really-earns': (q) => {
        const [cost, flow] = rs(q) as [number, number];
        const years = cap(q, /each of (\d) years/);
        const lend = cap(q, /bank at (\d+)%/) / 100;
        const end = (flow * ((1 + lend) ** years - 1)) / lend;
        return ((end / cost) ** (1 / years) - 1) * 100;
      },
      'V02.rate-that-early-cash-must-earn': (q) => {
        const x = n(answerOf(q)) / 100;
        const [cost, a, b] = rs(q) as [number, number, number];
        const goal = 1 + cap(q, /grown by (\d+)%/) / 100;
        // With this rate the promise is kept, up to the rounding of the rate.
        expect(Math.abs(a * (1 + x) + b - cost * goal * goal)).toBeLessThan(a * 0.00051);
        return ((cost * goal * goal - b) / a - 1) * 100;
      },
      'V02.final-sum-behind-a-modified-rate': (q) => round(rs(q)[0]! * Math.exp(Math.log(1 + pc(q)[0]! / 100) * cap(q, /runs for (\d)/))),
      'V02.npv-from-a-modified-rate': (q) => {
        const [m, k] = pc(q) as [number, number];
        const years = cap(q, /runs for (\d)/);
        const f = cap(q, /year \d is (\d\.\d+)/);
        expect(f).toBeCloseTo((1 + k / 100) ** -years, 3);
        return round(round(rs(q)[0]! * (1 + m / 100) ** years) * f) - rs(q)[0]!;
      },
      'V02.modified-rate-with-two-rates': (q) => {
        const f = col(q, 1);
        const [i, j] = [cap(q, /money at (\d+)%/) / 100, cap(q, /work at (\d+)%/) / 100];
        const now = -f[0]! - f[1]! / (1 + i) - f[4]! / (1 + i) ** 4;
        const end = f[2]! * (1 + j) ** 2 + f[3]! * (1 + j);
        return (Math.sqrt(Math.sqrt(end / now)) - 1) * 100;
      },
      'V02.higher-modified-rate-or-higher-npv': (q) => {
        const years = cap(q, /run for (\d) years/);
        const f = Number(/is (\d\.\d+)\./.exec(q.conventions!.join(' '))![1]);
        const worth = table(q).rows.map((r) => round(round(read(r[1]!) * (1 + n(r[2]) / 100) ** years) * f - read(r[1]!)));
        const best = worth[0]! > worth[1]! ? 0 : 1;
        return `${table(q).rows[best]![0]}, as its NPV is higher by ${inr(worth[0]! - worth[1]!)}`;
      },
      'V02.modified-npv-with-a-rate-for-each-year': (q) => {
        const f = factors(q);
        const [a, b, c] = col(q, 1) as [number, number, number];
        const [x, y] = [cap(q, /earn (\d+)% during/) / 100, cap(q, /and (\d+)% during/) / 100];
        const purse = (a * (1 + x) + b) * (1 + y) + c;
        return round(purse * f[2]! - rs(q)[0]!);
      },
      'V02.early-cash-with-a-better-use': (q) => {
        const f = factors(q);
        const use = 1 + Number(/(?:earns|only lend it at) (\d+)%/.exec(q.prompt.text)![1]) / 100;
        const cost = rs(q)[0]!;
        const m = [1, 2].map((i) => { const [a, b, c] = col(q, i) as [number, number, number]; return ((a * use + b) * use + c) * f[2]! - cost; }) as [number, number];
        return `${table(q).head[m[0] > m[1] ? 1 : 2]} is worth more by ${inr(round(m[0] - m[1]))}`;
      },
    },
  });
  intermediateChecks(templates, pack);

  it('verdicts go both ways', () => {
    const kinds: Record<string, (q: McqQuestion) => string> = {
      'V02.money-first-and-costs-later': (q) => answerOf(q).split(',')[0]!,
      'V02.when-does-a-project-with-two-rates-pay': (q) => answerOf(q).split(' ').slice(0, 4).join(' '),
      'V02.higher-modified-rate-or-higher-npv': (q) => String(answerOf(q).startsWith(table(q).rows[0]![0]!)),
      'V02.early-cash-with-a-better-use': (q) => String(answerOf(q).startsWith(table(q).head[1]!)),
    };
    for (const [id, of] of Object.entries(kinds)) {
      const seen = Array.from({ length: 150 }, (_, i) => of(build<McqQuestion>(templates, id, i + 1)));
      const first = seen.filter((x) => x === seen[0]).length;
      expect(new Set(seen).size, id).toBe(2);
      expect(Math.min(first, 150 - first), id).toBeGreaterThan(25);
    }
    const sizes = new Set(Array.from({ length: 150 }, (_, i) => answerOf(build<McqQuestion>(templates, 'V02.three-sizes-step-by-step', i + 1)).split(',')[0]));
    expect(sizes.size).toBe(3);
  });
});
