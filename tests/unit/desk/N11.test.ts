import { describe, expect, it } from 'vitest';
import { units } from '@/desk/P16/N11';
import type { DeskSheet } from '@/desk/types';
import { sweep, values } from './C22.kit';
import { deskSuite } from './desk.suite';

deskSuite(units, { noAccounts: units.map((u) => u.id) });

const unit = (n: number) => units[n - 1]!;
const num = (s: string) => Number(s.replace(/[₹%,*\s]/g, '').replace('−', '-'));
const all = (s: DeskSheet) => s.answer.map((p) => p.text).join('\n');
const tables = (s: DeskSheet) => [...(s.prompt.tables ?? []), ...s.answer.flatMap((p) => p.tables ?? [])];
const rupees = (t: string) => [...t.matchAll(/₹ ([\d,]+)/g)].map((m) => num(m[1]!));
const find = (t: string, r: RegExp) => num(r.exec(t)![1]!);

/** Area of the normal curve up to z by strips, and not by the engine; good to four places. */
const grid: number[] = [];
{ let a = 0; for (let i = 0; i <= 1600; i++) { grid.push(a); for (let k = 0; k < 10; k++) a += (Math.exp(-((-8 + (i + (k + 0.5) / 10) / 100) ** 2) / 2) * 0.001) / Math.sqrt(2 * Math.PI); } }
const below = (z: number) => grid[Math.max(0, Math.min(1600, Math.round(z * 100) + 800))]!;

interface Act { id: string; after: string[]; m: number; v: number }
const acts = (s: DeskSheet): Act[] => s.prompt.tables![0]!.rows.map(([id, after, o, m, p]) => ({ id: id!, after: after === 'None' ? [] : after!.split(', '), m: (Number(o) + 4 * Number(m) + Number(p)) / 6, v: ((Number(p) - Number(o)) / 6) ** 2 }));
/** All paths by walking forward, longest first. */
function paths(xs: readonly Act[]): { ids: string; m: number; v: number }[] {
  const out: { ids: string; m: number; v: number }[] = [];
  const grow = (a: Act, ids: string, m: number, v: number): void => {
    const next = xs.filter((x) => x.after.includes(a.id));
    const now = { ids: ids + a.id, m: m + a.m, v: v + a.v };
    if (next.length === 0) out.push(now);
    next.forEach((x) => grow(x, now.ids, now.m, now.v));
  };
  xs.filter((x) => x.after.length === 0).forEach((x) => grow(x, '', 0, 0));
  return out.sort((a, b) => b.m - a.m);
}
const near = (percent: number, chance: number) => expect(Math.abs(percent - 100 * chance)).toBeLessThan(1);

