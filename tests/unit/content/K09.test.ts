import { describe, expect, it } from 'vitest';
import { pack } from '@/content/K/K09.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/K/K09';
import { answerOf, at, build, cap, cellOf, n, pc, rs, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

const inr = (x: number) => `₹ ${Math.round(Math.abs(x)).toLocaleString('en-IN')}`;
const WORDS = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'];

describe('K09 relevant costs: templates', () => {
  templateSuite(templates, {
    atLeast: 20,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8'],
    figures: {
      'K09.what-the-job-really-adds': (q) => {
        const rows = q.prompt.tables![0]!.rows;
        // The whole estimate, less the three lines that stay the same.
        const all = rows.reduce((s, r) => s + n(r[1]), 0);
        return all - rows.filter((r) => /Drawings|permanent|rent/.test(r[0]!)).reduce((s, r) => s + n(r[1]), 0);
      },
      'K09.finish-or-stop': (q) => {
        const [spent, due, wages, , stock, sold, penalty] = rs(q) as [number, number, number, number, number, number, number];
        // Money of the firm after each choice, with the past in both.
        const [a, b] = [due - wages - spent, sold + stock - penalty - spent];
        return a > b ? `Finish it: better by ${inr(a - b)}` : `Stop now: better by ${inr(b - a)}`;
      },
      'K09.stock-with-no-other-use': (q) => {
        const [, sale, freight, now] = rs(q) as [number, number, number, number];
        const [need, have] = [cap(q, /needs ([\d,]+) kg/), cap(q, /holds ([\d,]+) kg/)];
        const without = have * (sale - freight);
        const withJob = -(need - have) * now;
        return without - withJob;
      },
      'K09.stock-that-replaces-another': (q) => {
        const [sale, adapt, price] = rs(q) as [number, number, number];
        const uses = [cap(q, /holds ([\d,]+) kg/) * sale, cap(q, /in place of ([\d,]+) castings/) * price - adapt];
        return Math.max(...uses);
      },
      'K09.hours-taken-from-other-work': (q) => {
        const row = q.prompt.tables![0]!.rows.find((r) => r[0]!.startsWith('Skilled'))!;
        const [t, wage] = [...row[0]!.matchAll(/[\d,]+/g)].slice(-2).map((m) => n(m[0])) as [number, number];
        expect((cap(q, /needs ([\d,]+) hours/) - cap(q, /Only ([\d,]+)/)) % t).toBe(0);
        const net = at(q, 'Selling price') - at(q, 'Material') - at(q, 'Other variable cost') - n(row[1]);
        // Contribution after wages, with the wages put back.
        return (cap(q, /needs ([\d,]+) hours/) - cap(q, /Only ([\d,]+)/)) * (net / t + wage);
      },
      'K09.cheapest-way-to-find-hours': (q) => {
        const [wage, earn] = rs(q) as [number, number];
        const over = (wage * (100 + pc(q)[0]!)) / 100;
        const rest = cap(q, /needs ([\d,]+) hours/) - cap(q, /have ([\d,]+) idle/);
        let best = Infinity;
        for (let o = 0; o <= cap(q, /limited to ([\d,]+)/); o += 10) best = Math.min(best, o * over + (rest - o) * earn);
        return best;
      },
      'K09.machine-used-on-a-job': (q) => {
        const [now, after, idle, busy, move] = rs(q) as [number, number, number, number, number];
        const m = WORDS.indexOf(/use it for (\w+) months/.exec(q.prompt.text)![1]!);
        return now - m * idle - (after - m * busy - move);
      },
      'K09.steps-an-order-adds': (q) => {
        const t = q.prompt.text;
        const [machines, foremen] = [WORDS.indexOf(/on (\w+) hired/.exec(t)![1]!), WORDS.indexOf(/and (\w+) supervisors/.exec(t)![1]!)];
        const [hire, pay] = rs(q) as [number, number];
        const [units, run, workers, span] = [cap(q, /makes ([\d,]+)/), cap(q, /can make ([\d,]+)/), cap(q, /with (\d+) workers/), cap(q, /more than (\d+)/)];
        // The present steps are just enough for the present work.
        expect([Math.ceil(units / run), Math.ceil(workers / span)]).toEqual([machines, foremen]);
        return (Math.ceil((units + cap(q, /calls for ([\d,]+)/)) / run) - machines) * hire + (Math.ceil((workers + cap(q, /and (\d+) more/)) / span) - foremen) * pay;
      },
      'K09.best-use-of-old-stock': (q) => {
        const [, scrap, cost, sells, adapt, saves] = rs(q) as [number, number, number, number, number, number];
        const uses = [scrap, sells - cost, saves - adapt];
        uses.splice(uses.indexOf(Math.max(...uses)), 1);
        return Math.max(...uses);
      },
      'K09.given-up-by-the-choice': (q) => {
        const own = /chooses product (\w)/.exec(q.prompt.text)![1]!;
        const hours = cap(q, /has ([\d,]+) machine/);
        let best = 0;
        for (const r of q.prompt.tables![0]!.rows) if (r[0] !== own) best = Math.max(best, Math.min(Math.floor(hours / n(r[3])), n(r[4])) * (n(r[1]) - n(r[2])));
        return best;
      },
      'K09.lowest-price-after-correction': (q) => {
        const [now, lost, idle, more] = rs(q) as [number, number, number, number];
        const kg = cap(q, /the ([\d,]+) kg/);
        const paid = n(q.prompt.tables![0]!.rows[0]![1]) / kg;
        // From the total of the estimate, with each line put right.
        return at(q, 'Total') + kg * (now - paid) + (lost - at(q, 'Skilled labour')) - idle - (at(q, 'Overhead') - more);
      },
      'K09.gain-on-a-contract': (q) => {
        const [price, , resale, bought, , stand, rent, storage] = rs(q) as [number, number, number, number, number, number, number, number];
        const x = price - (resale + bought + stand + (rent > storage ? rent : storage));
        return `Profit ${x > 0 ? 'rises' : 'falls'} by ${inr(x)}`;
      },
      'K09.stock-price-at-which-the-job-fails': (q) => {
        const [price, , , buy, wages, guard] = rs(q) as [number, number, number, number, number, number];
        const turn = n(answerOf(q));
        expect(cap(q, /use ([\d,]+) kg/) * turn + buy + wages + guard).toBe(price);
        return turn;
      },
      'K09.hours-before-the-gain-is-gone': (q) => {
        const [price, other, , earn] = rs(q) as [number, number, number, number];
        const hours = n(answerOf(q));
        expect(other + (hours - cap(q, /have ([\d,]+) idle/)) * earn).toBe(price);
        return hours;
      },
    },
  });

  intermediateChecks(templates, pack);

  it('both answers of the two-sided questions come up', () => {
    for (const [id, re] of [['K09.finish-or-stop', /^Finish/], ['K09.gain-on-a-contract', /rises/]] as const) {
      const yes = Array.from({ length: 200 }, (_, i) => answerOf(build<McqQuestion>(templates, id, i + 1))).filter((a) => re.test(a)).length;
      expect(yes, id).toBeGreaterThan(50);
      expect(yes, id).toBeLessThan(150);
    }
  });

  it('either use of the stock, and either source of hours, may be the better one', () => {
    const seen = new Set<string>();
    for (let s = 1; s <= 80; s++) {
      seen.add(/would (sell|put)/.exec(build<McqQuestion>(templates, 'K09.stock-that-replaces-another', s).explanation)![1]!);
      seen.add(/Overtime (is|costs)/.exec(build<McqQuestion>(templates, 'K09.cheapest-way-to-find-hours', s).explanation)![1]!);
    }
    expect(seen.size).toBe(4);
  });

  it('tables stay narrow enough for a phone', () => {
    for (const t of templates) for (let s = 1; s <= 5; s++) for (const x of build<McqQuestion>(templates, t.id, s).prompt.tables ?? []) expect(x.head.length).toBeLessThanOrEqual(7);
    expect(cellOf(build<McqQuestion>(templates, 'K09.lowest-price-after-correction', 1), 'Overhead')).toBeDefined();
  });
});
