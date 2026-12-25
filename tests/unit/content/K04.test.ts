import { describe, expect, it } from 'vitest';
import { pack } from '@/content/K/K04.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/K/K04';
import { answerOf, build, cap, n, pc, rs, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

const rupee = (x: number) => {
  const r = Math.round(x * 100) / 100;
  return `₹ ${r.toLocaleString('en-IN', Number.isInteger(r) ? {} : { minimumFractionDigits: 2 })}`;
};
const rows = (q: McqQuestion) => q.prompt.tables![0]!.rows.map((r) => r.map((x) => n(x)));
/** Rounds of work for one case, added up until nothing is left. */
const rounds = (share: number) => {
  let [sum, left] = [0, 1];
  while (left > 1e-13) {
    sum += left;
    left *= share;
  }
  return sum;
};

describe('K04 re-engineering and supply chain management: templates', () => {
  templateSuite(templates, {
    atLeast: 18,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'],
    figures: {
      'K04.hours-saved-by-steps-side-by-side': (q) => {
        const h = q.prompt.tables![0]!.rows.map((r) => n(r[2]!));
        // The day on which each step ends in the new way.
        const one = h[0]!;
        const three = Math.max(one + h[1]!, one + h[2]!, one + h[3]!);
        return String(h.reduce((a, b) => a + b, 0) - (three + h[4]!));
      },
      'K04.contribution-lost-at-the-empty-shelf': (q) => {
        const d = cap(q, /for ([\d,]+) /);
        const [fill, wait] = pc(q) as [number, number];
        const none = d - (d * fill) / 100;
        return rupee((none - (none * wait) / 100) * rs(q)[0]!);
      },
      'K04.saving-when-fewer-cases-come-back': (q) => {
        const [rate, system] = rs(q) as [number, number];
        const one = (cap(q, /takes (\d+) minutes/) / 60) * rate * cap(q, /settles ([\d,]+) cases/);
        const r1 = q.prompt.text.includes('at the first go') ? 0 : cap(q, /back to (\d+)%/) / 100;
        return rupee(one * rounds(cap(q, /worked on, (\d+)%/) / 100) - one * rounds(r1) - system);
      },
      'K04.people-who-become-free': (q) => {
        const day = cap(q, /works (\d+) minutes a day/);
        const need = (m: number, r: number) => Math.ceil((cap(q, /settles (\d+) cases/) * m * rounds(r)) / day - 1e-6);
        const r1 = q.prompt.text.includes('no case comes back') ? 0 : cap(q, /only (\d+)%/) / 100;
        return String(need(cap(q, /on a case takes (\d+)/), cap(q, /worked on, (\d+)%/) / 100) - need(cap(q, /process takes (\d+)/), r1));
      },
      'K04.cash-saved-when-people-are-freed': (q) => {
        const [agency, own, system] = rs(q) as [number, number, number];
        const all = cap(q, /frees (\d+) people/);
        const vacant = cap(q, /(\d+) of these fill/);
        const from = cap(q, /(\d+) of them came/);
        expect(all).toBe(from + vacant + cap(q, /the other (\d+) there/));
        return rupee(from * agency * 12 + vacant * own * 12 - system);
      },
      'K04.cases-from-which-the-new-process-pays': (q) => {
        const [hand, screen, machine, care] = rs(q) as [number, number, number, number];
        const fixed = machine / cap(q, /for (\d) years/) + care;
        const x = n(answerOf(q));
        // At this number both ways cost the same.
        expect(x * hand).toBeCloseTo(fixed + x * screen + ((x * pc(q)[0]!) / 100) * hand, 4);
        return x.toLocaleString('en-IN');
      },
      'K04.net-saving-from-cross-docking': (q) => {
        const [store, through, value, gates] = rs(q) as [number, number, number, number];
        const [share, rate] = pc(q) as [number, number];
        const u = (cap(q, /sends ([\d,]+) boxes/) * share) / 100;
        const inHall = (u / 360) * cap(q, /for (\d+) days today/) * value;
        return rupee(u * store - u * through + (inHall * rate) / 100 - gates);
      },
      'K04.saving-from-one-common-stock': (q) => {
        const [hold, trip] = rs(q) as [number, number];
        const [shops, each] = [cap(q, /has (\d+) shops/), cap(q, /stock of (\d+) /)];
        const root = cap(q, /it were (\d) times/);
        expect(root * root).toBe(shops);
        return rupee(shops * each * hold - root * each * hold - cap(q, /stock, (\d+) hurried/) * trip);
      },
      'K04.number-of-stores-with-the-lowest-total': (q) => {
        const t = rows(q).map(([k, ...x]) => [k!, x.reduce((a, b) => a + b, 0)] as const);
        const low = Math.min(...t.map((x) => x[1]));
        expect(t.filter((x) => x[1] === low)).toHaveLength(1);
        const k = t.find((x) => x[1] === low)![0];
        return k === 1 ? '1 store' : `${k} stores`;
      },
      'K04.fast-or-cheap-transport': (q) => {
        const [cheap, dear, value, harm] = rs(q) as [number, number, number, number];
        const u = cap(q, /sends ([\d,]+) /);
        const rate = cap(q, /costs (\d+)% a year/) / 100;
        const way = (freight: number, days: number, bad: number) => u * freight + (u / 360) * days * value * rate + (u * bad * harm) / 100;
        return rupee(way(cheap, cap(q, /takes (\d+) days and/), cap(q, /ship, ([\d.]+)% of/)) - way(dear, cap(q, /train, it takes (\d+)/), 0));
      },
    },
  });
  intermediateChecks(templates, pack);

  it('more than one number of stores can be the best', () => {
    const seen = new Set<string>();
    for (let seed = 1; seed <= 80; seed++) seen.add(answerOf(build<McqQuestion>(templates, 'K04.number-of-stores-with-the-lowest-total', seed)));
    expect(seen.size).toBeGreaterThanOrEqual(2);
  });
});
