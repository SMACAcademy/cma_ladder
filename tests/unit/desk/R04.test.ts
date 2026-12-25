import { describe, expect, it } from 'vitest';
import { units } from '@/desk/P14/R04';
import { sweep, values } from './C22.kit';
import { deskSuite } from './desk.suite';

deskSuite(units, { theory: ['R04.d4'], noAccounts: units.map((u) => u.id) });
const unit = (n: number) => units[n - 1]!;

describe('worked by hand from the printed figures', () => {
  it('four quotes: today adds to nil, and the lower price at expiry always brings more', () => {
    sweep(unit(1), (s) => {
      const c = values(s);
      expect(c.more!).toBeGreaterThan(c.least!);
      const rows = s.answer.flatMap((p) => p.tables ?? []).find((t) => t.caption?.startsWith('Cash flows'))!.rows;
      const read = (x: string) => (x === 'nil' ? 0 : (x.startsWith('−') ? -1 : 1) * Number(x.replace(/[−+,]/g, '')));
      for (const col of [1, 2, 3]) expect(rows.slice(0, 3).reduce((t, r) => t + read(r[col]!), 0)).toBe(read(rows[3]![col]!.replace(/\*/g, '')));
    });
  });

  it('three ways: calls alone lose everything, and the mix loses least', () => {
    sweep(unit(2), (s) => {
      const c = values(s);
      expect(s.prompt.text).toContain(`has ₹ ${c.calls!.toLocaleString('en-IN')} and`);
      expect(c.mixed!).toBeLessThan(c.calls! * 0.2);
      expect(c.strong!).toBeGreaterThan(c.gain!);
    });
  });

  it('a holding: puts fit the limit, and neither the bare shares nor the calls do', () => {
    sweep(unit(3), (s) => {
      const need = Number(/loss of ₹ ([\d,]+) at most/.exec(s.prompt.text)![1]!.replace(/,/g, ''));
      expect(values(s).floor!).toBeLessThanOrEqual(need);
    });
  });

  it('four quotes: only option A is out of line, the other three fit one another', () => {
    sweep(unit(1), (s) => {
      const t = s.prompt.text;
      const n = (x: string) => Number(x.replace(/,/g, ''));
      const [spot, growth] = [n(/costs ₹ ([\d,]+)\./.exec(t)![1]!), Number(/becomes ₹ (1\.\d+) in/.exec(t)![1]!)];
      const [, b, c, d] = s.prompt.tables![0]!.rows.map((r) => ({ k: n(r[2]!), p: n(r[3]!) }));
      // The calls that parity adds to the two puts, by exercise price: they fall, and by less than the money saved.
      const calls = [b!, ...[c!, d!].map((o) => ({ k: o.k, p: o.p + spot - o.k / growth }))].sort((x, y) => x.k - y.k);
      for (let i = 1; i < calls.length; i++) {
        const fall = calls[i - 1]!.p - calls[i]!.p;
        expect(fall).toBeGreaterThan(-1);
        expect(fall).toBeLessThan((calls[i]!.k - calls[i - 1]!.k) / growth + 1);
      }
    });
  });

  it('a holding: shares, puts and written calls together are no sure gain and no sure loss', () => {
    sweep(unit(3), (s) => {
      const t = s.prompt.text;
      const n = (re: RegExp) => Number(re.exec(t)![1]!.replace(/,/g, ''));
      const cost = n(/share costs ₹ ([\d,]+) today/) + n(/puts with an exercise price of ₹ [\d,]+ at a premium of ₹ ([\d,]+)\./) - n(/calls with an exercise price of ₹ [\d,]+ at a premium of ₹ ([\d,]+)\./);
      expect(cost).toBeGreaterThanOrEqual(n(/puts with an exercise price of ₹ ([\d,]+)/));
      expect(cost).toBeLessThan(n(/calls with an exercise price of ₹ ([\d,]+)/));
    });
  });
});
