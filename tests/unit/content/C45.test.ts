import { toDecimals } from '@/engine/math/round';
import { describe, expect, it } from 'vitest';
import { pack } from '@/content/C/C45.pack';
import type { McqQuestion } from '@/content/types';
import { templates as earlier } from '@/generators/C/C44';
import { templates } from '@/generators/C/C45';
import { answerOf, at, build, cap, n, pc, rs, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

const rupee = (x: number) => `₹ ${Math.round(x).toLocaleString('en-IN')}`;
const whole = (x: number) => Math.round(x).toLocaleString('en-IN');
const say = (x: number) => `₹ ${Math.round(Math.abs(x)).toLocaleString('en-IN')} ${x > 0 ? 'favourable' : 'adverse'}`;
const rate = (x: number) => `${toDecimals(x, 2)}%`;

/** Budget, flexed budget and result of the two profit questions. */
const columns = (q: McqQuestion) => {
  const flexed = at(q, 'Units made and sold', 2) * at(q, 'Contribution a unit') - at(q, 'Fixed costs');
  expect(at(q, 'Profit')).toBe(at(q, 'Units made and sold') * at(q, 'Contribution a unit') - at(q, 'Fixed costs'));
  return { plan: at(q, 'Profit'), flexed, actual: at(q, 'Profit', 2) };
};
const setups = (q: McqQuestion) => at(q, 'Small pumps') / at(q, 'Small pumps', 2) + at(q, 'Large pumps') / at(q, 'Large pumps', 2);

describe('C45 flexible, functional and master budgets: templates', () => {
  templateSuite(templates, {
    atLeast: 25,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8'],
    figures: {
      'C45.profit-in-the-flexible-budget': (q) => {
        // The budgeted profit, moved by the contribution of the change in units.
        const planned = cap(q, /drawn up for ([\d,]+) /);
        const each = (at(q, 'Profit') + at(q, 'Fixed costs')) / planned;
        return rupee(at(q, 'Profit') + (cap(q, /In fact ([\d,]+) were/) - planned) * each);
      },
      'C45.sales-budget-of-an-area': (q) => {
        const units = (cap(q, /sold ([\d,]+) /) * pc(q)[0]!) / 100;
        const price = rs(q)[0]! + (/will be cut/.test(q.prompt.text) ? -1 : 1) * rs(q)[1]!;
        return rupee(units * price + ((units * pc(q)[1]!) / 100) * price);
      },
      'C45.activity-based-allowance': (q) => rupee(setups(q) * rs(q)[0]!),
      'C45.profit-change-from-activity': (q) => say(columns(q).flexed - columns(q).plan),
      'C45.profit-change-from-prices-and-costs': (q) => say(columns(q).actual - columns(q).flexed),
      'C45.total-cost-with-steps': (q) => {
        const level = cap(q, /at \*\*(\d+)%/);
        const up = level > 85 ? cap(q, /and (\d+)% above it beyond/) : level > 70 ? cap(q, /are (\d+)% above this/) : 0;
        return rupee((at(q, 'Variable') / 50) * level + at(q, 'Semi-variable') + (at(q, 'Semi-variable') * up) / 100 + at(q, 'Fixed'));
      },
      'C45.contribution-with-a-campaign': (q) => {
        const rows = q.prompt.tables![0]!.rows.map((r) => r.slice(1).map((c) => n(c.replace('%', ''))));
        return rupee(rows.reduce((s, [now = 0, growth = 0, extra = 0]) => s + (now + (now * growth) / 100 + extra) * rs(q)[1]!, 0) - rs(q)[0]!);
      },
      'C45.shared-ingredient-of-two-mixes': (q) => {
        const [x, y] = [...q.prompt.text.matchAll(/ratio ([\d :]+\d)/g)].map((m) => m[1]!.split(' : ').map(Number)) as [number[], number[]];
        const into = (kg: number) => (kg * 100) / (100 - pc(q)[0]!);
        return whole((into(cap(q, /turn out ([\d,]+) kg/)) * x[1]!) / (x[0]! + x[1]! + x[2]!) + (into(cap(q, /and ([\d,]+) kg of paint Y/)) * y[0]!) / (y[0]! + y[1]!));
      },
      'C45.wages-with-overtime': (q) => {
        // All hours at the normal wage, and the premium on the hours beyond.
        const need = at(q, 'Chairs') * at(q, 'Chairs', 2) + at(q, 'Tables') * at(q, 'Tables', 2);
        const extra = need - cap(q, /has (\d+) workers/) * 160;
        return rupee(need * rs(q)[0]! + extra * rs(q)[0]! * (/at twice/.test(q.prompt.text) ? 1 : 0.5));
      },
      'C45.use-of-a-department': (q) => {
        const col = /the cutting department/.test(q.prompt.text) ? 2 : 3;
        const hours = cap(q, /run for ([\d,]+) hours/);
        return rate((100 * (at(q, 'Doors') * at(q, 'Doors', col) + at(q, 'Windows') * at(q, 'Windows', col))) / (hours - (hours * pc(q)[0]!) / 100));
      },
      'C45.closing-stock-in-the-balance-sheet': (q) => {
        const [material = NaN, wage = NaN, fo = NaN] = rs(q);
        const hours = cap(q, /, (\d+) hours of/);
        return rupee(cap(q, /hold ([\d,]+) finished/) * (cap(q, /show (\d+) kg/) * material + hours * wage + hours * fo));
      },
      'C45.next-four-quarters': (q) => {
        const [change = NaN, growth = NaN] = pc(q);
        const old = at(q, 'Second') + at(q, 'Third') + at(q, 'Fourth');
        const now = cap(q, /quarter ([\d,]+) were/);
        return whole(old + ((/therefore raised/.test(q.prompt.text) ? 1 : -1) * old * change) / 100 + now + (now * growth) / 100);
      },
      'C45.units-that-pay-for-a-step': (q) => {
        // The contribution needed for the old profit and all fixed costs of the higher range.
        const [price = NaN, variable = NaN, fixed = NaN, more = NaN] = rs(q);
        const old = cap(q, /up to ([\d,]+) units/) * (price - variable) - fixed;
        return whole((old + fixed + more) / (price - variable));
      },
      'C45.material-to-buy-from-sales': (q) => {
        const [f = NaN, m = NaN] = pc(q).map((x) => x / 100);
        const [april, may, june] = [cap(q, /sell ([\d,]+) /), cap(q, /([\d,]+) in May/), cap(q, /([\d,]+) in June/)];
        const [first, second] = [april + f * may - f * april, may + f * june - f * may];
        return whole(cap(q, /needs (\d+) kg/) * (first + m * second - m * first));
      },
      'C45.return-after-a-new-plan': (q) => {
        const [v = NaN, p = NaN, r = NaN] = pc(q);
        const sales = (((at(q, 'Sales') * (100 + v)) / 100) * (100 + p)) / 100;
        const variable = (((at(q, 'Variable costs') * (100 + v)) / 100) * (100 - r)) / 100;
        return rate(((sales - variable - (at(q, 'Fixed costs') * (100 - r)) / 100) / at(q, 'Capital employed')) * 100);
      },
      'C45.cash-in-the-budgeted-balance-sheet': (q) => {
        const x = (l: string) => at(q, l);
        const liabilities = x('Share capital') + x('Reserves at the start') + x('Budgeted profit') - x('Dividend to be paid in the year') + x('Creditors at the end');
        const others = x('Fixed assets at the start, net') + x('Machines to be bought and paid for') - x('Depreciation of the year') + x('Closing stocks') + x('Debtors at the end');
        return rupee(liabilities - others);
      },
      'C45.cash-surplus-of-a-month': (q) => {
        // Goods sold in June were made in May; goods made in June are sold in July.
        const [may, june, july] = [cap(q, /sell ([\d,]+) /), cap(q, /([\d,]+) in June/), cap(q, /([\d,]+) in July/)];
        const [price = NaN, material = NaN, wage = NaN] = rs(q);
        const now = pc(q)[0]! / 100;
        return rupee(june * price * now + may * price * (1 - now) - june * material - july * wage);
      },
      'C45.teams-for-an-activity': (q) => {
        let teams = 0;
        while (teams * cap(q, /can do (\d+) set-ups/) < setups(q)) teams += 1;
        return rupee(teams * rs(q)[0]! + setups(q) * rs(q)[1]!);
      },
    },
  });
  intermediateChecks(templates, pack);

  it('steps: the second percentage is never added to, or taken on, the first', () => {
    for (let seed = 1; seed <= 200; seed++) {
      const q = build<McqQuestion>(templates, 'C45.total-cost-with-steps', seed);
      expect(JSON.stringify(q)).toContain('Both percentages are taken on the semi-variable costs at 50%.');
      expect(q.explanation).toMatch(/stand \d+% above the figure at 50%/);
    }
  });

  it('the rounded percentage of an option is the one in the working, also in C44', () => {
    for (const [bank, id] of [[templates, 'C45.use-of-a-department'], [templates, 'C45.return-after-a-new-plan'], [earlier, 'C44.size-of-a-forecast-error'], [earlier, 'C44.growth-shown-by-a-quarter']] as const) {
      for (let seed = 1; seed <= 400; seed++) {
        const q = build<McqQuestion>(bank, id, seed);
        const last = q.working[q.working.length - 1]!.text;
        expect(Number(/= ([\d.]+)%$/.exec(last)![1]), q.id).toBe(n(answerOf(q).replace('%', '')));
      }
    }
  });
});
