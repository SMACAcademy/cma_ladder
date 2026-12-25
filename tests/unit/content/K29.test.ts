import { describe, expect, it } from 'vitest';
import { pack } from '@/content/K/K29.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/K/K29';
import { build, cap, n, rs, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

const rupee = (x: number) => `₹ ${Math.round(x).toLocaleString('en-IN')}`;
const say = (x: number) => `${rupee(Math.abs(x))} ${x > 0 ? 'favourable' : 'adverse'}`;
const made = (q: McqQuestion) => cap(q, /20\d\d ([\d,]+) /);

describe('K29 controllable variances and relevant cost: templates', () => {
  templateSuite(templates, {
    atLeast: 18,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6'],
    figures: {
      'K29.revision-variance': (q) => {
        const [basic = NaN, current = NaN, actual = NaN] = rs(q);
        const units = cap(q, /planned and ([\d,]+) were made/);
        // The whole cost variance less its controllable part.
        return say(units * basic - actual - (units * current - actual));
      },
      'K29.what-is-left-after-the-revision': (q) => {
        const [, current = NaN, paid = NaN] = rs(q);
        const [sq, used] = [made(q) * cap(q, /take (\d+) kg/), cap(q, /from ([\d,]+) kg/)];
        return say((current - paid) * used + (sq - used) * current);
      },
      'K29.controllable-total-of-a-manager': (q) => {
        const decided = /cutting|Shifts|Machines|Tools/;
        return say(q.prompt.tables![0]!.rows.filter((r) => decided.test(r[2]!)).reduce((s, r) => s + (r[1]!.endsWith('adverse') ? -1 : 1) * n(r[1]!.split(' ')[0]), 0));
      },
      'K29.what-a-wasted-kilogram-costs': (q) => {
        const [price = NaN, std = NaN, other = NaN] = rs(q);
        const per = cap(q, /takes (\d+) kg/);
        return rupee(std + (price - per * std - other) / per);
      },
      'K29.usage-variance-at-its-true-cost': (q) => {
        const [std = NaN, contribution = NaN] = rs(q);
        const per = cap(q, /take (\d+) kg/);
        const used = cap(q, /from ([\d,]+) kg/);
        // Products that the same material should have given, against those made.
        return say((made(q) - used / per) * (contribution + per * std));
      },
      'K29.idle-hours-at-the-bottleneck': (q) => {
        const [contribution = NaN, wage = NaN] = rs(q);
        const per = cap(q, /takes ([\d.]+) hours/);
        return rupee((cap(q, /still for (\d+) hours/) / per) * (contribution + per * wage));
      },
      'K29.efficiency-variance-at-the-bottleneck': (q) => {
        const [wage = NaN, contribution = NaN] = rs(q);
        const per = cap(q, /take ([\d.]+) hours/);
        return say((made(q) - cap(q, /took ([\d,]+) paid/) / per) * (contribution + per * wage));
      },
      'K29.a-dearer-crew-at-the-bottleneck': (q) => {
        const [wage = NaN, contribution = NaN, dear = NaN] = rs(q);
        const [per, hours] = [cap(q, /take (\d+) hours/), cap(q, /made in ([\d,]+) hours/)];
        const units = cap(q, /([\d,]+) units were made/);
        // The same output at the old pace and pay, plus the further units, less the pay of the new crew.
        const further = (units * per - hours) / per;
        return say(units * per * wage + further * contribution - hours * dear);
      },
      'K29.spoiled-after-the-bottleneck': (q) => {
        const [price = NaN, material = NaN, work = NaN, finish = NaN] = rs(q);
        const contribution = price - material - work - finish;
        return rupee((contribution + material + work) * cap(q, /20\d\d (\d+) units/));
      },
      'K29.extra-hours-with-time-to-spare': (q) => {
        const over = cap(q, /took ([\d,]+) hours more/) - cap(q, /had ([\d,]+) paid/);
        const wage = rs(q)[0]!;
        return rupee(over * wage + over * wage * (/twice/.test(q.prompt.text) ? 1 : 0.5));
      },
      'K29.waste-of-an-old-stock': (q) => {
        const should = cap(q, /order of ([\d,]+) /) * cap(q, /standard is (\d+) kg/);
        const other = rs(q)[2]!;
        return rupee(cap(q, /order took ([\d,]+) kg/) * other - should * other);
      },
      'K29.where-lost-hours-hurt-most': (q) => {
        const earns = rs(q)[0]!;
        const cost = q.prompt.tables![0]!.rows.map(([name, hours, wage, text]) => {
          const factor = /waits/.test(text!) ? 1 + earns / n(wage) : /double/.test(text!) ? 2 : /by the hour/.test(text!) ? 1 : 0;
          return { name: name!, x: n(hours) * n(wage) * factor };
        });
        return cost.sort((a, b) => b.x - a.x)[0]!.name;
      },
      'K29.whose-volume-variance-is-it': (q) => {
        const per = cap(q, /takes (\d+) hours/);
        const missing = cap(q, /make and sell ([\d,]+) units/) - cap(q, /It sold ([\d,]+)\./);
        return rupee((missing - cap(q, /and for (\d+) hours because/) / per) * rs(q)[1]!);
      },
    },
  });
  intermediateChecks(templates, pack);

  it('the department to cure first is not always the one for which all work waits', () => {
    const seen = new Set<string>();
    for (let seed = 1; seed <= 200; seed++) {
      const q = build<McqQuestion>(templates, 'K29.where-lost-hours-hurt-most', seed);
      const right = q.options.find((o) => o.id === q.answer)!.text;
      seen.add(q.prompt.tables![0]!.rows.find((r) => r[0] === right)![3]!);
    }
    expect(seen.size).toBeGreaterThan(1);
  });

  it('the reason for the current standard fits its direction', () => {
    const seen = new Set<string>();
    for (let seed = 1; seed <= 200; seed++) {
      const q = build<McqQuestion>(templates, 'K29.revision-variance', seed);
      const [basic = NaN, current = NaN] = rs(q);
      const reason = /pay agreement|duty on its material was cut/.exec(q.prompt.text)![0];
      expect(reason === 'pay agreement').toBe(current > basic);
      seen.add(reason);
    }
    expect(seen.size).toBe(2);
  });
});
