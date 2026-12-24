import { describe, expect, it } from 'vitest';
import { pack } from '@/content/C/C35.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/C/C35';
import { answerOf, at, build, cap, n, pc, rs, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

const inr = (x: number) => `₹ ${Math.round(Math.abs(x)).toLocaleString('en-IN')}`;
const move = (x: number) => `${x > 0 ? 'Rises' : 'Falls'} by ${inr(x)}`;
const row = (q: McqQuestion, i: number) => (q.prompt.tables?.[0]?.rows[i] ?? []).slice(1).map((c) => n(c));

describe('C35 make or buy, and subcontracting: templates', () => {
  templateSuite(templates, {
    atLeast: 22,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8'],
    figures: {
      'C35.full-cost-of-a-bought-part': (q) => {
        const [list, carriage, inspector] = rs(q) as [number, number, number];
        const units = cap(q, /buy ([\d,]+) parts/);
        return (units * (list * (1 - pc(q)[0]! / 100) + carriage) + inspector) / units;
      },
      'C35.buying-with-workers-kept-on': (q) => {
        const [price, salary] = rs(q) as [number, number];
        const saved = at(q, 'Direct material') + at(q, 'Variable overhead') + at(q, 'Direct wages') * (1 - pc(q)[0]! / 100);
        return move(cap(q, /makes ([\d,]+) parts/) * (price - saved) - salary);
      },
      'C35.most-to-pay-when-machines-are-full': (q) => {
        const [v, , each] = rs(q) as [number, number, number];
        return v + (each / cap(q, /and (\d+) machine hours, and all/)) * cap(q, /takes (\d+) machine hours/);
      },
      'C35.new-product-in-the-freed-hours': (q) => {
        const [v, price, each, launch] = rs(q) as [number, number, number, number];
        const parts = cap(q, /makes ([\d,]+) parts/);
        const [h, h2] = [cap(q, /Each takes (\d+) machine hours\./), cap(q, /Each takes (\d+) machine hours and/)];
        const sold = cap(q, /than ([\d,]+) can/);
        expect(sold * h2).toBeLessThan(parts * h);
        return move(sold * each - launch - parts * (price - v));
      },
      'C35.parts-to-buy-in-a-busy-month': (q) => {
        const x = n(answerOf(q));
        const [p, k] = [cap(q, /needs ([\d,]+) of part P/), cap(q, /and ([\d,]+) of part Q/)];
        // The hours are just used up when x parts are bought.
        expect((p - x) * cap(q, /Part P takes (\d+)/) + k * cap(q, /part Q takes (\d+)/)).toBe(cap(q, /only ([\d,]+) machine hours/));
        expect(x).toBeLessThan(p);
        return x;
      },
      'C35.price-that-would-win-the-order': (q) => {
        const [make, buy, hours] = [row(q, 0), row(q, 1), row(q, 2)];
        const price = n(answerOf(q));
        expect((price - make[1]!) / hours[1]!).toBe((buy[0]! - make[0]!) / hours[0]!);
        expect(price).toBeLessThan(buy[1]!);
        return price;
      },
      'C35.send-out-only-the-busy-operation': (q) => {
        const [price, charge, carriage] = rs(q) as [number, number, number];
        const own = at(q, 'Material') + at(q, 'Cutting') + at(q, 'Grinding');
        const out = cap(q, /needs ([\d,]+) of a part/) - cap(q, /only ([\d,]+) grinding hours/) / cap(q, /a part takes (\d+)\./);
        return Math.min(out * (price - own), out * (charge + carriage - at(q, 'Grinding')));
      },
      'C35.buying-more-for-a-lower-price': (q) => {
        const [price, low, resale] = rs(q) as [number, number, number];
        const [need, take] = [cap(q, /needs ([\d,]+) parts/), cap(q, /at least ([\d,]+)/)];
        return move((take - need) * (low - resale) - need * (price - low));
      },
      'C35.output-where-making-equals-a-stepped-price': (q) => {
        const [p1, p2, fixed, v] = rs(q) as [number, number, number, number];
        const [x, step] = [n(answerOf(q)), cap(q, /first ([\d,]+) in a year/)];
        expect(step * p1 + (x - step) * p2).toBe(fixed + v * x);
        return x;
      },
      'C35.cost-of-a-good-part': (q) => {
        const [price, checking, scrap] = rs(q) as [number, number, number];
        const [lot, bad] = [cap(q, /lot of ([\d,]+)/), cap(q, /finds ([\d,]+) faulty/)];
        return (lot * price + checking - bad * scrap) / (lot - bad);
      },
      'C35.cheaper-supplier-with-more-faults': (q) => {
        const [a, b, repair] = rs(q) as [number, number, number];
        return move(cap(q, /buys ([\d,]+) parts/) * (b - a + ((pc(q)[1]! - pc(q)[0]!) * repair) / 100));
      },
      'C35.subcontract-or-work-overtime': (q) => {
        const [w, o, guard, charge, carriage] = rs(q) as [number, number, number, number, number];
        return move(cap(q, /make ([\d,]+) more/) * (charge + carriage - o - w - (w * pc(q)[0]!) / 100) - guard);
      },
      'C35.unit-cost-with-material-sent-out': (q) => {
        const [charge, rate, scrap, carriage] = rs(q) as [number, number, number, number];
        const kept = cap(q, /holds ([\d.]+) kg/);
        const lost = (kept * pc(q)[0]!) / (100 - pc(q)[0]!);
        return Math.round((charge + carriage + kept * rate + lost * (rate - scrap)) * 1000) / 1000;
      },
      'C35.highest-charge-for-a-subcontractor': (q) => {
        const [price, m, carriage, tools, , , want] = rs(q) as [number, number, number, number, number, number, number];
        const charge = n(answerOf(q));
        expect(cap(q, /wants ([\d,]+)/) * (price - m - carriage - charge) - tools).toBe(want);
        return charge;
      },
      'C35.machines-and-a-subcontractor': (q) => {
        const [rent, v, charge] = rs(q) as [number, number, number];
        const [demand, each] = [cap(q, /supply ([\d,]+) more/), cap(q, /up to ([\d,]+) a year/)];
        return Math.min(...[0, 1, 2, 3, 4].map((k) => k * rent + Math.min(demand, k * each) * v + Math.max(0, demand - k * each) * charge));
      },
      'C35.part-from-an-ancillary-unit': (q) => {
        const [price, dies, pay] = rs(q) as [number, number, number];
        return price + dies / cap(q, /can make ([\d,]+) parts/) + pay / (cap(q, /takes ([\d,]+) parts a year/) / 12);
      },
    },
  });
  intermediateChecks(templates, pack);

  it('says what is left out or does not change, wherever the answer depends on it', () => {
    const said = (id: string, re: RegExp) => {
      for (let seed = 1; seed <= 40; seed++) expect((build<McqQuestion>(templates, id, seed).conventions ?? []).join(' '), id).toMatch(re);
    };
    // C37 charges interest on a machine, so a question on dies has to say that it does not.
    said('C35.part-from-an-ancillary-unit', /Interest on the money put into them is left out/);
    said('C35.part-from-an-ancillary-unit', /works overhead of the firm does not change/);
    said('C35.most-to-pay-when-machines-are-full', /fixed overhead is the same whether/);
    said('C35.buying-more-for-a-lower-price', /No other cost changes/);
  });

  it('every kind of answer comes up', () => {
    const spread = (id: string, of: (s: string) => string, least: number, kinds: number) => {
      const got = Array.from({ length: 200 }, (_, i) => of(answerOf(build<McqQuestion>(templates, id, i + 1))));
      const counts = [...new Set(got)].map((x) => got.filter((y) => y === x).length);
      expect(counts.length, id).toBe(kinds);
      expect(Math.min(...counts), `${id}: ${counts.join(' ')}`).toBeGreaterThanOrEqual(least);
    };
    const direction = (s: string) => s.split(' ')[0]!;
    for (const id of ['buying-with-workers-kept-on', 'new-product-in-the-freed-hours', 'buying-more-for-a-lower-price', 'cheaper-supplier-with-more-faults', 'subcontract-or-work-overtime']) spread(`C35.${id}`, direction, 40, 2);
    const ways = Array.from({ length: 200 }, (_, i) => build<McqQuestion>(templates, 'C35.send-out-only-the-busy-operation', i + 1).explanation.startsWith('Buying'));
    expect(ways.filter(Boolean).length).toBeGreaterThanOrEqual(50);
    expect(ways.filter((x) => !x).length).toBeGreaterThanOrEqual(50);
    const machines = Array.from({ length: 200 }, (_, i) => /with (\d) machines and/.test(build<McqQuestion>(templates, 'C35.machines-and-a-subcontractor', i + 1).explanation));
    expect(machines.filter(Boolean).length).toBeGreaterThanOrEqual(60);
    expect(machines.filter((x) => !x).length).toBeGreaterThanOrEqual(60);
  });
});
