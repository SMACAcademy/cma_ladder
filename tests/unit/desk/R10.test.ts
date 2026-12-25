import { describe, expect, it } from 'vitest';
import { units } from '@/desk/P14/R10';
import type { DeskSheet } from '@/desk/types';
import { deskSuite } from './desk.suite';
import { sweep, values } from './C22.kit';

deskSuite(units, { theory: ['R10.d4'], noAccounts: units.map((u) => u.id) });
const unit = (k: number) => units[k - 1]!;
const read = (x: string) => Number(x.replace(/[₹,%\s*]/g, '').replace('−', '-'));
const pick = (s: DeskSheet, re: RegExp) => read(re.exec(s.prompt.text)![1]!);
const CR = 1e7;
const call = (r: number, k: number) => (r > k ? r - k : 0);
const put = (r: number, k: number) => (r < k ? k - r : 0);

describe('worked by hand from the printed figures', () => {
  it('swap, cap or collar: every rate tried against the limit, and each tool wins at times', () => {
    const wins = new Map<string, number>();
    let cut = 0;
    const payers = new Set<string>();
    sweep(unit(1), (s) => {
      const v = values(s);
      const [N, years, m, limit, sw, cap, floor] = [pick(s, /loan of ₹ (\d+) crore/) * CR, pick(s, /for (\d) years at/), pick(s, /rate \+ ([\d.]+)%/), pick(s, /more than ([\d.]+)%/), pick(s, /pays ([\d.]+)% fixed/), pick(s, /a cap at ([\d.]+)%/), pick(s, /a floor at ([\d.]+)%/)];
      const [P, F, i] = [pick(s, /premium of ₹ ([\d,]+\d)/), pick(s, /sells for ₹ ([\d,]+\d)/), pick(s, /at ([\d.]+)% for a half-year/)];
      // The equal parts repay the premium with interest.
      for (const [part, debt] of [[v.capPart!, P], [v.colPart!, P - F]] as const) {
        let left = debt;
        for (let t = 0; t < 2 * years; t++) left = left * (1 + i / 100) - part;
        expect(Math.abs(left)).toBeLessThan(debt * 0.0002);
      }
      const [pc, pk] = [v.capPart!, v.colPart!].map((x) => Math.round((x / N) * 20_000) / 100) as [number, number];
      const cost = { swap: () => sw + m, cap: (r: number) => r - call(r, cap) + m + pc, collar: (r: number) => r - call(r, cap) + put(r, floor) + m + pk };
      const all = Array.from({ length: 151 }, (_, k) => k / 10);
      const worst = (f: (r: number) => number) => Math.max(...all.map(f));
      expect(Math.round(worst(cost.cap) * 100)).toBe(v.capTop);
      expect(Math.round(worst(cost.collar) * 100)).toBe(v.colTop);
      const turn = v.turn! / 100;
      expect(cost.cap(turn - 0.01)).toBeLessThan(cost.swap());
      expect(cost.cap(turn + 0.01)).toBeGreaterThan(cost.swap());
      const see = pick(s, /rate to be ([\d.]+)%/);
      const safe = (Object.keys(cost) as (keyof typeof cost)[]).filter((k) => worst(cost[k]) <= limit + 1e-9).sort((a, b) => cost[a](see) - cost[b](see));
      const best = safe[0]!;
      if (safe.length < 3) cut += 1;
      expect(s.answer[5]!.text).toContain(`should ${{ swap: 'make the swap', cap: 'buy the cap', collar: 'take the collar' }[best]}`);
      wins.set(best, (wins.get(best) ?? 0) + 1);
      const ref = pick(s, /set at ([\d.]+)%/);
      const net = ((call(ref, cap) - put(ref, floor)) * N * pick(s, /of (\d+) days/)) / 36500;
      expect(Math.abs(Math.abs(net) - v.pay!)).toBeLessThanOrEqual(0.5);
      const payer = /\*\*([\w ]+) pays\*\*/.exec(s.answer[6]!.text)![1]!;
      expect(/Bank$/.test(payer)).toBe(net > 0);
      payers.add(String(net > 0));
    });
    expect([wins.size, payers.size]).toEqual([3, 2]);
    expect(Math.min(...wins.values()), JSON.stringify([...wins])).toBeGreaterThan(20);
    expect(cut).toBeGreaterThan(40);
    expect(cut).toBeLessThan(260);
  });

  it('a cap that shrinks: the ceiling holds for each half-year', () => {
    const ends = new Map<boolean, number>();
    sweep(unit(2), (s) => {
      const v = values(s);
      const rows = s.prompt.tables![0]!.rows;
      const [m, cap, prem] = [pick(s, /rate \+ ([\d.]+)%/), pick(s, /a cap at ([\d.]+)%/), pick(s, /for ₹ ([\d,]+\d)\. The cap/)];
      expect(rows.slice(0, 2).reduce((t, r) => t + Number(r[1]), 0)).toBe(365);
      let [net, gross, late] = [0, 0, 0];
      rows.slice(0, 4).forEach((r, k) => {
        const [d, o, x, next] = [Number(r[1]), Number(r[2]) * CR, read(r[3]!), read(rows[k + 1]![3]!)];
        net += (o * (Math.min(x, cap) + m) * d) / 36500;
        gross += (o * (x + m) * d) / 36500;
        late += (o * call(next, cap) * d) / 36500;
      });
      expect(Math.abs(gross - v.lender!)).toBeLessThanOrEqual(2);
      expect(Math.abs(net + prem - v.left!)).toBeLessThanOrEqual(4);
      expect(Math.abs(gross - net - v.all!)).toBeLessThanOrEqual(2);
      expect(Math.abs(late - v.late!)).toBeLessThanOrEqual(2);
      expect(Math.abs(v.all! - prem)).toBe(v.diff);
      ends.set(v.all! > prem, (ends.get(v.all! > prem) ?? 0) + 1);
    });
    expect(ends.size).toBe(2);
    expect(Math.min(...ends.values()), JSON.stringify([...ends])).toBeGreaterThan(50);
  });

  it('a floor of its own: same income at every rate, and all four ends happen', () => {
    const ends = new Map<string, number>();
    sweep(unit(3), (s) => {
      const v = values(s);
      const [N, less, need, k, quote, cap, sw, A] = [pick(s, /placed ₹ (\d+) crore/) * CR, pick(s, /rate − ([\d.]+)%/), pick(s, /at least ₹ ([\d,]+\d)/), pick(s, /a floor at ([\d.]+)%/), pick(s, /a floor at [\d.]+% for ₹ ([\d,]+\d)/), pick(s, /a cap at [\d.]+% for ₹ ([\d,]+\d)/), pick(s, /swaps at ([\d.]+)%/), pick(s, /years is (\d\.\d+)/)];
      for (let r = 0; r <= 15; r += 0.25) expect(call(r, k) + (k - r)).toBeCloseTo(put(r, k), 9);
      // Received today for a swap below the market, or paid for one above it.
      const today = ((sw - k) / 100) * N * A;
      expect(Math.abs(Math.abs(today) - v.worth!)).toBeLessThanOrEqual(0.5);
      expect(s.answer[0]!.text).toContain(today > 0 ? 'Bank pays**' : 'The trust pays**');
      expect(Math.abs(cap - today - v.made!)).toBeLessThanOrEqual(0.5);
      expect(Math.abs(quote - v.made!)).toBe(v.gap);
      const price = Math.min(quote, v.made!);
      const income = (r: number) => ((r - less + put(r, k)) / 100) * N - price / A;
      const least = Math.min(...Array.from({ length: 121 }, (_, i) => income(i / 8)));
      expect(least).toBeGreaterThan(v.least! - 1);
      expect(Math.abs(income(k - 1) - v.least!)).toBeLessThanOrEqual(1);
      const said = `${/should make/.test(s.answer[3]!.text) ? 'own' : 'offer'} ${/need is safe/.test(s.answer[4]!.text) ? 'safe' : 'short'}`;
      expect(said).toBe(`${v.made! < quote ? 'own' : 'offer'} ${v.least! >= need ? 'safe' : 'short'}`);
      ends.set(said, (ends.get(said) ?? 0) + 1);
    });
    expect(ends.size).toBe(4);
    expect(Math.min(...ends.values())).toBeGreaterThan(20);
  });

  it('one sum of money takes a singular verb, and no scene is tied to one trade', () => {
    for (const u of units) sweep(u, (s) => {
      const text = JSON.stringify(s);
      expect(text).not.toMatch(/₹ [\d.,]+( crore| lakh)? (are|were|have) /);
      expect(text).not.toMatch(/\b(fares|harvest|sold a plant)\b/);
    }, 60);
  });
});
