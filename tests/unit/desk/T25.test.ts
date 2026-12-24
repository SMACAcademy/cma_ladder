import { describe, expect, it } from 'vitest';
import { deskSheet } from '@/desk/desk';
import { units } from '@/desk/P09/T25';
import type { DeskSheet } from '@/desk/types';
import { change, length, spare, starts, type Work } from '../content/T24.kit';
import { plans, top, type Bar, type Fast } from '../content/T25.kit';
import { cells, line, sweep, values } from './C22.kit';
import { deskSuite } from './desk.suite';

deskSuite(units, { theory: [], noAccounts: units.map((u) => u.id) });
const unit = (k: number) => units[k - 1]!;
const num = (s: string) => Number(s.replace(/[^\d]/g, ''));
const rows = (s: DeskSheet) => s.prompt.tables![0]!.rows;
const waits = (x: string) => (x === 'None' ? [] : x.split(', '));
const crash = (s: DeskSheet): Fast[] => rows(s).map((r) => {
  const most = Number(r[2]) - Number(r[4]);
  return { id: r[0]!, before: waits(r[1]!), time: Number(r[2]), most, slope: most === 0 ? 0 : (num(r[5]!) - num(r[3]!)) / most };
});
const works = (s: DeskSheet): Work[] => rows(s).map((r) => ({ id: r[0]!, before: waits(r[1]!), time: Number(r[2]) }));
const arrows = (s: DeskSheet): Work[] => {
  const ends = rows(s).map((r) => r[0]!.split('–'));
  return rows(s).map((r, i) => ({ id: r[0]!, time: Number(r[1]), before: ends.filter((e) => e[1] === ends[i]![0]).map((e) => e.join('–')) }));
};

describe('answers hold together over many seeds', () => {
  it('floats: total float by trial for every activity, and the order of the three', () => sweep(unit(1), (s) => {
    const ws = arrows(s);
    const early = starts(ws);
    for (const w of ws) {
      const [total, free, alone] = [2, 3, 4].map((c) => line(s, /^Floats of/, new RegExp(`^${w.id}$`), c)) as [number, number, number];
      expect(total).toBe(spare(ws, w.id));
      const next = ws.filter((x) => x.before.includes(w.id)).map((x) => early[x.id]!);
      expect(free).toBe(Math.min(length(ws), ...next) - early[w.id]! - w.time);
      // The start event as late as it may be: later than its earliest time by the least float of what comes in.
      const slack = Math.min(...ws.filter((x) => x.id.split('–')[0] === w.id.split('–')[0]).map((x) => spare(ws, x.id)));
      expect(alone).toBe(Math.max(0, free - slack));
    }
    const [, id, late, next] = /Activity (\d+–\d+) is (\d+) .* mean for (\d+–\d+),/.exec(s.prompt.text)!;
    const now = change(ws, id!, Number(late));
    expect(length(now)).toBe(length(ws));
    expect(starts(now)[next!]).toBe(values(s).moved);
    expect(values(s).moved!).toBeGreaterThan(early[next!]!);
  }));

  it('crashing: every line of the table is the cheapest plan for its duration', () => sweep(unit(2), (s) => {
    const ws = crash(s);
    const best = plans(ws);
    const day = num(/Indirect costs are (₹ ?[\d,]+)/.exec(s.prompt.text)![1]!);
    const direct = rows(s).reduce((a, r) => a + num(r[3]!), 0);
    const table = s.answer.flatMap((a) => a.tables ?? []).find((t) => t.caption === 'Shortening the project')!;
    const totals = [...best].map(([d, c]) => direct + c + d * day);
    expect(table.rows).toHaveLength(best.size);
    for (const r of table.rows) expect(num(r[4]!)).toBe(direct + best.get(num(r[0]!))! + num(r[0]!) * day);
    const v = values(s);
    expect(v.least).toBe(Math.min(...totals));
    expect(v.short).toBe(Math.min(...best.keys()));
    expect(v.best!).toBeGreaterThan(v.short!);
  }));

  it('people: the daily need, before and after the move', () => sweep(unit(3), (s) => {
    const ws = works(s);
    const early = starts(ws);
    const bars: Bar[] = ws.map((w, i) => ({ id: w.id, time: w.time, start: early[w.id]!, need: Number(rows(s)[i]![3]) }));
    const own = num(/The firm has (\d+) workers/.exec(s.prompt.text)![1]!);
    const id = /activity ([A-J]) alone/.exec(s.prompt.text)![1]!;
    const v = values(s);
    const at = (start: number) => bars.map((b) => (b.id === id ? { ...b, start } : b));
    expect(top(bars)).toBe(v.peak);
    expect(top(at(v.start!))).toBeLessThanOrEqual(own);
    for (let d = early[id]!; d < v.start!; d += 1) expect(top(at(d))).toBeGreaterThan(own);
    expect(v.start! - early[id]!).toBeLessThanOrEqual(spare(ws, id));
    for (const w of ws.filter((x) => x.before.includes(id))) expect(v.start! + ws.find((x) => x.id === id)!.time).toBeLessThanOrEqual(early[w.id]!);
    const days = s.answer.flatMap((a) => a.tables ?? []).filter((t) => t.head[0] === 'Days');
    // Both tables of days hold the same worker-days as the activities.
    expect(days).toHaveLength(2);
    for (const [i, t] of days.entries()) {
      // Each row names exactly the activities under way, on every one of its days, and the rows follow each other to the end.
      let day = 0;
      for (const r of t.rows) {
        const [from, to] = r[0]!.match(/\d+/g)!.map(Number);
        expect(from).toBe(day + 1);
        for (day = from!; day <= (to ?? from!); day += 1) {
          const on = (i === 0 ? bars : at(v.start!)).filter((b) => b.start < day && day <= b.start + b.time);
          expect(r[1], `day ${day}`).toBe(on.map((b) => `${b.id} ${b.need}`).join(' + '));
          expect(Number(r[2])).toBe(on.reduce((a, b) => a + b.need, 0));
        }
        day -= 1;
      }
      expect(day).toBe(length(ws));
      const work = t.rows.reduce((a, r) => { const [from, to] = r[0]!.match(/\d+/g)!.map(Number); return a + ((to ?? from!) - from! + 1) * Number(r[2]); }, 0);
      expect(work).toBe(bars.reduce((a, b) => a + b.time * b.need, 0));
    }
  }));
});

