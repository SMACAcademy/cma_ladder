import { describe, expect, it } from 'vitest';
import { units } from '@/desk/P09/T16';
import type { DeskSheet } from '@/desk/types';
import { deskSuite } from './desk.suite';
import { sweep, values } from './C22.kit';

deskSuite(units, { theory: ['T16.d4'], noAccounts: units.map((u) => u.id) });
const unit = (n: number) => units[n - 1]!;
const plain = (s: string) => Number(s.replace(/[₹,%*\s]/g, ''));
const given = (s: DeskSheet) => s.prompt.tables![0]!.rows.map(([id, ...x]) => ({ id: id!, x: x.map(Number) }));
const tableOf = (s: DeskSheet, cap: RegExp) => s.answer.flatMap((p) => p.tables ?? []).find((t) => cap.test(t.caption ?? ''))!.rows;

describe('worked by hand from the printed figures', () => {
  it('boxes for hours and days do not carry the label “units” on the screen', () => {
    for (const u of units) sweep(u, (s) => { for (const c of s.checkpoints) expect(c.unit, `${u.id} ${c.id}`).not.toBe('units'); });
  });

  it.each([[1, 2], [2, 3]])('unit %i: the table of times can be walked, and no neighbours can be exchanged for a shorter total', (n, machines) => sweep(unit(n), (s) => {
    const times = new Map(given(s).map((r) => [r.id, r.x]));
    const printed = tableOf(s, /^Order [A-F]/);
    // Three machines share a cell for in and out, so that the table fits a phone.
    for (const r of printed) expect(r.length).toBeLessThanOrEqual(6);
    const rows = machines === 3 ? printed.map((r) => r.flatMap((x) => x.split(' – '))) : printed;
    expect(rows.map((r) => r[0]).sort()).toEqual([...times.keys()]);
    const waits = Array.from({ length: machines - 1 }, () => 0);
    rows.forEach((r, i) => {
      for (let m = 0; m < machines; m++) {
        const [start, end] = [Number(r[1 + 2 * m]), Number(r[2 + 2 * m])];
        expect(end - start).toBe(times.get(r[0]!)![m]);
        const arrives = m === 0 ? 0 : Number(r[2 * m]);
        const free = i === 0 ? 0 : Number(rows[i - 1]![2 + 2 * m]);
        expect(start).toBe(Math.max(arrives, free));
        if (m > 0) { expect(Number(r[2 * machines + m])).toBe(start - free); waits[m - 1] = waits[m - 1]! + start - free; }
      }
    });
    const c = values(s);
    expect(c.elapsed).toBe(Number(rows.at(-1)![2 * machines]));
    const last = Number(rows.at(-1)![2]);
    expect(c.idle1).toBe(c.elapsed! - last);
    // Waits before each job, and for a middle machine the time after its last job.
    expect(c.idle2).toBe(waits[0]! + c.elapsed! - Number(rows.at(-1)![4]));
    if (machines === 3) expect(c.idle3).toBe(waits[1]);
    const total = (ids: string[]) => { const f = [0, 0, 0]; for (const id of ids) { let t = 0; times.get(id)!.forEach((x, m) => { t = Math.max(t, f[m]!) + x; f[m] = t; }); } return Math.max(...f); };
    const ids = rows.map((r) => r[0]!);
    for (let i = 0; i < ids.length; i++) for (let j = i + 1; j < ids.length; j++) { const other = [...ids]; [other[i], other[j]] = [ids[j]!, ids[i]!]; expect(total(other)).toBeGreaterThanOrEqual(c.elapsed!); }
  }));

  it('two rules: columns add up, each order follows its rule, and the cheaper plan is named', () => {
    const [chosen, seen] = [new Set<string>(), new Set<string>()];
    sweep(unit(3), (s) => {
      const c = values(s);
      const [stay, late] = [...s.prompt.text.matchAll(/₹ ([\d,]+)/g)].map((m) => plain(m[1]!));
      const captions = s.answer.flatMap((p) => p.tables ?? []).map((t) => t.caption!);
      expect(captions).toHaveLength(2);
      captions.forEach((x) => seen.add(x.split(':')[0]!));
      captions.forEach((cap, k) => {
        const rows = s.answer.flatMap((p) => p.tables ?? [])[k]!.rows;
        const jobs = rows.slice(0, -1).map((r) => r.slice(1).map((x) => (x === 'Nil' ? 0 : Number(x))));
        let day = 0;
        let [flow, delay] = [0, 0];
        for (const [work, end, due, over] of jobs) { day += work!; expect(end).toBe(day); expect(over).toBe(end! > due! ? end! - due! : 0); flow += end!; delay += over!; }
        const key = jobs.map(([work, , due]) => (cap.startsWith('Shortest') ? work! : cap.startsWith('Earliest') ? due! : cap.startsWith('Lowest') ? due! / work! : due! - work!));
        expect(key).toEqual([...key].sort((a, b) => a - b));
        expect([flow, delay]).toEqual([c[`flow${k + 1}`], c[`late${k + 1}`]]);
        expect(c[`cost${k + 1}`]).toBe(flow * stay! + delay * late!);
      });
      const pick = /work by the rule “(.*?)”/.exec(s.answer[2]!.text)![1]!;
      expect(captions[c.cost1! < c.cost2! ? 0 : 1]!.toLowerCase().startsWith(pick)).toBe(true);
      chosen.add(pick);
    });
    expect(chosen.size).toBeGreaterThan(2);
    expect([...seen].sort()).toEqual(['Earliest due date', 'Least slack', 'Lowest critical ratio', 'Shortest work first']);
  });

  it('theory: every second question comes up', () => {
    const asks = new Set<string>();
    sweep(unit(4), (s) => asks.add(s.prompt.text.split('\n').at(-1)!));
    expect(asks.size).toBe(3);
  });
});
