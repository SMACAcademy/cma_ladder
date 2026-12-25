import { describe, expect, it } from 'vitest';
import { units } from '@/desk/P14/R02';
import { deskSuite } from './desk.suite';
import { sweep, values } from './C22.kit';

deskSuite(units, { theory: ['R02.d4'], noAccounts: units.map((u) => u.id) });
const unit = (k: number) => units[k - 1]!;
const money = (t: string, re: RegExp) => Number(re.exec(t)![1]!.replace(/,/g, ''));
const plain = (x: string) => Number(x.replace(/[₹,*\s]/g, '').replace('−', '-').replace('+', ''));

describe('worked by hand from the printed figures', () => {
  it('the arbitrage: the printed flows add up, and both ends give the futures value', () => {
    const seen = { dear: 0, cheap: 0, trade: 0, leave: 0 };
    sweep(unit(1), (s) => {
      const c = values(s);
      const flows = s.answer[1]!.tables![0]!.rows;
      const left = flows.slice(0, -1).filter((r) => r[2] !== 'Nil').reduce((t, r) => t + plain(r[2]!), 0);
      expect(left).toBe(plain(flows.at(-1)![2]!));
      expect(left).toBe(c.gain);
      const futures = money(s.prompt.text, /stand at ₹ ([\d,]+), and/) * money(s.prompt.text, /one lot has (\d+)/) * money(s.prompt.text, /trade with (\d+) lots/);
      for (const row of s.answer[2]!.tables![0]!.rows) {
        expect(plain(row[1]!) + plain(row[2]!)).toBe(plain(row[3]!));
        expect(Math.abs(plain(row[3]!))).toBe(futures);
      }
      const dear = futures > c.fair!;
      expect(s.answer[1]!.text.includes('Buy the shares, sell')).toBe(dear);
      seen[dear ? 'dear' : 'cheap']++;
      const go = c.gain! > c.costs!;
      expect(s.answer.at(-1)!.text.includes('make the trade')).toBe(go);
      seen[go ? 'trade' : 'leave']++;
    });
    const total = seen.dear + seen.cheap;
    for (const x of Object.values(seen)) expect(x / total).toBeGreaterThan(0.2);
  });

  it('the margin account: cash in equals cash out, and both verdicts', () => {
    const seen = { fits: 0, large: 0, long: 0, short: 0 };
    sweep(unit(2), (s) => {
      const t = s.prompt.text;
      const c = values(s);
      const [initial, keep] = [money(t, /initial margin is ₹ ([\d,]+)/), money(t, /maintenance margin ₹ ([\d,]+)/)];
      const rows = s.answer[0]!.tables![0]!.rows;
      const n = money(t, /for ([\d,]+) shares/);
      expect(initial + c.paid! - c.loss!).toBe(c.end);
      expect(rows.reduce((x, r) => x + plain(r[2]!), 0)).toBe(-c.loss!);
      for (const r of rows) {
        const [before, after] = [plain(r[3]!), plain(r[5]!)];
        expect(r[4] === '–' ? after : initial).toBe(after);
        expect(before < keep).toBe(r[4] !== '–');
      }
      // At the price of (c), the account would hold the maintenance margin.
      const last = plain(rows.at(-1)![1]!);
      const long = t.includes(' buys ');
      expect(long ? c.next! < last : c.next! > last).toBe(true);
      expect(c.end! - Math.abs(last - c.next!) * n).toBeCloseTo(keep, 4);
      const fits = c.end! - keep + money(t, /has ₹ ([\d,]+) of free/) > money(t, /move of ₹ ([\d,]+) against/) * n;
      expect(s.answer.at(-1)!.text.includes('can be held')).toBe(fits);
      seen[fits ? 'fits' : 'large']++;
      seen[long ? 'long' : 'short']++;
    });
    expect(Math.min(seen.fits, seen.large) / (seen.fits + seen.large)).toBeGreaterThan(0.25);
    expect(Math.min(seen.long, seen.short) / (seen.long + seen.short)).toBeGreaterThan(0.3);
  });

  it('the index: levels from the exact power, one contract out of line, both markets', () => {
    const seen = { contango: 0, backwardation: 0, dear: 0, cheap: 0, nearer: 0, farther: 0 };
    sweep(unit(3), (s) => {
      const t = s.prompt.text;
      const c = values(s);
      const spot = money(t, /index stands at ([\d,]+)\./);
      const net = (money(t, /rate is (\d+)%/) - money(t, /yield of (\d+)%/)) / 100;
      const names = ['one', 'two', 'three', 'four', 'five', 'six'];
      const rows = s.prompt.tables![0]!.rows.map((r) => ({ m: names.indexOf(r[1]!.split(' ')[0]!) + 1, p: plain(r[2]!) }));
      for (const [i, id] of (['near', 'far'] as const).entries()) expect(Math.abs(spot * Math.exp((net * rows[i]!.m) / 12) - c[id]!)).toBeLessThan(2.5);
      const gaps = [rows[0]!.p - c.near!, rows[1]!.p - c.far!];
      const cost = money(t, /costs (\d+) points/);
      const out = gaps.filter((g) => Math.abs(g) > cost);
      expect(out).toHaveLength(1);
      expect(Math.abs(out[0]!)).toBe(c.gap);
      expect((c.gap! - cost) * money(t, /for ₹ (\d+) for/ as RegExp) * money(t, /with (\d+) lots/)).toBe(c.net);
      seen[net > 0 ? 'contango' : 'backwardation']++;
      seen[out[0]! > 0 ? 'dear' : 'cheap']++;
      seen[Math.abs(gaps[0]!) > cost ? 'nearer' : 'farther']++;
      for (const r of rows) expect(r.p > spot).toBe(net > 0);
    });
    for (const x of Object.values(seen)) expect(x / (seen.contango + seen.backwardation)).toBeGreaterThan(0.2);
  });

  it('the case: every plan and every remark turns up', () => {
    const [plans, remarks] = [new Set<string>(), new Set<string>()];
    sweep(unit(4), (s) => {
      for (const m of s.prompt.text.matchAll(/\n\d\. (.{25})/g)) plans.add(m[1]!);
      remarks.add(/says: “(.{20})/.exec(s.prompt.text)![1]!);
      expect(s.answer[0]!.text).toMatch(/\*\*Forward\.\*\*/);
      expect(s.answer[0]!.text).toMatch(/\*\*Futures\.\*\*/);
    });
    expect([plans.size, remarks.size]).toEqual([10, 5]);
  });
});
