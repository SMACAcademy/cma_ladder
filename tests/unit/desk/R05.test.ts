import { describe, expect, it } from 'vitest';
import { units } from '@/desk/P14/R05';
import { sweep, values } from './C22.kit';
import { deskSuite } from './desk.suite';

deskSuite(units, { theory: ['R05.d4'], noAccounts: units.map((u) => u.id) });
const unit = (n: number) => units[n - 1]!;

describe('worked by hand from the printed figures', () => {
  it('before the news: strip and strap both win at times, and the printed averages can be added up again', () => {
    const seen = new Set<string>();
    sweep(unit(1), (s) => {
      const t = s.answer[4]!.text;
      seen.add(/\*\*The (strip|strap) fits best/.exec(t)![1]!);
      for (const m of t.matchAll(/^(?:Straddle|Strip|Strap): (.+) = \**(−?)₹ ([\d,]+)/gm)) {
        const sum = [...m[1]!.matchAll(/(^|[+−] )([\d.]+) × (−?)(nil|[\d,]+)/g)].reduce((x, k) => x + (k[1] === '− ' ? -1 : 1) * (k[3] === '−' ? -1 : 1) * Number(k[2]) * (k[4] === 'nil' ? 0 : Number(k[4]!.replace(/,/g, ''))), 0);
        expect(sum).toBeCloseTo((m[2] === '−' ? -1 : 1) * Number(m[3]!.replace(/,/g, '')), 6);
      }
    });
    expect(seen.size).toBe(2);
  });

  it('the news may come from any firm, whatever it makes', () => {
    sweep(unit(1), (s) => expect(s.prompt.text).not.toMatch(/patent|trial|drug|medicine|\bmine\b/i));
  });

  it('a small rise: gain and loss of a spread add up to the distance of the prices', () => {
    sweep(unit(2), (s) => {
      const c = values(s);
      expect(c.paid! + c.gain!).toBe(c.got! + c.loss!);
    });
  });

  it('a calm share: the written straddle breaks the limit, the butterfly keeps it', () => {
    sweep(unit(3), (s) => {
      const limit = Number(/loss of more than ₹ ([\d,]+)\./.exec(s.prompt.text)![1]!.replace(/,/g, ''));
      const c = values(s);
      expect(c.jump!).toBeGreaterThan(limit);
      expect(c.paid!).toBeLessThanOrEqual(limit);
    });
  });
});
