import { describe, expect, it } from 'vitest';
import { units } from '@/desk/P16/N12';
import type { DeskSheet } from '@/desk/types';
import { sweep, values } from './C22.kit';
import { deskSuite } from './desk.suite';

deskSuite(units, { noAccounts: units.map((u) => u.id) });

const unit = (n: number) => units[n - 1]!;
const num = (s: string) => (s === 'Nil' || s === 'Cannot be cut' ? 0 : Number(s.replace(/[₹%,*\s]/g, '')));
const all = (s: DeskSheet) => s.answer.map((p) => p.text).join('\n');
const tables = (s: DeskSheet) => [...(s.prompt.tables ?? []), ...s.answer.flatMap((p) => p.tables ?? [])];
const answerTable = (s: DeskSheet, head: string) => s.answer.flatMap((p) => p.tables ?? []).find((t) => t.head.includes(head))!;
const find = (s: DeskSheet, re: RegExp) => num(re.exec(s.prompt.text)![1]!);
const add = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0);

interface Act { id: string; after: string[]; time: number; most: number; slope: number }
/** Read with the columns of the printed table: either slopes, or normal and crash cost. */
function acts(s: DeskSheet): Act[] {
  const t = s.prompt.tables![0]!;
  const col = (r: readonly string[], h: string) => num(r[t.head.indexOf(h)]!);
  return t.rows.map((r) => {
    const time = num(r[2]!);
    const base = { id: r[0]!, after: r[1] === 'None' ? [] : r[1]!.split(', '), time };
    if (!t.head.includes('Crash cost')) return { ...base, most: time - num(r[3]!), slope: num(r[4]!) };
    const most = time - col(r, 'Crash time (days)');
    return { ...base, most, slope: most === 0 ? 0 : (col(r, 'Crash cost') - col(r, 'Normal cost')) / most };
  });
}
/** Latest finish, forwards through the list. */
function end(xs: readonly Act[], cut: Readonly<Record<string, number>> = {}): number {
  const done: Record<string, number> = {};
  for (const x of xs) done[x.id] = Math.max(0, ...x.after.map((a) => done[a]!)) + x.time - (cut[x.id] ?? 0);
  return Math.max(...Object.values(done));
}
/** Least extra cost for each length, from all plans. */
function byAllPlans(xs: readonly Act[]): Map<number, number> {
  const out = new Map<number, number>();
  const cut: Record<string, number> = {};
  const walk = (i: number, cost: number): void => {
    const x = xs[i];
    if (!x) { const d = end(xs, cut); if (cost < (out.get(d) ?? Infinity)) out.set(d, cost); return; }
    for (let k = 0; k <= x.most; k++) { cut[x.id] = k; walk(i + 1, cost + k * x.slope); }
    cut[x.id] = 0;
  };
  walk(0, 0);
  return out;
}
const leastFor = (xs: readonly Act[], day: number) => Math.min(...[...byAllPlans(xs)].filter(([d]) => d <= day).map(([, c]) => c));
const cutsIn = (text: string) => Object.fromEntries([...text.matchAll(/([A-F]) by (\d+)/g)].map((m) => [m[1]!, Number(m[2])]));
const spend = (xs: readonly Act[], cut: Readonly<Record<string, number>>) => add(xs.map((x) => { expect(cut[x.id] ?? 0).toBeLessThanOrEqual(x.most); return (cut[x.id] ?? 0) * x.slope; }));

