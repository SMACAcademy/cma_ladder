import { describe, expect, it } from 'vitest';
import { deskSheet } from '@/desk/desk';
import { units } from '@/desk/P09/T24';
import type { DeskSheet } from '@/desk/types';
import { change, length, spare, starts, type Work } from '../content/T24.kit';
import { cells, line, sweep, values } from './C22.kit';
import { deskSuite } from './desk.suite';

deskSuite(units, { theory: [], noAccounts: units.map((u) => u.id) });
const unit = (n: number) => units[n - 1]!;
const all = (s: DeskSheet) => s.answer.map((a) => a.text).join('\n');
const works = (s: DeskSheet): Work[] => s.prompt.tables![0]!.rows.map((r) => ({ id: r[0]!, before: r[1] === 'None' ? [] : r[1]!.split(', '), time: Number(r[2]) }));

describe('answers hold together over many seeds', () => {
  it('paths: the table of times is right for every activity', () => sweep(unit(1), (s) => {
    const ws = works(s);
    const early = starts(ws);
    for (const w of ws) {
      const row = [1, 2, 3, 4, 5].map((c) => line(s, /^Times of/, new RegExp(`^${w.id}$`), c));
      expect(row).toEqual([w.time, early[w.id]!, early[w.id]! + w.time, early[w.id]! + spare(ws, w.id), early[w.id]! + spare(ws, w.id) + w.time]);
    }
    const [, id, late] = /Activity ([A-J]) is in fact (\d+)/.exec(s.prompt.text)!;
    expect(values(s).end).toBe(length(change(ws, id!, Number(late))));
    expect(s.answer[0]!.tables![0]!.rows.filter((r) => r[2]!.startsWith('**'))).toHaveLength(1);
  }));

  it('events: each earliest and latest time follows from its neighbours, and the dummy binds now and then', () => {
    let binds = 0;
    sweep(unit(2), (s) => {
      const arrows = s.prompt.tables![0]!.rows.map((r) => ({ ends: r[0]!.split(' ')[0]!.split('–'), dummy: r[0]!.includes('dummy'), time: Number(r[1]) }));
      const at = (e: string, c: number) => line(s, /^Earliest and latest/, new RegExp(`^${e}$`), c);
      for (const e of new Set(arrows.flatMap((a) => a.ends))) {
        const [into, out] = [arrows.filter((a) => a.ends[1] === e), arrows.filter((a) => a.ends[0] === e)];
        if (into.length > 0) expect(at(e, 2)).toBe(Math.max(...into.map((a) => at(a.ends[0]!, 2) + a.time)));
        if (out.length > 0) expect(at(e, 4)).toBe(Math.min(...out.map((a) => at(a.ends[1]!, 4) - a.time)));
        else expect(at(e, 4)).toBe(at(e, 2));
      }
      const dummy = arrows.find((a) => a.dummy)!;
      if (at(dummy.ends[0]!, 2) === at(dummy.ends[1]!, 2)) binds += 1;
      expect(all(s)).toMatch(/It tells that [\d–, and]+ must wait/);
    });
    expect(binds).toBeGreaterThan(30);
    expect(binds).toBeLessThan(170);
  });

  it('review: finished work was possible, and the cure helps less than it saves', () => sweep(unit(3), (s) => {
    const ws = works(s);
    const [, today] = /After (\d+)/.exec(s.prompt.text)!;
    const done = /work\. ([A-J, and]+) are finished/.exec(s.prompt.text)![1]!.match(/[A-J]/g)!;
    for (const w of ws.filter((x) => done.includes(x.id))) {
      expect(starts(ws)[w.id]! + w.time).toBeLessThan(Number(today));
      for (const b of w.before) expect(done).toContain(b);
    }
    const v = values(s);
    expect(v.cure!).toBeLessThan(v.end!);
    expect(v.cure!).toBeGreaterThan(v.plan!);
    expect(v.end! - v.cure!).toBeLessThan(Number(/by (\d+) (?:days|weeks)\. When would/.exec(s.prompt.text)![1]));
  }));

  it('from a list to a network: the arrows printed say just what the list says, with no dummy too many', () => {
    const counts = new Set<number>();
    sweep(unit(4), (s) => {
      const ws = works(s);
      const arrows = s.answer[0]!.tables![0]!.rows.map((r) => ({ id: r[0]!, from: Number(r[1]), to: Number(r[2]), dummy: r[0]!.includes('dashed') }));
      const waits = (list: typeof arrows, e: number): string[] => list.filter((a) => a.to === e).flatMap((a) => (a.dummy ? waits(list, a.from) : [a.id]));
      const right = (list: typeof arrows) => ws.every((w) => [...new Set(waits(list, list.find((a) => a.id === w.id)!.from))].sort().join() === w.before.join());
      expect(right(arrows)).toBe(true);
      expect(arrows.every((a) => a.from < a.to)).toBe(true);
      expect(new Set(arrows.map((a) => `${a.from}-${a.to}`)).size).toBe(arrows.length);
      const events = [...new Set(arrows.flatMap((a) => [a.from, a.to]))];
      expect(events.filter((e) => !arrows.some((a) => a.to === e))).toEqual([1]);
      expect(events.filter((e) => !arrows.some((a) => a.from === e))).toEqual([Math.max(...events)]);
      const dummies = arrows.filter((a) => a.dummy);
      for (const d of dummies) expect(right(arrows.filter((a) => a !== d))).toBe(false);
      const v = values(s);
      expect(v.dummies).toBe(dummies.length);
      counts.add(dummies.length);
      const [, m, x] = /can activity ([A-J]) start at the earliest, and when must activity ([A-J])/.exec(s.prompt.text)!;
      expect(v.early).toBe(starts(ws)[m!]);
      expect(v.length).toBe(length(ws));
      expect([v.spare, v.late]).toEqual([spare(ws, x!), starts(ws)[x!]! + spare(ws, x!)]);
      expect(v.boxes).toBe(ws.reduce((n, w) => n + w.before.length, 0));
    });
    expect([...counts].sort()).toEqual([1, 2]);
  });
});

