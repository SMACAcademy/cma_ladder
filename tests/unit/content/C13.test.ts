import { describe, expect, it } from 'vitest';
import { pack } from '@/content/C/C13.pack';
import type { McqQuestion } from '@/content/types';
import { CAS } from '@/generators/C/C13.shared';
import { templates } from '@/generators/C/C13';
import { build, cap, n, rs, templateSuite } from './C01.suite';
import { levelSuite } from './C11.suite';

const rows = (q: McqQuestion) => q.prompt.tables?.[0]?.rows ?? [];
const col = (q: McqQuestion, i = 1) => rows(q).map((r) => n(r[i]));
const total = (xs: number[]) => xs.reduce((a, b) => a + b, 0);

describe('C13 Cost Accounting Standards 1 to 12: templates', () => {
  templateSuite(templates, {
    atLeast: 25,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8'],
    figures: {
      // The abnormal year is the one with the lowest output.
      'C13.normal-capacity': (q) => (total(col(q)) - Math.min(...col(q))) / 4,
      'C13.practical-capacity-in-hours': (q) => {
        const [machines = NaN, shifts = NaN, off = NaN, service = NaN, setup = NaN] = col(q);
        return machines * (365 * 8 * shifts - off * 8 * shifts - service - setup);
      },
      'C13.imported-material': (q) => {
        const [usd = NaN, rate = NaN, , duty = NaN, , freight = NaN] = col(q);
        return usd * rate + duty + freight;
      },
      'C13.rate-after-normal-transit-loss': (q) => {
        const [price = NaN, freight = NaN, claim = NaN, grant = NaN] = col(q);
        return (price + freight - claim - grant) / (cap(q, /bought ([\d,]+) kg/) - cap(q, /way, ([\d,]+) kg/));
      },
      'C13.employee-cost-of-the-year': (q) => {
        const [pay = NaN, fund = NaN, bonus = NaN, house = NaN, rent = NaN, , , vrs = NaN] = col(q);
        return pay + fund + bonus + house - rent + vrs / cap(q, /benefit (\d) years/);
      },
      'C13.one-time-fee-as-direct-expense': (q) => {
        const [fee = NaN, royalty = NaN] = rs(q);
        const made = cap(q, /first year ([\d,]+) units/);
        return made * royalty + (made / cap(q, /about ([\d,]+) units/)) * fee;
      },
      'C13.cost-of-abnormal-idle-capacity': (q) => {
        const [, normal = NaN, actual = NaN, fixed = NaN] = col(q);
        return fixed - (fixed / normal) * actual;
      },
      'C13.overhead-in-a-unit': (q) => {
        const [, normal = NaN, actual = NaN, fixed = NaN, variable = NaN] = col(q);
        return Math.min(fixed / normal, fixed / actual) + variable / actual;
      },
      'C13.administrative-overheads-of-the-year': (q) => {
        const [office = NaN, , fees = NaN, soft = NaN, rent = NaN] = col(q);
        return office + fees + rent + soft / cap(q, /for (\d) years/);
      },
      'C13.cost-of-steam-for-own-use': (q) => total(col(q).slice(0, 4)) - (col(q)[6] ?? NaN),
      'C13.repairs-of-the-year': (q) => {
        const [own = NaN, bills = NaN, spares = NaN, overhaul = NaN, , old = NaN] = col(q);
        return own + bills + spares - old + overhaul / cap(q, /once in (\d) years/);
      },
      'C13.equalised-freight': (q) => total(rows(q).map((r) => n(r[1]) * n(r[2]))) / total(col(q)),
      'C13.outward-cost-of-own-fleet': (q) => {
        const [variable = NaN, fixed = NaN, crash = NaN, inward = NaN, outward = NaN, cover = NaN, tonnes = NaN] = col(q);
        return (((variable + fixed - crash) * outward) / (inward + outward) + cover) / tonnes;
      },
      'C13.cost-of-goods-for-supply': (q) => {
        const [material = NaN, works = NaN, admin = NaN, , free = NaN, , , scrap = NaN] = col(q);
        return material + works + admin + free - scrap + (rs(q)[0] ?? NaN) / cap(q, /serve (\d+) such/);
      },
    },
  });
  levelSuite(templates, pack);

  it('fixed overheads under CAS 4 rest on the higher of normal capacity and actual use, on both sides of normal', () => {
    const sides = Array.from({ length: 40 }, (_, i) => {
      const q = build<McqQuestion>(templates, 'C13.overhead-in-a-unit', i + 1);
      const [, normal = NaN, actual = NaN] = col(q);
      expect(q.working[0]?.text).toContain(`: ${Math.max(normal, actual).toLocaleString('en-IN')} units`);
      return actual > normal;
    });
    expect(new Set(sides).size).toBe(2);
  });

  it('the lesson keeps CAS 3 and CAS 4 apart, and splits idle capacity in two', () => {
    const lesson = JSON.stringify(pack.lesson);
    for (const words of ['normal idle capacity', 'abnormal idle capacity', 'always rests on **normal** capacity', 'whichever is higher']) expect(lesson).toContain(words);
  });

  it('the standards are numbered 1 to 24, each with its own title', () => {
    expect(Object.keys(CAS).map(Number)).toEqual(Array.from({ length: 24 }, (_, i) => i + 1));
    expect(new Set(Object.values(CAS)).size).toBe(24);
  });
});