describe('worked by hand from the printed figures', () => {
  it('no table is wider than seven columns, and one day is a day', () => {
    for (const u of units) sweep(u, (s) => {
      for (const t of tables(s)) expect(t.head.length, u.id).toBeLessThanOrEqual(7);
      expect(JSON.stringify(s)).not.toMatch(/(?<![\d.,])1 days\b/);
      expect(all(s)).not.toMatch(/NaN|undefined|Infinity/);
    });
  });

  it('lengths: the cheapest and the shortest by all plans, a listed plan that gives them, and the offer weighed', () => {
    const seen = { accept: 0, not: 0, early: 0, late: 0, shared: 0 };
    sweep(unit(1), (s) => {
      const c = values(s);
      const xs = acts(s);
      const [indirect, day, fine] = [find(s, /Indirect costs are ₹ ([\d,]+)/), find(s, /end of \*\*day (\d+)/), find(s, /penalty of ₹ ([\d,]+)/)];
      const direct = add(s.prompt.tables![0]!.rows.map((r) => num(r[3]!)));
      const cost = [...byAllPlans(xs)].map(([d, x]) => ({ d, t: direct + x + indirect * d + fine * Math.max(0, d - day) }));
      const low = Math.min(...cost.map((x) => x.t));
      const short = Math.min(...cost.map((x) => x.d));
      expect(cost.filter((x) => x.t === low).map((x) => x.d)).toEqual([c.best]);
      expect([c.time, c.least, c.short, c.gap]).toEqual([end(xs), low, short, cost.find((x) => x.d === short)!.t - low]);
      expect(end(xs, Object.fromEntries(xs.map((x) => [x.id, x.most])))).toBe(short);
      const cut = cutsIn(/Cut ([A-F] by .+?)\./.exec(all(s))![1]!);
      expect(end(xs, cut)).toBe(c.best);
      expect(direct + spend(xs, cut) + indirect * c.best! + fine * Math.max(0, c.best! - day)).toBe(low);
      // Each line of the table: total cost and cost of the day.
      const rows = answerTable(s, 'It brings').rows;
      for (const r of rows) expect(num(r[5]!)).toBe(cost.find((x) => x.d === num(r[0]!))!.t);
      rows.slice(1).forEach((r, i) => expect(num(rows[i]![5]!) - num(r[5]!)).toBe(num(r[4]!) - num(r[3]!)));
      if (rows.slice(1).some((r) => r[1]!.includes(';') && r[2]!.length === 1)) seen.shared += 1;
      const stuck = /On ([A-F –]+), every activity/.exec(all(s))![1]!.split(' – ');
      expect(add(stuck.map((id) => { const x = xs.find((y) => y.id === id)!; return x.time - x.most; }))).toBe(short);
      const offer = find(s, /offers ₹ ([\d,]+)/);
      expect(all(s)).toContain(offer > c.gap! ? 'should **accept**' : 'should **not accept**');
      seen[offer > c.gap! ? 'accept' : 'not'] += 1;
      seen[c.best! < day ? 'early' : 'late'] += 1;
    });
    for (const x of Object.values(seen)) expect(x).toBeGreaterThan(30);
  });

  it('backwards: the days taken back keep the length, the rest is the least cost, and the recommended orders give the lowest total', () => {
    const given = new Set<number>();
    sweep(unit(2), (s) => {
      const c = values(s);
      const xs = acts(s);
      const [direct, indirect] = [find(s, /activities cost ₹ ([\d,]+)/), find(s, /Indirect costs are ₹ ([\d,]+)/)];
      const full = Object.fromEntries(xs.map((x) => [x.id, x.most]));
      expect(c.now).toBe(end(xs, full));
      expect(c.all).toBe(direct + spend(xs, full) + indirect * c.now!);
      // Float: the longest delay that keeps the end.
      const text = all(s);
      for (const x of xs) {
        const float = Number(new RegExp(`- ${x.id}: (\\d+) days?`).exec(text)?.[1] ?? 0);
        expect(end(xs, { ...full, [x.id]: x.most - float })).toBe(c.now);
        expect(end(xs, { ...full, [x.id]: x.most - float - 1 })).toBe(c.now! + 1);
      }
      const left = { ...full };
      for (const r of answerTable(s, 'Days taken back').rows) { left[r[0]!]! -= num(r[3]!); expect(end(xs, left)).toBe(c.now); }
      expect(spend(xs, full) - spend(xs, left)).toBe(c.waste);
      expect(spend(xs, left)).toBe(leastFor(xs, c.now!));
      const cost = [...byAllPlans(xs)].map(([d, x]) => ({ d, t: direct + x + indirect * d })).sort((a, b) => a.t - b.t);
      expect([c.best, c.least]).toEqual([cost[0]!.d, cost[0]!.t]);
      const cut = cutsIn(/Order speed only for these activities: \*\*(.+?)\*\*/.exec(text)![1]!);
      expect(end(xs, cut)).toBe(c.best);
      expect(direct + spend(xs, cut) + indirect * c.best!).toBe(c.least);
      given.add(c.best! - c.now!);
    });
    expect(given.size).toBeGreaterThan(2);
  });

  it('a wrong plan: it is late, dearer than needed, and the worst of the three choices', () => {
    const seen = { plan: 0, normal: 0 };
    sweep(unit(3), (s) => {
      const c = values(s);
      const xs = acts(s);
      const [day, fine] = [find(s, /within \*\*(\d+) days/), find(s, /penalty of ₹ ([\d,]+)/)];
      const cut = cutsIn(/cheapest days: (.+?)\. Now/.exec(s.prompt.text)![1]!);
      // These are the cheapest days of the whole table.
      const list = xs.flatMap((x) => Array<number>(x.most).fill(x.slope)).sort((a, b) => a - b);
      const n = add(Object.values(cut));
      expect(n).toBe(end(xs) - day);
      expect(spend(xs, cut)).toBe(add(list.slice(0, n)));
      expect([c.real, c.spent, c.same, c.right]).toEqual([end(xs, cut), spend(xs, cut), leastFor(xs, end(xs, cut)), leastFor(xs, day)]);
      expect(c.real!).toBeGreaterThan(day);
      expect(c.spent!).toBeGreaterThan(c.same!);
      expect(c.spent! + fine).toBeGreaterThan(Math.max(fine, c.right!));
      expect(c.waste).toBe(c.spent! - c.same!);
      expect(c.gap).toBe(Math.abs(fine - c.right!));
      // Work named as never critical: a day less on it changes nothing at the least cost for this length.
      const idle = /critical path\. ([A-F, and]+) (?:does|do) not lie on it/.exec(all(s))![1]!.match(/[A-F]/g)!;
      expect(leastFor(xs.map((x) => (idle.includes(x.id) ? { ...x, most: 0 } : x)), c.real!)).toBe(c.same);
      expect(all(s)).toContain(c.right! < fine ? 'Choose the **plan of part (d)**' : 'Stay at **normal speed**');
      seen[c.right! < fine ? 'plan' : 'normal'] += 1;
      expect(add(answerTable(s, 'Cost of the day (₹)').rows.map((r) => num(r[3]!)))).toBe(c.right);
    });
    for (const x of Object.values(seen)) expect(x).toBeGreaterThan(40);
  });

  it('bonus: both ways to the date by all plans, and the best of three choices', () => {
    const seen = new Map<string, number>();
    sweep(unit(4), (s) => {
      const c = values(s);
      const xs = acts(s);
      const id = /For \*\*([A-F])\*\*/.exec(s.prompt.text)![1]!;
      const quick = xs.map((x) => (x.id === id ? { ...x, time: find(s, /does it in (\d+)/), most: 0 } : x));
      const [bonus, day, hire] = [find(s, /bonus of ₹ ([\d,]+)/), find(s, /within \*\*(\d+)/), find(s, /lump sum of ₹ ([\d,]+)/)];
      expect([c.normal, c.alone, c.plain, c.mixed]).toEqual([end(xs), end(quick), leastFor(xs, day), leastFor(quick, day)]);
      expect(c.limit).toBe(c.plain! - c.mixed!);
      expect(c.low).toBe(Math.min(c.plain!, c.mixed! + hire));
      expect(c.normal! - c.alone!).toBeLessThan(find(s, /win all of its (\d+)/));
      const gain = { 'Leave the bonus': 0, 'Meet the date by buying days': bonus - c.plain!, 'Hire the machine and buy': bonus - hire - c.mixed! };
      const best = Object.entries(gain).sort((a, b) => b[1] - a[1])[0]![0];
      expect(all(s)).toContain(`**${best}`);
      seen.set(best, (seen.get(best) ?? 0) + 1);
    });
    expect(seen.size).toBe(3);
    const n = add([...seen.values()]);
    for (const x of seen.values()) { expect(x / n).toBeGreaterThan(0.15); expect(x / n).toBeLessThan(0.6); }
  });
});