describe('worked by hand from the printed figures', () => {
  it('floats', () => {
    const s = deskSheet(unit(1), 5);
    expect(rows(s).map((r) => r.join(' '))).toEqual(['1–2 5', '2–3 3', '2–4 8', '3–5 8', '4–5 8', '4–6 13', '5–7 14', '6–7 14']);
    expect(s.prompt.text).toMatch(/Activity 3–5 is 7 weeks late.*mean for 5–7,/);
    // 5 + 8 + 13 + 14 = 40. Event 3 at 8, event 5 at 5 + 8 + 8 = 21 and at 40 − 14 = 26. 26 − 8 − 8, 21 − 8 − 8. 8 + 7 + 8 = 23.
    expect(values(s)).toEqual({ length: 40, total: 10, free: 5, rest: 5, moved: 23 });
  });

  it('crashing', () => {
    const s = deskSheet(unit(2), 5);
    expect(cells(s)).toEqual(['None | 4 | 11,500 | 3 | 12,600', 'None | 6 | 25,000 | 3 | 29,500', 'A | 7 | 13,500 | 4 | 18,900', 'B | 8 | 6,000 | 5 | 11,700', 'C, D | 11 | 13,000 | 9 | 13,600']);
    expect(s.prompt.text).toContain('Indirect costs are ₹ 1,150');
    // B-D-E 25 days. 69,000 + 28,750. E for two days at 300; B costs 1,500 and is not worth it. 69,000 + 600 + 26,450.
    // Shortest: E 9, D 5 and B 3 give 17; A-C-E can still go to 16.
    expect(values(s)).toEqual({ time: 25, normal: 97750, best: 23, extra: 600, least: 96050, short: 17 });
    expect(s.guide.reduce((a, g) => a + g.marks, 0)).toBe(14);
  });

  it('people', () => {
    const s = deskSheet(unit(3), 5);
    expect(cells(s)).toEqual(['None | 4 | 2', 'None | 5 | 8', 'None | 3 | 4', 'A | 5 | 2', 'B | 6 | 7', 'C | 6 | 6', 'D, E | 4 | 4', 'F, G | 7 | 2']);
    expect(s.prompt.text).toMatch(/has 14 workers .* for ₹ 1,050 each/);
    // Days 4 and 5: A, B, F = 16. Days 6 to 9: D, E, F = 15. Hired 2 × 2 + 4 × 1 = 8. With F from day 10: 7 + 6 = 13.
    expect(values(s)).toEqual({ length: 22, peak: 16, hired: 8, cost: 8400, start: 9, finish: 15 });
  });
});