describe('worked by hand from the printed figures', () => {
  it('no table is wider than seven columns, one week is a week, and each question says which paths count', () => {
    for (const u of units) sweep(u, (s) => {
      for (const t of tables(s)) expect(t.head.length, u.id).toBeLessThanOrEqual(7);
      expect(JSON.stringify(s)).not.toMatch(/(?<![\d.,])1 weeks\b/);
      expect(s.conventions.join(' ')).toMatch(/critical path (alone|and its variance)|Only the critical path|only path/);
      for (const j of s.prompt.tables![0]!.rows) expect(Number(j[2]), u.id).toBeGreaterThanOrEqual(1);
      expect(all(s)).not.toMatch(/NaN|undefined/);
    });
  });

  it('three dates: paths without a common activity, chances multiplied, and the date with the most left', () => {
    const picks = new Map<number, number>();
    sweep(unit(1), (s) => {
      const c = values(s);
      const [a, b, d] = paths(acts(s)) as [ReturnType<typeof paths>[number], ReturnType<typeof paths>[number], ReturnType<typeof paths>[number]];
      expect(new Set(a.ids + b.ids + d.ids).size).toBe((a.ids + b.ids + d.ids).length);
      const offers = [...s.prompt.text.matchAll(/- within (\d+) weeks: ₹ ([\d,]+)/g)].map((m) => [Number(m[1]), num(m[2]!)] as const);
      const fine = find(s.prompt.text, /fixed penalty of ₹ ([\d,]+)/);
      const p = offers.map(([w]) => [a, b, d].map((x) => below((w - x.m) / Math.sqrt(x.v))));
      near(c.one!, p[0]![0]!);
      near(c.both!, p[0]![0]! * p[0]![1]!);
      // The third path changes nothing, and the second one is the greater danger.
      expect(p[0]![2]!).toBeGreaterThan(0.9999);
      expect(p[0]![1]!).toBeLessThan(p[0]![0]!);
      const left = offers.map(([, price], i) => price - fine * (1 - p[i]![0]! * p[i]![1]!));
      const best = left.indexOf(Math.max(...left));
      expect(Math.abs(c.best! - left[best]!)).toBeLessThan(fine * 0.006);
      expect(all(s)).toContain(`choose **${offers[best]![0]} weeks**`);
      picks.set(best, (picks.get(best) ?? 0) + 1);
    });
    const n = [...picks.values()].reduce((x, y) => x + y, 0);
    expect(picks.size).toBe(3);
    for (const k of picks.values()) expect(k / n).toBeLessThan(0.65);
  });

  it('bid: the safe price leaves 5% of risk, and the better expected profit is advised', () => {
    const picks = new Set<string>();
    sweep(unit(2), (s) => {
      const c = values(s);
      const [w] = paths(acts(s));
      const [fixed, weekly, low] = rupees(s.prompt.text) as [number, number, number];
      const win = find(s.prompt.text, /chance of (\d+)%, as/) / 100;
      expect(below(((c.high! - fixed) / weekly - w!.m) / Math.sqrt(w!.v))).toBeCloseTo(0.95, 2);
      near(c.chance!, below(((low - fixed) / weekly - w!.m) / Math.sqrt(w!.v)));
      const mean = fixed + weekly * w!.m;
      const [atLow, atHigh] = [low - mean, (c.high! - mean) * win];
      expect(c.exp).toBe(Math.round(atHigh));
      expect(atHigh).toBeGreaterThan(0);
      const advice = find(all(s), /Ask \*\*₹ ([\d,]+)\*\*/);
      expect(advice).toBe(atLow > atHigh ? low : c.high);
      picks.add(atLow > atHigh ? 'low' : atLow < 0 ? 'loss' : 'high');
    });
    expect([...picks].sort()).toEqual(['high', 'loss', 'low']);
  });

  it('help: the four plans, each recommended at times, and certainty that harms when the date is early', () => {
    const picks = new Map<string, number>();
    sweep(unit(3), (s) => {
      const c = values(s);
      const [a, b] = paths(acts(s)) as [ReturnType<typeof paths>[number], ReturnType<typeof paths>[number]];
      const vc = acts(s).find((x) => x.id === 'C')!.v;
      const [fine, team, contract] = rupees(s.prompt.text) as [number, number, number];
      const date = find(s.prompt.text, /within \*\*(\d+) weeks/);
      const cut = find(s.prompt.text, /become (\d+) weeks? shorter/);
      expect(a.ids).toBe('ABCD');
      expect(b.m).toBeLessThanOrEqual(a.m - cut - 6);
      const chance = [[0, 0], [cut, 0], [0, vc], [cut, vc]].map(([t, v]) => below((date - a.m + t!) / Math.sqrt(a.v - v!)));
      near(c.none!, chance[0]!);
      near(c.both!, chance[3]!);
      const total = chance.map((p, i) => fine * (1 - p) + [0, team, contract, team + contract][i]!);
      const best = total.indexOf(Math.min(...total));
      expect(Math.abs(total[best]! - c.best!)).toBeLessThan(fine * 0.003);
      const said = ['Accept neither offer.', 'Accept the second team only.', 'Accept the fixed contract only.', 'Accept both offers.'][best]!;
      expect(all(s)).toContain(`**${said}**`);
      expect(/does harm/.test(all(s))).toBe(chance[2]! < chance[0]!);
      picks.set(said, (picks.get(said) ?? 0) + 1);
    });
    expect(picks.size).toBe(4);
    for (const k of picks.values()) expect(k / [...picks.values()].reduce((x, y) => x + y, 0)).toBeLessThan(0.5);
  });

  it('review: the end and the chance as seen today, and the later date weighed', () => {
    const seen = { accept: 0, not: 0, changed: 0, same: 0 };
    sweep(unit(4), (s) => {
      const c = values(s);
      const xs = acts(s);
      const t = s.prompt.text;
      const start = paths(xs)[0]!;
      const [a, b] = [find(t, /A took (\d+)/), find(t, /B took (\d+)/)];
      expect(find(t, /week (\d+)\*\*/)).toBe(a + b);
      const [o, m, p] = [find(t, /needs (\d+)/), find(t, /best, (\d+)/), find(t, /and (\d+) at worst/)];
      // The same network with real times for A and B, and D as the weeks since A plus the rest.
      const real: Record<string, [number, number]> = { A: [a, 0], B: [b, 0], D: [b + (o + 4 * m + p) / 6, ((p - o) / 6) ** 2] };
      const now = paths(xs.map((x) => (real[x.id] ? { ...x, m: real[x.id]![0], v: real[x.id]![1] } : x)));
      expect([c.start, c.end]).toEqual([start.m, now[0]!.m]);
      const [date, more] = [find(t, /within \*\*(\d+) weeks/), find(t, /move the date by (\d+)/)];
      const [fine, fee] = rupees(t) as [number, number];
      const by = (d: number, x: { m: number; v: number }) => below((d - x.m) / Math.sqrt(x.v));
      near(c.was!, by(date, start));
      near(c.now!, by(date, now[0]!));
      expect(by(c.promise!, now[0]!)).toBeGreaterThanOrEqual(0.949);
      expect(by(c.promise! - 1, now[0]!)).toBeLessThan(0.951);
      // The other way is less of a danger, so that the critical path may stand for the whole.
      expect(by(date, now[1]!)).toBeGreaterThanOrEqual(by(date, now[0]!) - 0.004);
      expect(Math.abs(c.saved! - fine * (by(date + more, now[0]!) - by(date, now[0]!)))).toBeLessThan(fine * 0.006);
      const yes = c.saved! > fee;
      expect(all(s)).toContain(yes ? 'should **accept**' : 'should **not accept**');
      seen[yes ? 'accept' : 'not'] += 1;
      const moved = start.ids !== now[0]!.ids;
      const [was, is] = [Math.sqrt(start.v), Math.sqrt(now[0]!.v)];
      expect(all(s)).toContain(Math.abs(was - is) < 0.005 ? 'as before' : is < was ? 'The spread has fallen' : 'The spread has risen');
      expect(all(s).includes('The critical path has changed')).toBe(moved);
      seen[moved ? 'changed' : 'same'] += 1;
    });
    for (const k of Object.values(seen)) expect(k).toBeGreaterThan(30);
  });
});
