import { describe, expect, it } from 'vitest';
import { deskSheet } from '@/desk/desk';
import { units } from '@/desk/P16/K11';
import { deskSuite } from './desk.suite';
import { line, sweep, values } from './C22.kit';

deskSuite(units, { noAccounts: units.map((u) => u.id) });
const unit = (k: number) => units[k - 1]!;
type Sheet = ReturnType<typeof deskSheet>;
const text = (s: Sheet) => s.answer.map((a) => a.text).join('\n');
const inr = (x: number) => `₹ ${x.toLocaleString('en-IN')}`;
const near = (s: Sheet, re: RegExp) => Number(re.exec(s.prompt.text)![1]!.replace(/,/g, ''));
const v = (s: Sheet) => values(s) as Record<string, number>;
const num = (x: string | undefined) => Number((x ?? '').replace(/[^\d]/g, ''));

describe('the written questions of K11 hold together', () => {
  it('sizes: two whole questions and two halves', () => expect(units.map((u) => u.marks)).toEqual([14, 14, 7, 7]));

  it('toys: the accounts add up, only toys show a loss, and each proposal may win', () => {
    const best = new Set<string>();
    sweep(unit(1), (s) => {
      const rows = s.prompt.tables![0]!.rows;
      for (let c = 1; c <= 4; c++) {
        const [sales, variable, earn, own, general] = [0, 1, 2, 3, 4].map((r) => num(rows[r]![c])) as [number, number, number, number, number];
        expect(sales - variable).toBe(earn);
        const shown = rows[5]![c]!;
        expect((shown.startsWith('−') ? -1 : 1) * num(shown)).toBe(earn - own - general);
        expect(shown.startsWith('−')).toBe(c === 3);
      }
      const t = /^Gains and losses/;
      const net = (c: number) => [/^Clothes/, /^Rent/, /^Books/].reduce((a, re) => a + line(s, t, re, c), 0) - [/^Less: Toys/, /^Less: Shoes/, /^Less: Further/].reduce((a, re) => a + line(s, t, re, c), 0);
      const three = Number(/\*\*Proposal 3:\*\*.*Profit (rises|falls)/.exec(text(s))![1] === 'rises' ? 1 : -1) * v(s).three!;
      const all = [net(1), net(2), three];
      expect(all.map(Math.abs)).toEqual([v(s).one, v(s).two, v(s).three]);
      const k = all.indexOf(Math.max(...all)) + 1;
      best.add(String(k));
      expect(text(s)).toContain(`**Proposal ${k} is best.**`);
      // At the turning rent Proposal 2 brings what the better of the others brings.
      expect(all[1]! + v(s).turn! - near(s, /café for ₹ ([\d,]+)/)).toBe(Math.max(all[0]!, three, 0));
    });
    expect(best.size).toBe(3);
  });

  it('grass: either product may come first, the month adds up, and the order for oil leaves nothing over', () => {
    const first = new Set<string>();
    sweep(unit(2), (s) => {
      const t = /^Best month/;
      const sum = [/^Oil/, /^Herbal/, /^Dry/, /^Added/].reduce((a, re) => a + line(s, t, re, 1), 0) - line(s, t, /^Less: \d/, 1) - line(s, t, /^Less: Fixed/, 1);
      expect(sum).toBe(v(s).profit);
      const rows = s.prompt.tables![0]!.rows.map((r) => r.map(num));
      const per = rows.map((r) => (r[3]! - r[2]! - r[4]!) / r[5]!);
      first.add(per[0]! > per[1]! ? 'oil' : 'water');
      expect(v(s).worth).toBe(Math.min(per[0]!, per[1]!));
      expect(per[2]).toBeLessThan(0);
      const batch = v(s).floor! * rows[0]![1]! + rows[1]![1]! * near(s, /sold only at ₹ ([\d,]+)/) - rows[2]![1]! * near(s, /away for ₹ ([\d,]+)/);
      // Oil diverted from the usual batches could be cheaper, so it is promised to others.
      expect(s.prompt.text).toContain('is promised to other buyers');
      expect(batch).toBe(near(s, /batch costs ₹ ([\d,]+) in grass/));
      // Not all of the second product is finished.
      const second = per[0]! > per[1]! ? 1 : 0;
      expect(v(s).part).toBeLessThan(rows[second]![1]! * near(s, /runs (\d+) batches/));
    });
    expect(first.size).toBe(2);
  });

  it('bricks: all three ways may be right', () => {
    const seen = new Set<string>();
    sweep(unit(3), (s) => {
      const t = /^Cost of \d+ months/;
      expect(line(s, t, /^Fixed/, 1) - line(s, t, /^Less/, 1)).toBe(v(s).work);
      expect(line(s, t, /^Fixed/, 2) + line(s, t, /^Guards/, 2) + line(s, t, /^Closing/, 2)).toBe(v(s).close);
      const slump = near(s, /slump to last (\d+)/);
      expect(slump > v(s).turn!).toBe(v(s).close! < v(s).work!);
      const end = near(s, /would pay ₹ ([\d,]+)/) - near(s, /paid ₹ ([\d,]+) for leaving/);
      const stay = v(s).hold! > end;
      expect(stay).toBe(v(s).need! < near(s, /should earn ₹ ([\d,]+)/));
      // The advice is the same with interest at 1% a month, worked month by month.
      const at = (m: number) => 1.01 ** -m;
      const run = (n: number, from: number) => Array.from({ length: n }, (_, i) => at(from + i + 1)).reduce((a, b) => a + b, 0);
      const single = near(s, /costs ₹ ([\d,]+) to close/) + near(s, /and ₹ ([\d,]+) to heat/) * at(slump);
      const shutMonth = (v(s).close! - near(s, /costs ₹ ([\d,]+) to close/) - near(s, /and ₹ ([\d,]+) to heat/)) / slump;
      const least = Math.min((v(s).work! / slump) * run(slump, 0), shutMonth * run(slump, 0) + single);
      const now = near(s, /should earn ₹ ([\d,]+)/) * run(near(s, /runs for (\d+) months after/), slump) - least;
      expect(now > end).toBe(stay);
      seen.add(!stay ? 'good' : v(s).work! < v(s).close! ? 'work' : 'wait');
      expect(text(s)).toContain(stay ? 'The owner should hold on' : 'The owner should close for good.');
    });
    expect([...seen].sort()).toEqual(['good', 'wait', 'work']);
  });

  it('farm: the land is used up, contracts are kept, and the pump may or may not pay', () => {
    const pump = new Set<string>();
    sweep(unit(4), (s) => {
      const plan = s.answer.flatMap((a) => a.tables ?? [])[0]!.rows;
      const crops = s.prompt.tables![0]!.rows;
      const [wet, dry] = [near(s, /has ([\d,]+) acres of wet/), near(s, /and ([\d,]+) acres of dry/)];
      expect([1, 2].map((c) => plan.slice(0, 4).reduce((t, r) => t + num(r[c]), 0))).toEqual([wet, dry]);
      expect([3, 4].map((c) => crops.reduce((t, r) => t + num(r[c]), 0))).toEqual([wet, dry]);
      crops.forEach((r, i) => expect(num(plan[i]![1]) + num(plan[i]![2])).toBeGreaterThanOrEqual(num(r[2])));
      expect(plan.slice(0, 4).reduce((t, r) => t + num(r[3]), 0)).toBe(v(s).max);
      pump.add(/profit \*\*(rises|falls)/.exec(text(s))![1]!);
      expect(text(s)).toContain(`**${inr(v(s).promise!)}**`);
    });
    expect(pump.size).toBe(2);
  });
});
