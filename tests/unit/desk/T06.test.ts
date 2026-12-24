import { describe, expect, it } from 'vitest';
import { deskSheet } from '@/desk/desk';
import { units } from '@/desk/P09/T06';
import { cells, sweep, values } from './C22.kit';
import { deskSuite } from './desk.suite';

deskSuite(units, { theory: ['T06.d4'], noAccounts: units.map((u) => u.id) });
const unit = (n: number) => units[n - 1]!;
const num = (x: string) => (x === '–' || x === '' ? 0 : Number(x.replace(/[*,]/g, '')));

describe('answers hold together over many seeds', () => {
  it('weeks: each printed table balances, week by week, and orders stand a lead time before their receipts', () => {
    sweep(unit(1), (s) => {
      for (const [part, lead] of [[0, 2], [2, 1]] as const) {
        const t = s.answer[part]!.tables![0]!;
        expect(t.rows.map((r) => r[0])).toEqual(['Start', '1', '2', '3', '4', '5', '6', '7', '8', '9']);
        // Row 0 is the stock at hand, row i is week i.
        const at = (k: string, i: number) => (t.head.includes(k) ? num(t.rows[i]![t.head.indexOf(k)]!) : 0);
        for (let i = 1; i <= 9; i++) {
          const before = at('Stock at end', i - 1) + at('On order', i) - at('Gross need', i);
          expect(at('Net need', i)).toBe(Math.max(0, -before));
          expect(at('Stock at end', i)).toBe(before + at('Planned receipt', i));
          expect(at('Stock at end', i)).toBeGreaterThanOrEqual(0);
          if (i > lead) expect(at('Planned order', i - lead)).toBe(at('Planned receipt', i));
          else expect(at('Planned receipt', i)).toBe(0);
        }
        if (part === 2) expect(values(s).left!).toBe(at('Stock at end', 9));
      }
    });
  });

  it('no table has more than seven columns, so each one can be read on a phone', () => {
    for (const u of units) sweep(u, (s) => {
      for (const t of [...(s.prompt.tables ?? []), ...s.answer.flatMap((p) => p.tables ?? [])]) expect(t.head.length).toBeLessThanOrEqual(7);
    });
  });

  it('two planning tables over nine weeks are the work of a whole question', () => {
    expect(units.map((u) => u.marks)).toEqual([14, 7, 7, 7]);
  });

  it('tree: the earlier of the two orders is the one that is late, and both kinds occur', () => {
    let part = 0;
    sweep(unit(2), (s) => {
      const v = values(s);
      const first = Math.min(v.partWeek!, v.smallWeek!);
      expect(s.prompt.text).toContain(`Today is the start of week ${first + 1}.`);
      expect(first).toBeGreaterThan(0);
      if (v.partWeek! < v.smallWeek!) part++;
    });
    expect(part).toBeGreaterThan(40);
    expect(part).toBeLessThan(195);
  });

  it('lots: each of the three ways is the cheapest at times', () => {
    const best = new Set<string>();
    sweep(unit(3), (s) => {
      const v = values(s);
      const [name] = (['each', 'pair', 'one'] as const).toSorted((a, b) => v[a]! - v[b]!);
      best.add(name!);
      const said = { each: 'lot for lot', pair: 'a lot for each two weeks', one: 'one lot for all six weeks' }[name!];
      expect(s.answer[2]!.text).toContain(`The cheapest way is **${said}**`);
    });
    expect(best.size).toBe(3);
  });
});

describe('worked by hand from the printed figures', () => {
  it('weeks', () => {
    const s = deskSheet(unit(1), 1);
    expect(cells(s)).toEqual(['70', '110', '80']);
    expect(s.prompt.text).toMatch(/needs 1 valve set, and each valve set needs 4 washers.*: 50 in stock; making.*: 60 in stock; 200 on order.*packs of 300\./s);
    // Valve sets 20, 110, 80 started in weeks 2, 4, 6. Washers 80, 440, 320. 260 − 80 = 180; 180 + 300 − 440 = 40; 40 + 300 − 320 = 20.
    expect(values(s)).toEqual({ subs: 210, need: 840, ordered: 600, first: 3, left: 20 });
  });

  it('tree', () => {
    const s = deskSheet(unit(2), 1);
    expect(cells(s)).toEqual(['70 | 2 | –', '190 | 3 | –', '550 | 2 | ₹ 24', '1,300 | 1 | ₹ 4']);
    expect(s.prompt.text).toMatch(/deliver 1,000 desk lamps at the start of week 16.*from 4 lamp heads and 4 screws.*from 2 diodes and 6 screws/s);
    // 930; 3,720 − 190; 7,060 − 550; 3,720 + 21,180 − 1,300; 1,56,240 + 94,400; 16 − 2 − 3 = 11.
    expect(values(s)).toEqual({ sub: 3530, part: 6510, small: 23600, cost: 250640, partWeek: 9, smallWeek: 10 });
  });

  it('lots', () => {
    const s = deskSheet(unit(3), 1);
    expect(cells(s)).toEqual(['110', '70', '80', '60', '90', '170']);
    expect(s.prompt.text).toMatch(/costs ₹ 1,050 to set up, and holding a unit costs ₹ 1 a week.*takes 6 minutes for a unit, and 6 hours.*free for 56 hours/s);
    // 70 + 60 + 170. 470 + 400 + 320 + 260 + 170. 580 units: 58 + 6 − 56.
    expect(values(s)).toEqual({ each: 6300, heldPair: 300, pair: 3450, heldOne: 1620, one: 2670, missing: 8 });
  });
});