describe('worked by hand from the printed figures', () => {
  it('from a list to a network', () => {
    const s = deskSheet(unit(4), 7);
    expect(cells(s)).toEqual(['None | 7', 'A | 4', 'A | 12', 'B | 7', 'B, C | 8', 'D | 4', 'E | 9']);
    // A-C-E-G 7 + 12 + 8 + 9 = 36, A-B-E-G 28, A-B-D-F 22. E waits for C, over at 19. B: 36 − 9 − 8 − 4 = 15, possible from 7.
    expect(values(s)).toEqual({ dummies: 1, early: 19, length: 36, late: 15, spare: 8, boxes: 7 });
  });

  it('paths', () => {
    const s = deskSheet(unit(1), 11);
    expect(cells(s)).toEqual(['None | 7', 'None | 3', 'None | 5', 'A | 9', 'B | 6', 'C | 8', 'D, E | 7', 'F, G | 6']);
    expect(s.prompt.text).toMatch(/Activity E is in fact 9 days late/);
    // A-D-G-H 29, B-E-G-H 22, C-F-H 19. E ends at 9, and G must start at 16. Nine days late: 22 + 9 = 31.
    expect(values(s)).toEqual({ length: 29, early: 9, late: 16, spare: 7, end: 31 });
  });

  it('events', () => {
    const s = deskSheet(unit(2), 11);
    expect(s.prompt.tables![0]!.rows.map((r) => r.join(' '))).toEqual(['1–2 13', '1–3 11', '2–3 (dummy) 0', '2–4 6', '3–5 3', '4–6 12', '5–6 3', '6–7 4']);
    expect(s.prompt.text).toMatch(/project 43 weeks after .* activity 5–6 start/);
    // Event 3: max(11, 13). 13 + 6 + 12 + 4 = 35. Event 5: 35 − 4 − 3 = 28, reached at 16. 43 − 4 − 3 = 36.
    expect(values(s)).toEqual({ merge: 13, length: 35, late: 28, spare: 12, start: 36 });
  });

  it('review', () => {
    const s = deskSheet(unit(3), 11);
    expect(cells(s)).toEqual(['None | 12', 'A | 11', 'A | 3', 'B | 5', 'C | 4', 'C | 3', 'D, E | 10', 'F | 3']);
    expect(s.prompt.text).toMatch(/After 28 days .* A and B are finished\. C is under way and will take 3 days more/);
    expect(s.prompt.text).toMatch(/activity E by 3 days/);
    // Plan 12 + 11 + 5 + 10 = 38. Left: C-E-G 3 + 4 + 10 = 17, D-G 15, C-F-H 9. With E at 1: 14, so D-G decides: 28 + 15.
    expect(values(s)).toEqual({ plan: 38, left: 17, end: 45, late: 7, cure: 43 });
  });
});
