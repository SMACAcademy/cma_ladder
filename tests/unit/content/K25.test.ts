import { describe, expect, it } from 'vitest';
import { pack } from '@/content/K/K25.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/K/K25';
import { answerOf, at, build, cap, pc, rs, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

const inr = (x: number) => `₹ ${Math.round(Math.abs(x)).toLocaleString('en-IN')}`;
const unit = (q: McqQuestion) => ({ m: at(q, 'Material'), c: at(q, 'Labour') + at(q, 'Overhead') });
const made = (q: McqQuestion) => cap(q, /finished ([\d,]+) /);
const sold = (q: McqQuestion) => cap(q, /and sold ([\d,]+)/);
const atSale = (q: McqQuestion) => /the sale of good units/.test(q.prompt.text);
const buys = (q: McqQuestion) => /the purchase of material and/.test(q.prompt.text);

/** Books kept posting by posting: accounts by name, debits above zero. */
function post(p: { purchase: boolean; sale: boolean; m: number; c: number; made: number; sold: number; bought: number; spent: number }) {
  const books: Record<string, number> = {};
  const add = (name: string, x: number) => { books[name] = (books[name] ?? 0) + x; };
  const material = p.purchase ? 'material' : 'suppliers';
  if (p.purchase) { add('material', p.bought); add('suppliers', -p.bought); }
  add('conversion', p.spent);
  const n = p.sale ? p.sold : p.made;
  add(p.sale ? 'sold' : 'finished', n * (p.m + p.c));
  add(material, -n * p.m);
  add('conversion', -n * p.c);
  if (!p.sale) { add('sold', p.sold * (p.m + p.c)); add('finished', -p.sold * (p.m + p.c)); }
  const left = books.conversion ?? 0;
  add('sold', left);
  add('conversion', -left);
  return { books, left };
}

describe('K25 backflush accounting: templates', () => {
  templateSuite(templates, {
    atLeast: 21,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'],
    figures: {
      'K25.balance-of-raw-and-in-process': (q) => post({ purchase: true, sale: false, ...unit(q), made: made(q), sold: sold(q), bought: rs(q)[0]!, spent: 0 }).books.material!,
      'K25.balance-of-finished-goods': (q) => {
        const { m, c } = unit(q);
        const value = (units: number) => units * m + units * c;
        return value(cap(q, /began with ([\d,]+) /)) + value(made(q)) - value(sold(q));
      },
      'K25.debts-the-books-do-not-show': (q) => {
        const [bought = NaN, paid = NaN] = rs(q);
        // Sets of material that arrived, less those inside finished units.
        const sets = bought / at(q, 'Material') - made(q);
        expect(made(q) * at(q, 'Material')).toBeGreaterThan(paid);
        return sets * at(q, 'Material');
      },
      'K25.one-stock-account-at-material-cost': (q) => {
        const [open = NaN, inFinished = NaN, bought = NaN] = rs(q);
        const { m } = unit(q);
        // By place: store and line, then warehouse.
        const store = open - inFinished + bought - made(q) * m;
        return store + inFinished + (made(q) - sold(q)) * m;
      },
      'K25.conversion-cost-left-over': (q) => {
        const [wages = NaN, over = NaN] = rs(q);
        const { left } = post({ purchase: buys(q), sale: atSale(q), ...unit(q), made: made(q), sold: sold(q), bought: 0, spent: wages + over });
        return `${inr(left)} ${left > 0 ? 'under' : 'over'}-allocated`;
      },
      'K25.cost-of-goods-sold-of-the-month': (q) => {
        const [bought = NaN, spent = NaN] = rs(q);
        return post({ purchase: buys(q), sale: atSale(q), ...unit(q), made: made(q), sold: sold(q), bought, spent }).books.sold!;
      },
      'K25.entry-for-the-event': (q) => {
        const [m = NaN, c = NaN] = rs(q);
        const asksSale = /\*\*sale of the units\*\*/.test(q.prompt.text);
        if (atSale(q) && !asksSale) return 'No entry is made at this point';
        const units = asksSale ? sold(q) : made(q);
        const from = !buys(q) ? 'suppliers' : asksSale ? 'material stock' : 'raw and in process';
        return `Debit ${asksSale ? 'cost of goods sold' : 'finished goods'} ${inr(units * (m + c))}; credit ${from} ${inr(units * m)} and conversion cost ${inr(units * c)}`;
      },
      'K25.material-behind-good-units': (q) => {
        const good = cap(q, /month ([\d,]+) good castings/);
        let started = good;
        while (Math.round(started * (100 - pc(q)[0]!)) / 100 < good) started += 1;
        return (started - good) * Number(/takes ([\d.]+) kg/.exec(q.prompt.text)![1]) * rs(q)[0]!;
      },
      'K25.shortage-that-a-count-shows': (q) => {
        const used = cap(q, /began with ([\d,]+) parts/) + cap(q, /bought ([\d,]+),/) - cap(q, /finds ([\d,]+) parts/);
        return (used - made(q) * cap(q, /, (\d+) parts for each/) - cap(q, /reported ([\d,]+) broken/)) * rs(q)[0]!;
      },
      'K25.old-bill-after-a-design-change': (q) => {
        const [screw = NaN, clamp = NaN] = rs(q);
        const [n, old] = [cap(q, /([\d,]+) units were finished/), cap(q, /first ([\d,]+) units/)];
        const clamps = /a new clamp/.test(q.prompt.text) ? 1 : cap(q, /and (\d+) new clamps/);
        const real = old * cap(q, /holds (\d+) screws/) * screw + (n - old) * (cap(q, /now needs (\d+) screws/) * screw + clamps * clamp);
        const gap = real - n * cap(q, /holds (\d+) screws/) * screw;
        return `${inr(gap)} too ${gap > 0 ? 'high' : 'low'}`;
      },
      'K25.actual-conversion-cost-worked-back': (q) => {
        const [finished = NaN, sales = NaN, full = NaN] = rs(q);
        const n = cap(q, /June: ([\d,]+) /);
        // Everything that was put in, less the material of the finished units.
        return finished + sales - (n * full * pc(q)[0]!) / 100;
      },
      'K25.profit-against-full-costing': (q) => {
        const c = rs(q)[0]!;
        const kept = (col: number) => (at(q, 'In process', col) * c * pc(q)[0]!) / 100 + (atSale(q) ? at(q, 'Finished', col) * c : 0);
        const gap = kept(1) - kept(2);
        return `${inr(gap)} ${gap > 0 ? 'higher' : 'lower'}`;
      },
      'K25.longest-time-in-the-works': (q) => {
        const [, c = NaN, limit = NaN] = rs(q);
        let days = 0;
        while ((cap(q, /finishes ([\d,]+) /) * (days + 1) * c * pc(q)[0]!) / 100 <= limit + 1e-6) days += 1;
        return days;
      },
      'K25.conversion-cost-to-add-at-the-year-end': (q) => {
        const [spent = NaN] = rs(q);
        const done = cap(q, /it sold ([\d,]+) /);
        const stock = cap(q, /end ([\d,]+) finished units/) + (cap(q, /and ([\d,]+) units in process/) * pc(q)[0]!) / 100;
        return spent - (spent * done) / (done + stock);
      },
      'K25.left-over-cost-shared-out': (q) => {
        const { m } = unit(q);
        return (made(q) - sold(q)) * (m + rs(q)[0]! / made(q));
      },
    },
  });
  intermediateChecks(templates, pack);

  it('all four choices of trigger points turn up, and sometimes no entry is made', () => {
    const seen = new Set<string>();
    let none = 0;
    for (let seed = 1; seed <= 200; seed++) {
      const q = build<McqQuestion>(templates, 'K25.entry-for-the-event', seed);
      seen.add(`${buys(q)} ${atSale(q)}`);
      if (answerOf(q).startsWith('No entry')) none += 1;
    }
    expect(seen.size).toBe(4);
    expect(none).toBeGreaterThan(15);
    expect(none).toBeLessThan(70);
  });

  it('a unit stays too long today in some cases and not in others', () => {
    const longer = Array.from({ length: 100 }, (_, i) => build<McqQuestion>(templates, 'K25.longest-time-in-the-works', i + 1)).filter((q) => cap(q, /works for (\d+) working days/) > Number(answerOf(q))).length;
    expect(longer).toBeGreaterThan(20);
    expect(longer).toBeLessThan(95);
  });

  it('the stock at a design change is too high in some cases and too low in others', () => {
    const ways = new Set(Array.from({ length: 60 }, (_, i) => /(high|low)$/.exec(answerOf(build<McqQuestion>(templates, 'K25.old-bill-after-a-design-change', i + 1)))![1]));
    expect(ways.size).toBe(2);
  });
});
