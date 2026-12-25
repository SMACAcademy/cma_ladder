import { describe, expect, it } from 'vitest';
import { pack } from '@/content/T/T18.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/T/T18';
import { build, cap, n, rs, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

const tables = (q: McqQuestion) => q.prompt.tables!;
/** A pack of 100 cards, laid out in the order of the table: card number k carries the value for the random number k. */
const cards = (q: McqQuestion, t = 0, value = 0, chance = 1) => {
  const pile = tables(q)[t]!.rows.flatMap((r) => Array.from({ length: n(r[chance]!.replace('%', '')) }, () => n(r[value])));
  expect(pile).toHaveLength(100);
  return pile;
};
const numbers = (q: McqQuestion, t: number, r = 0) => tables(q)[t]!.rows[r]!.slice(1).map(Number);
const add = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
const run = (q: McqQuestion) => numbers(q, 1).map((k) => cards(q)[k]!);
const share = (q: McqQuestion, pile: number[]) => {
  const want = cap(q, /demand of \*\*(\d+)/);
  const two = (k: number) => String(k).padStart(2, '0');
  return `${two(pile.indexOf(want))} – ${two(pile.lastIndexOf(want))}`;
};
/** The clock minute by minute: the server takes the next one in the line whenever nobody is being served. */
function minutes(gaps: number[], services: number[]) {
  const come = gaps.map((_, i) => add(gaps.slice(0, i + 1)));
  let [t, busy, next, idle, wait] = [0, 0, 0, 0, 0];
  while (next < 5 || busy > 0) {
    if (busy === 0 && next < 5 && come[next]! <= t) { wait += t - come[next]!; busy = services[next]!; next += 1; }
    if (busy === 0) idle += 1;
    else busy -= 1;
    t += 1;
  }
  return { idle, wait };
}

describe('T18 simulation: templates', () => {
  templateSuite(templates, {
    atLeast: 20,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'],
    figures: {
      'T18.range-of-a-value': (q) => share(q, cards(q)),
      'T18.range-from-past-records': (q) => {
        const days = cap(q, /on (\d+) days/);
        const pile = tables(q)[0]!.rows.flatMap((r) => Array.from({ length: (n(r[1]) * 100) / days }, () => n(r[0])));
        expect(pile).toHaveLength(100);
        return share(q, pile);
      },
      'T18.value-of-a-random-number': (q) => cards(q)[cap(q, /is \*\*(\d+)\*\*/)]!,
      'T18.expected-demand': (q) => add(cards(q)) / 100,
      'T18.average-of-a-run': (q) => add(run(q)) / 5,
      'T18.customers-sent-away': (q) => add(run(q).filter((d) => d > cap(q, /has (\d+)/)).map((d) => d - cap(q, /has (\d+)/))),
      'T18.profit-of-a-run': (q) => {
        const stock = cap(q, /buys (\d+)/);
        const [cost, price, scrap] = rs(q) as [number, number, number];
        // Garland by garland: each one bought brings the price if somebody asks for it, and the scrap price if not.
        let total = 0;
        for (const d of run(q)) for (let k = 1; k <= stock; k++) total += (k <= d ? price : scrap) - cost;
        return total;
      },
      'T18.best-quantity-in-a-run': (q) => {
        const [cost, price] = rs(q) as [number, number];
        const profit = (stock: number) => add(run(q).map((d) => Math.min(d, stock) * price)) - 5 * stock * cost;
        const all = tables(q)[0]!.rows.map((r) => n(r[0])).sort((a, b) => profit(b) - profit(a));
        expect(profit(all[0]!)).toBeGreaterThan(profit(all[1]!));
        return `${all[0]} a day`;
      },
      'T18.stock-after-a-run': (q) => {
        let stock = cap(q, /with (\d+)/);
        run(q).forEach((d, i) => { if (i > 0) stock += cap(q, /day, (\d+) more/); for (let k = 0; k < d && stock > 0; k++) stock -= 1; });
        return stock;
      },
      'T18.cost-of-a-stock-rule': (q) => {
        const demand = tables(q)[0]!.rows[0]!.slice(1).map(Number);
        const [order, keep, short] = rs(q) as [number, number, number];
        let [stock, cost, ship] = [cap(q, /starts with (\d+)/), 0, -1];
        for (let day = 1; day <= 6; day++) {
          if (ship === day) { stock += cap(q, /way, (\d+) are/); ship = -1; }
          for (let k = 0; k < demand[day - 1]!; k++) { if (stock > 0) stock -= 1; else cost += short; }
          cost += keep * stock;
          if (stock <= cap(q, /If (\d+) or fewer/) && ship === -1) { cost += order; ship = day + 2; }
        }
        return cost;
      },
      'T18.rule-that-counts-goods-on-order': (q) => {
        const demand = tables(q)[0]!.rows[0]!.slice(1).map(Number);
        const [order, keep] = rs(q) as [number, number];
        const [start, level, lot] = [cap(q, /starts with (\d+)/), cap(q, /less than (\d+)/), cap(q, /, (\d+) more/)];
        // Stock and orders together fall by the demand and rise by a lot; the stock is what has arrived by then.
        const given: number[] = [];
        let cost = 0;
        for (let day = 1; day <= 6; day++) {
          const used = add(demand.slice(0, day));
          const stock = start + lot * given.filter((g) => g + 2 <= day).length - used;
          expect(stock).toBeGreaterThanOrEqual(0);
          cost += keep * stock;
          if (start + lot * given.length - used < level) { given.push(day); cost += order; }
        }
        return cost;
      },
      'T18.average-balance-in-a-run': (q) => {
        const [r, p] = [numbers(q, 2, 0).map((k) => cards(q, 0)[k]!), numbers(q, 2, 1).map((k) => cards(q, 1)[k]!)];
        const line = r.map((_, i) => cap(q, /balance of (\d+)/) + add(r.slice(0, i + 1)) - add(p.slice(0, i + 1)));
        expect(Math.min(...line)).toBeGreaterThanOrEqual(0);
        return add(line) / 4;
      },
      'T18.average-queue-in-a-run': (q) => {
        const [gaps, services] = [tables(q)[0]!.rows[0]!.slice(1).map(Number), tables(q)[0]!.rows[1]!.slice(1).map(Number)];
        const { wait, idle } = minutes(gaps, services);
        return wait / (idle + add(services));
      },
      'T18.cash-after-a-run': (q) => cap(q, /balance of (\d+)/) + add(numbers(q, 2, 0).map((k) => cards(q, 0)[k]!)) - add(numbers(q, 2, 1).map((k) => cards(q, 1)[k]!)),
      'T18.credit-needed-in-a-run': (q) => {
        const [r, p] = [numbers(q, 2, 0).map((k) => cards(q, 0)[k]!), numbers(q, 2, 1).map((k) => cards(q, 1)[k]!)];
        return Math.max(...r.map((_, i) => add(p.slice(0, i + 1)) - add(r.slice(0, i + 1)) - cap(q, /balance of (\d+)/)));
      },
      'T18.profit-with-supply-and-demand': (q) => {
        const [supply, demand] = [numbers(q, 1, 0).map((k) => cards(q, 0, 0, 1)[k]!), numbers(q, 1, 1).map((k) => cards(q, 0, 0, 2)[k]!)];
        const [cost, price, ill] = rs(q) as [number, number, number];
        return add(supply.map((s, i) => Math.min(s, demand[i]!) * price - s * cost - Math.max(0, demand[i]! - s) * ill));
      },
      'T18.waiting-time-in-a-run': (q) => minutes(tables(q)[0]!.rows[0]!.slice(1).map(Number), tables(q)[0]!.rows[1]!.slice(1).map(Number)).wait / 5,
      'T18.idle-server-in-a-run': (q) => minutes(numbers(q, 1, 0).map((k) => cards(q, 0, 0, 1)[k]!), numbers(q, 1, 1).map((k) => cards(q, 0, 2, 3)[k]!)).idle,
    },
  });
  intermediateChecks(templates, pack);

  it('says what happens to demand that is not met', () => {
    for (const id of ['T18.profit-of-a-run', 'T18.best-quantity-in-a-run', 'T18.stock-after-a-run', 'T18.cost-of-a-stock-rule']) {
      const q = build<McqQuestion>(templates, id, 1);
      expect([q.prompt.text, ...q.conventions].join(' '), id).toMatch(/is lost|do not come back/);
    }
  });

  it('a demand read one row too low changes the shortage by one step only', () => {
    let seen = 0;
    for (let seed = 1; seed <= 200; seed++) {
      const q = build<McqQuestion>(templates, 'T18.customers-sent-away', seed);
      const wrong = q.errors.find((e) => e.mistake.includes('row too low'));
      const slip = q.options.find((o) => o.id === wrong?.value);
      if (!slip) continue;
      seen += 1;
      const answer = n(q.options.find((o) => o.id === q.answer)!.text);
      const values = tables(q)[0]!.rows.map((r) => n(r[0]));
      expect(n(slip.text) - answer).toBe(values[1]! - values[0]!);
    }
    expect(seen).toBeGreaterThan(20);
  });

  it('numbers on the border of a range come up often, and the best quantity is not always the same row', () => {
    const many = (id: string) => Array.from({ length: 200 }, (_, i) => build<McqQuestion>(templates, id, i + 1));
    const border = many('T18.value-of-a-random-number').filter((q) => { const [p, k] = [cards(q), cap(q, /is \*\*(\d+)\*\*/)]; return k > 0 && p[k] !== p[k - 1]; });
    expect(border.length).toBeGreaterThan(60);
    const rows = many('T18.best-quantity-in-a-run').map((q) => tables(q)[0]!.rows.findIndex((r) => q.options.find((o) => o.id === q.answer)!.text.startsWith(`${r[0]} `)));
    for (const r of [0, 1, 2, 3]) expect(rows.filter((x) => x === r).length, `row ${r}`).toBeGreaterThan(8);
  });
});
