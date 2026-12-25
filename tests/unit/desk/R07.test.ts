import { describe, expect, it } from 'vitest';
import { units } from '@/desk/P14/R07';
import { modelValue } from '@/engine/markets/optionModels';
import { sweep, values } from './C22.kit';
import { deskSuite } from './desk.suite';

deskSuite(units, { theory: ['R07.d4'], noAccounts: units.map((u) => u.id) });
const unit = (n: number) => units[n - 1]!;
const at = (t: string, re: RegExp) => Number(re.exec(t)![1]!.replace(/,/g, ''));
const signed = (x: string) => (x === 'nil' ? 0 : (x.startsWith('−') ? -1 : 1) * Number(x.replace(/[^\d.]/g, '')));

describe('worked by hand from the printed figures', () => {
  it('model against market: the short way with a table comes close to the exact value', () => {
    sweep(unit(1), (s) => {
      const t = s.prompt.text;
      const m = { spot: at(t, /costs ₹ ([\d,]+)\. /), strike: at(t, /exercise price of ₹ ([\d,]+) that/), years: at(t, /end in (\d+) months\./) / 12, ratePct: at(t, /risk-free rate (\d+)%/), volatilityPct: at(t, /volatility is (\d+)%/) };
      const n = at(t, /What are ([\d,]+) calls/);
      expect(Math.abs(values(s).call! / n - modelValue('call', m))).toBeLessThan(0.15);
      expect(Math.abs(values(s).put! / n - modelValue('put', m))).toBeLessThan(0.15);
    });
  });

  it('the news may come from any firm, whatever it makes', () => {
    sweep(unit(1), (s) => expect(s.prompt.text).not.toMatch(/patent|trial|drug|medicine|\bmine\b/i));
  });

  it('a forgotten dividend: value with the dividend < quote < value without it', () => {
    sweep(unit(2), (s) => {
      const t = s.prompt.text;
      const [n, q] = [at(t, /to buy ([\d,]+)/), at(t, /quoted at ₹ ([\d,]+)\./)];
      expect(values(s).call! / n).toBeLessThan(q);
      expect((values(s).call! + values(s).over!) / n).toBeCloseTo(at(t, /finds a value of ₹ ([\d.]+\d) and/), 2);
    });
  });

  it('three days of cover: the table adds up, and rises and falls both occur first', () => {
    const seen = new Set<string>();
    sweep(unit(3), (s) => {
      const rows = s.answer[2]!.tables![0]!.rows.map((r) => r.slice(1).map(signed));
      for (const i of [0, 1, 2]) expect(rows[0]![i]! + rows[1]![i]!).toBe(rows[2]![i]!);
      expect(-rows[2]![2]!).toBe(values(s).both!);
      seen.add(/\*\*(Buy|Sell) /.exec(s.answer[2]!.text)![1]!);
    });
    expect(seen.size).toBe(2);
  });
});
