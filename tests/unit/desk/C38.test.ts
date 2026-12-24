import { describe, expect, it } from 'vitest';
import { deskSheet } from '@/desk/desk';
import { units } from '@/desk/P12/C38';
import type { DeskSheet } from '@/desk/types';
import { cells, line, sweep, values } from './C22.kit';
import { deskSuite } from './desk.suite';

deskSuite(units, { theory: ['C38.d4'], noAccounts: units.map((u) => u.id) });
const unit = (n: number) => units[n - 1]!;
const all = (s: DeskSheet) => s.answer.map((a) => a.text).join('\n');

describe('answers hold together over many seeds', () => {
  it('three prices: columns add up, and the company earns the same in each', () => {
    const named = new Set<string>();
    sweep(unit(1), (s) => {
      const caption = [/^\w+ Division/, new RegExp(`^${/Profit of the (.+? Division) at that/.exec(s.checkpoints[2]!.label)![1]}`)] as const;
      for (const c of [1, 2, 3]) {
        const m = (l: RegExp) => line(s, caption[0], l, c);
        const u = (l: RegExp) => line(s, caption[1], l, c);
        expect(m(/^Outside/) + m(/^Transfers/) - m(/^Less: Variable/) - m(/^Less: Fixed/)).toBe(m(/^Profit or/));
        expect(u(/^Sales/) - u(/^Less: .+ from the/) - u(/^Less: Own/) - u(/^Less: Fixed/)).toBe(u(/^Profit or/));
        expect(m(/^Profit or/) + u(/^Profit or/)).toBe(values(s).company);
      }
      named.add(/that is, under (.+)\.$/m.exec(all(s))![1]!.replace(/\d+%/, '%'));
    });
    expect([...named].sort()).toEqual(['full cost plus % and the market price', 'the market price']);
  });

  it('levels: no selling price beats the ones chosen, and the fee leaves the division level', () => {
    sweep(unit(2), (s) => {
      const v = values(s);
      const table = (i: number) => s.answer.flatMap((p) => p.tables ?? [])[i]!.rows.map((r) => (r[5]!.startsWith('(') ? -1 : 1) * Number(r[5]!.replace('Nil', '0').replace(/[(),]/g, '')));
      expect(Math.max(...table(0))).toBe(v.mine);
      expect(Math.max(...table(1))).toBe(v.best);
      expect(table(1)[table(0).indexOf(v.mine as number)]).toBe(v.now);
      expect(v.lost).toBeGreaterThan(0);
    });
  });

  it('two systems: the reconciliation and both statements add up', () => {
    const signs = new Set<boolean>();
    sweep(unit(3), (s) => {
      const v = values(s);
      const t = (l: RegExp, c: number) => line(s, /^Profit under a two-part/, l, c);
      expect(t(/^Transfers/, 1) + t(/^Yearly fee$/, 1) - t(/^Less: Own/, 1) - t(/^Less: Fixed/, 1)).toBe(t(/^Profit or/, 1));
      expect(t(/^Profit or/, 1) + t(/^Profit or/, 2)).toBe(v.company);
      expect(t(/^Profit or/, 2)).toBe(v.userTwo);
      const c = (l: RegExp) => line(s, /^Reconciliation/, l);
      expect((v.maker as number) + (v.user as number) - c(/^Less: Credited/)).toBe(c(/^Profit of the company/));
      signs.add(t(/^Profit or/, 1) > 0);
    });
    expect(signs.size).toBe(2);
  });

  it('the article before a product or a part is right', () => {
    for (const k of [1, 2, 3]) sweep(unit(k), (s) => expect(`${s.prompt.text} ${all(s)}`).not.toMatch(/\b[Aa] [aeio]\w+/));
  });

  it('theory: both forms of part (a)', () => {
    const asked = new Set<boolean>();
    sweep(unit(4), (s) => asked.add(s.prompt.text.includes('two merits')));
    expect(asked.size).toBe(2);
  });
});

describe('worked by hand from the printed figures', () => {
  it('three prices', () => {
    const s = deskSheet(unit(1), 11);
    expect(cells(s)).toEqual(['₹ 564 | ₹ 1,014', '₹ 380 | ₹ 320', '₹ 3,20,000 | ₹ 1,50,000']);
    expect(s.prompt.text).toMatch(/sells 5,000 a year outside and transfers 3,000 .* plus 20% of cost/);
    expect(s.prompt.text).toContain('at ₹ 550 for each drum');
    // Full cost 420, price 504. Outside margin 184 × 5,000 = 9,20,000; transfers 124 × 3,000 = 3,72,000; less 3,20,000.
    // Each washing machine leaves the company 314: 9,42,000 + 9,20,000 − 4,70,000.
    expect(values(s)).toEqual({ tp: 504, maker: 972_000, user: 420_000, company: 1_392_000, loss: 510_000 });
  });

  it('levels', () => {
    const s = deskSheet(unit(2), 11);
    expect(cells(s)).toEqual(['4,000', '5,500', '7,000', '8,500', '10,000', '₹ 250 | ₹ 110, without the petrol engine', '₹ 10,20,000 | ₹ 9,70,000']);
    expect(s.prompt.text).toContain('transfer price is ₹ 470');
    // Going down a step adds 1,500 units and takes 60 off the others. Division (580 a unit): +2.25, +0.45, −1.35 lakh, so stop at 830.
    // Company (360 a unit): +5.55, +3.75, +1.95, +0.15 lakh, so go to 710: 1.95 + 0.15 = 2.1 lakh lost.
    expect(values(s)).toEqual({ mine: 1_750_000 - 970_000, now: 3_290_000 - 1_990_000, best: 1_510_000, lost: 210_000, fee: 2_530_000 - 780_000 });
  });

  it('two systems', () => {
    const s = deskSheet(unit(3), 11);
    expect(cells(s)).toEqual(['₹ 270 | ₹ 290, without the speaker', '₹ 8,00,000 | ₹ 5,70,000', 'None | ₹ 770']);
    expect(s.prompt.text).toMatch(/makes 11,000 speakers .* outside at ₹ 380/);
    expect(s.prompt.text).toContain('70% of the fixed cost of the Speaker Division, plus 15% on ₹ 30,00,000');
    // A radio leaves 210 before fixed cost: 23,10,000. A speaker is credited with 110 above variable cost: 12,10,000.
    expect(values(s)).toEqual({ maker: 410_000, user: 1_740_000, company: 2_310_000 - 1_370_000, fee: 560_000 + 450_000, userTwo: 730_000 });
  });
});
