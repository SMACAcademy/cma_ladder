import { describe, expect, it } from 'vitest';
import type { deskSheet } from '@/desk/desk';
import { units } from '@/desk/P16/K04';
import { deskSuite } from './desk.suite';
import { sweep, values } from './C22.kit';

deskSuite(units, { theory: ['K04.d3'], noAccounts: units.map((u) => u.id) });
const unit = (n: number) => units[n - 1]!;
type Sheet = ReturnType<typeof deskSheet>;
const num = (x: string | undefined) => Number((x ?? '').replace(/[^\d.]/g, ''));
const all = (s: Sheet) => s.answer.map((p) => p.text).join('\n');
const g = (s: Sheet, re: RegExp) => num(re.exec(s.prompt.text)?.[1]);
const cells = (s: Sheet) => s.prompt.tables![0]!.rows.map((r) => r.map((x) => num(x)));

describe('K04 written units', () => {
  it('belong to Paper 16, one of them a whole question', () => {
    expect(units.map((u) => u.marks)).toEqual([14, 7, 7]);
    for (const u of units) expect(u.paperId).toBe('P16');
  });

  it('a process: rounds added one by one, and more people free than posts, so that the head promises too much', () => {
    const seen = new Set<string>();
    sweep(unit(1), (s) => {
      const v = values(s);
      const minutes = cells(s).reduce((t, r) => t + r[3]!, 0);
      const back = g(s, /worked on, (\d+)% come/) / 100;
      let [hours, left] = [0, (g(s, /handles ([\d,]+) /) * minutes) / 60];
      while (left > 1e-9) {
        hours += left;
        left *= back;
      }
      expect(v.hours).toBeCloseTo(hours, 3);
      const freeB = Math.floor((v.hours! - v.hoursB!) / 1800 + 1e-9);
      expect(v.free).toBeCloseTo(v.hours! - v.hoursB!, 6);
      const posts = g(s, /departments, (\d+) posts/);
      expect(freeB).toBeGreaterThan(posts);
      const pay = 1800 * g(s, /hour of work costs ₹ ([\d,]+)/);
      expect(g(s, /we save ₹ ([\d,]+) a year/)).toBe(freeB * pay);
      expect(all(s)).toContain(`The other ${freeB - posts} are still paid`);
      // The plan with more cash is recommended. Where it is the faster computers, the posts named are the fewest that turn the choice.
      expect(all(s).includes('**Plan B.** It brings')).toBe(v.cashB! > v.cashA!);
      expect(all(s).includes('**Plan A, on these figures.**')).toBe(v.cashA! > v.cashB!);
      const further = /With (\d+) more posts?, plan B would be ahead/.exec(all(s));
      expect(further === null).toBe(v.cashB! > v.cashA!);
      if (further) {
        const extra = num(further[1]);
        expect(extra).toBeLessThan(freeB - posts);
        expect(v.cashB! + extra * pay).toBeGreaterThan(v.cashA!);
        expect(v.cashB! + (extra - 1) * pay).toBeLessThan(v.cashA!);
      }
      // The new work fits into the time of those who are free and not placed.
      expect(g(s, /expects ([\d,]+) more/) * (v.hoursB! / g(s, /handles ([\d,]+) /))).toBeLessThan((freeB - posts) * 1800);
      seen.add(further ? 'plan A' : all(s).includes('Even without a single new') ? 'B, safe' : 'B, by the estimate');
    });
    expect(seen.size).toBe(3);
  });

  it('the shelf: the best level moves up when stock gets cheaper, and the offer is right in some cases only', () => {
    const seen = new Set<boolean>();
    sweep(unit(2), (s) => {
      const v = values(s);
      const lost = g(s, /and (\d+)% buy elsewhere/) / 100;
      const [h, c, keep] = [g(s, /for a year costs ₹ ([\d,]+)/), g(s, /contribution is ₹ ([\d,]+)/), 1 - g(s, /with (\d+)% less stock/) / 100];
      const now = cells(s).map((r) => r[1]! * h + r[2]! * lost * c);
      const weekly = cells(s).map((r) => r[1]! * keep * h + r[2]! * lost * c);
      const [i, j] = [now.indexOf(Math.min(...now)), weekly.indexOf(Math.min(...weekly))];
      expect(j).toBeGreaterThan(i);
      expect([v.today, v.often]).toEqual([expect.closeTo(now[i]!, 2), expect.closeTo(weekly[j]!, 2)]);
      expect(all(s)).toContain(`**Today:** level ${i + 1},`);
      const net = now[i]! - weekly[j]! - v.price!;
      expect(v.net).toBeCloseTo(Math.abs(net), 2);
      expect(all(s).includes('do not accept')).toBe(net < 0);
      seen.add(net > 0);
      // With the higher price taken off each sale, the same level stays the best, so no better plan is left open.
      const dearer = g(s, /for ₹ ([\d,]+) more/);
      const paid = cells(s).map((r, k) => weekly[k]! + (g(s, /ask for ([\d,]+) /) - r[2]! * lost) * dearer);
      expect(paid.indexOf(Math.min(...paid))).toBe(j);
      // The remark on the room fits the figures.
      const top = (now[i]! - weekly[j]!) / v.sold!;
      expect(all(s).includes('would pay even at twice this price')).toBe(top >= 2 * dearer);
      expect(all(s).includes('could soon use it up')).toBe(net > 0 && top < 2 * dearer);
    });
    expect(seen.size).toBe(2);
  });

  it('four troubles: two for the way of working and two for the chain, in three cases', () => {
    const starts = new Set<string>();
    sweep(unit(3), (s) => {
      expect([...all(s).matchAll(/\([iv]+\) \*\*[^*]+\.\*\* /g)]).toHaveLength(4);
      starts.add(s.prompt.text.slice(0, 25));
    });
    expect(starts.size).toBe(3);
  });
});
