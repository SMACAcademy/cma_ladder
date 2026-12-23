import { describe, expect, it } from 'vitest';
import { pack } from '@/content/C/C26.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/C/C26';
import { answerOf, build, cap, n, rs, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

const say = (x: number) => `₹ ${Math.round(Math.abs(x)).toLocaleString('en-IN')} ${x > 0 ? 'favourable' : 'adverse'}`;
const directed = (q: McqQuestion) => [...q.prompt.text.matchAll(/₹ ([\d,]+) (adverse|favourable)/g)].map((m) => (m[2] === 'adverse' ? -1 : 1) * n(m[1]));
const add = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
const rows = (q: McqQuestion) => q.prompt.tables![0]!.rows.map((r) => r.slice(1).map((c) => n(c)));

/** The gang in worker-hours: worked and paid, by grade, as its cost at standard rates. */
function gangCosts(q: McqQuestion) {
  const l = rows(q) as [number, number, number, number][];
  const [week, lost] = [cap(q, /paid for (\d+) hours/), cap(q, /but (\d+) of them/)];
  const planned = add(l.map((x) => x[0] * x[2]));
  const sent = add(l.map((x) => x[1] * x[2]));
  expect(add(l.map((x) => x[0]))).toBe(add(l.map((x) => x[1])));
  return { planned, sent, week, lost, due: (cap(q, /made ([\d,]+) units/) / cap(q, /should make (\d+) units/)) * planned };
}

describe('C26 labour variances: templates', () => {
  templateSuite(templates, {
    atLeast: 25,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'],
    figures: {
      'C26.standard-hours-produced': (q) => {
        const m = /made ([\d,]+) .+? and ([\d,]+) .+?\. The standard time is (\d+) hours for the first and (\d+) hours/.exec(q.prompt.text)!;
        return n(m[1]) * n(m[3]) + n(m[2]) * n(m[4]);
      },
      'C26.units-from-the-cost-variance': (q) => {
        const [sr = NaN, wages = NaN] = rs(q);
        const units = n(answerOf(q));
        expect(units * cap(q, /is (\d+) hours/) * sr - wages).toBe(directed(q)[0]);
        return units;
      },
      'C26.labour-rate-variance': (q) => {
        const [wages = NaN, sr = NaN] = rs(q);
        const paid = cap(q, /for ([\d,]+) hours/);
        return say((sr - wages / paid) * paid);
      },
      'C26.labour-efficiency-variance': (q) => {
        const sr = rs(q)[0] ?? NaN;
        return say(sr * cap(q, /is (\d+) hours/) * cap(q, /, ([\d,]+) were/) - sr * cap(q, /made in ([\d,]+)/));
      },
      'C26.idle-time-variance': (q) => cap(q, /^([\d,]+) workers/) * ((rs(q)[0] ?? NaN) / 60) * cap(q, /for (\d+) minutes/),
      'C26.efficiency-apart-from-idle-time': (q) => {
        // Efficiency on hours paid, with the idle time put back.
        const sr = rs(q)[1] ?? NaN;
        const onPaid = (cap(q, /made ([\d,]+)/) * cap(q, /is (\d+) hours/) - cap(q, /for ([\d,]+) hours at/)) * sr;
        return say(onPaid + cap(q, /For (\d+) of/) * sr);
      },
      'C26.efficiency-of-a-department': (q) => {
        // The cost variance, less rate and idle time.
        const [week, share, sr = NaN] = [cap(q, /week of (\d+) hours/), cap(q, /paid, (\d+)% was/), rs(q)[0]];
        const l = rows(q) as [number, number][];
        const men = add(l.map((x) => x[0]));
        expect(men).toBe(cap(q, /department of (\d+) workers/));
        const wages = add(l.map((x) => x[0] * x[1] * week));
        const allowed = (cap(q, /it made ([\d,]+) units/) * men * sr) / cap(q, /should make (\d+) units/);
        return say(allowed - wages - (men * week * sr - wages) + (men * week * share * sr) / 100);
      },
      'C26.wages-paid-worked-back': (q) => {
        const wages = n(answerOf(q));
        expect(cap(q, /made ([\d,]+)/) * cap(q, /is (\d+) hours/) * (rs(q)[0] ?? NaN) - wages).toBe(add(directed(q)));
        return wages;
      },
      'C26.idle-hours-worked-back': (q) => {
        const [sr = NaN, wages = NaN] = rs(q);
        const idle = n(answerOf(q));
        // The cost variance must be made up of the three parts.
        expect(cap(q, /made ([\d,]+)/) * cap(q, /is (\d+) hours/) * sr - wages).toBe(add(directed(q)) - idle * sr);
        return idle;
      },
      'C26.rate-of-two-grades': (q) => say(add(rows(q).map(([, sr = NaN, paid = NaN, , ar = NaN]) => (sr - ar) * paid))),
      'C26.efficiency-of-two-grades': (q) => {
        // What is left of the cost variance once rate and idle time are taken off.
        const units = cap(q, /made ([\d,]+) units/);
        return say(add(rows(q).map(([per = NaN, sr = NaN, paid = NaN, idle = NaN, ar = NaN]) => units * per * sr - paid * ar - (sr - ar) * paid + idle * sr)));
      },
      'C26.mix-of-two-grades': (q) => {
        const g = gangCosts(q);
        return say((g.planned - g.sent) * (g.week - g.lost));
      },
      'C26.mix-of-three-grades': (q) => {
        const g = gangCosts(q);
        return say((g.planned - g.sent) * (g.week - g.lost));
      },
      'C26.yield-of-a-gang': (q) => {
        // Efficiency less mix.
        const g = gangCosts(q);
        const run = g.week - g.lost;
        return say(g.due - g.sent * run - (g.planned - g.sent) * run);
      },
      'C26.yield-from-the-output': (q) => {
        const per = cap(q, /should give (\d+) units/);
        const extra = cap(q, /made ([\d,]+) units/) - ((cap(q, /paid for (\d+) hours/) - cap(q, /which (\d+) were/)) / 10) * per;
        return say((extra / per) * (rs(q)[0] ?? NaN));
      },
      'C26.effect-of-another-material': (q) => {
        const [cut = NaN, sp = NaN, sr = NaN] = rs(q);
        const cheap = /tried a cheaper/.test(q.prompt.text);
        const [used, kg, h] = [cap(q, /used ([\d,]+) kg/), cap(q, /This was (\d+) kg/), cap(q, /took (\d+) /)];
        // Standard cost less actual cost of material and hours.
        const [standard, actual] = cheap ? [(used - kg) * sp, used * (sp - cut) + h * sr] : [(used + kg) * sp + h * sr, used * (sp + cut)];
        return say(standard - actual);
      },
      'C26.efficiency-from-a-cost-report': (q) => {
        const [m = NaN, l = NaN, actual = NaN] = rs(q);
        const known = q.prompt.tables![0]!.rows.map((r) => (/adverse/.test(r[1]!) ? -1 : 1) * n(r[1]));
        return say(cap(q, /made ([\d,]+) units/) * (m + l) - (actual + add(known)));
      },
    },
  });
  intermediateChecks(templates, pack);

  it('idle hours are always fewer than hours paid, and every gang keeps its size', () => {
    for (let seed = 1; seed <= 200; seed++) {
      for (const id of ['C26.rate-of-two-grades', 'C26.efficiency-of-two-grades']) for (const r of rows(build<McqQuestion>(templates, id, seed))) expect(r[3]!).toBeLessThan(r[2]!);
      const g = rows(build<McqQuestion>(templates, 'C26.mix-of-three-grades', seed));
      expect(g.every((r) => r[1]! >= 2)).toBe(true);
    }
  });
});
