import { describe, expect, it } from 'vitest';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/C/C02';
import { answerOf, at, build, cap, rs, templateSuite } from './C01.suite';

const first = (q: McqQuestion) => rs(q)[0] ?? NaN;

describe('C02 cost, centre, unit and driver: templates', () => {
  templateSuite(templates, {
    atLeast: 18,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'],
    figures: {
      'C02.cost-with-notional-rent': (q) => first(q) + at(q, 'Material used') + at(q, 'Wages') + at(q, 'Other expenses'),
      'C02.profit-after-opportunity-cost': (q) => rs(q).slice(1).reduce((left, x) => left - x, first(q)),
      'C02.cost-of-serving-a-customer': (q) => cap(q, /places (\d+)/) * first(q) + cap(q, /takes (\d+)/) * (rs(q)[1] ?? NaN),
      'C02.centre-cost-per-unit': (q) => ['Wages', 'Stores used', 'Power'].reduce((s, l) => s + at(q, l) / cap(q, /, ([\d,]+) articles/), 0),
      'C02.result-of-a-profit-centre': (q) => at(q, 'Sales of the branch') - (at(q, 'Cost of goods bought and sold by the branch') + at(q, 'Wages and running costs of the branch')),
      'C02.compare-investment-centres': (q) => {
        const rate = (d: string) => (100 * at(q, d, 1)) / at(q, d, 2);
        const best = rate('North') > rate('South') ? 'North' : 'South';
        expect(rate(best) % 1).toBeCloseTo(0, 9);
        return `${best}, with a return of ${rate(best)}%`;
      },
      'C02.cost-per-tonne-kilometre': (q) => first(q) / (at(q, 'First') * at(q, 'First', 2) + at(q, 'Second') * at(q, 'Second', 2)),
      'C02.cost-per-room-day': (q) => {
        const sold = (cap(q, /has (\d+) rooms/) * cap(q, /which (\d+)%/) * 30) / 100;
        return (first(q) + sold * (rs(q)[1] ?? NaN)) / sold;
      },
      'C02.cost-driver-rate': (q) => first(q) / Number((q.prompt.tables?.[0]?.rows[0]?.[1] ?? '').replace(/,/g, '')),
      'C02.overhead-by-two-drivers': (q) =>
        ['Machine set-up', 'Inspection'].reduce((s, a) => s + (at(q, a, 1) * at(q, a, 4)) / at(q, a, 3), 0),
      'C02.apportion-by-floor-area': (q) => (first(q) / (at(q, 'Machine shop') + at(q, 'Assembly') + at(q, 'Stores'))) * at(q, 'Machine shop'),
      'C02.allocated-and-apportioned': (q) =>
        at(q, 'Indirect wages of the press shop') + at(q, 'Factory rent') * (cap(q, /occupies (\d+)%/) / 100) + at(q, 'Canteen expenses') * (cap(q, /has (\d+)%/) / 100),
    },
  });

  it('keyed units and drivers agree with plain rules', () => {
    const units: [RegExp, string][] = [
      [/electricity/, 'Kilowatt-hour'], [/cement/, 'Tonne'], [/goods transport/, 'Tonne-kilometre'], [/bus/, 'Passenger-kilometre'],
      [/hospital/, 'Patient-day'], [/hotel/, 'Room-day'], [/auditors/, 'Chargeable hour'], [/car maker/, 'One vehicle'],
      [/cloth/, 'Metre'], [/brick/, 'Thousand bricks'], [/canteen/, 'One meal'], [/water/, 'Kilolitre'],
    ];
    const drivers: [RegExp, RegExp][] = [
      [/new batch/, /set-ups/], [/quality/, /inspection/], [/suppliers/, /purchase orders/], [/sending goods/, /deliveries/],
      [/canteen/, /employees/], [/billing/, /invoices/], [/drawings/, /design/], [/stores to the machines/, /movements/],
    ];
    for (let seed = 1; seed <= 200; seed++) {
      const u = build<McqQuestion>(templates, 'C02.unit-for-business', seed);
      expect(answerOf(u), u.prompt.text).toBe(units.find(([re]) => re.test(u.prompt.text))?.[1]);
      const d = build<McqQuestion>(templates, 'C02.driver-for-activity', seed);
      expect(answerOf(d), d.prompt.text).toMatch(drivers.find(([re]) => re.test(d.prompt.text))?.[1] as RegExp);
    }
  });
});
