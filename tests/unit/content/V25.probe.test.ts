import { describe, expect, it } from 'vitest';
import { pack as p25 } from '@/content/V/V25.pack';
import { pack as p26 } from '@/content/V/V26.pack';
import { pack as p35 } from '@/content/V/V35.pack';
import { pack as p36 } from '@/content/V/V36.pack';
import type { McqQuestion } from '@/content/types';
import { deskSheet } from '@/desk/desk';
import { units as d25 } from '@/desk/P14/V25';
import { units as d26 } from '@/desk/P14/V26';
import { units as d35 } from '@/desk/P14/V35';
import { units as d36 } from '@/desk/P14/V36';
import { buildQuestion } from '@/generators/api';
import { templates as t25 } from '@/generators/V/V25';
import { templates as t26 } from '@/generators/V/V26';
import { templates as t35 } from '@/generators/V/V35';
import { templates as t36 } from '@/generators/V/V36';
import { build } from './C01.suite';

const num = (s: string) => Number(s.replace(/[₹,\s]/g, ''));
/** 'was 1 points behind', 'after 1 years': a whole number one before a plural. 1.00 points stays. */
const SLIP = /(?<![\d.,])1 (?:points|years|units|periods|months|days|times|shares|steps|weeks|lakhs|crores|come)\b/;
const strings = (x: unknown): string[] => (typeof x === 'string' ? [x] : x !== null && typeof x === 'object' ? Object.values(x).flatMap(strings) : []);
const slips = (x: unknown) => strings(x).filter((s) => SLIP.test(s)).map((s) => s.slice(0, 200));

describe('V25, V26, V35 and V36: the number one stands with a singular', () => {
  it.each([['V25', t25, d25, p25], ['V26', t26, d26, p26], ['V35', t35, d35, p35], ['V36', t36, d36, p36]] as const)('%s', (_, templates, units, pack) => {
    expect(slips(pack)).toEqual([]);
    for (const t of templates) for (let seed = 1; seed <= 60; seed++) expect(slips(buildQuestion(t, seed).question)).toEqual([]);
    for (const u of units) for (let seed = 1; seed <= 60; seed++) expect(slips(deskSheet(u, seed))).toEqual([]);
  }, 60_000);
});

describe('V25: slips behind the wrong options', () => {
  it('days held: the payout counted twice, or left out, is what a learner would really get', () => {
    const met = new Set<string>();
    for (let seed = 1; seed <= 300; seed++) {
      const q = build<McqQuestion>(t25, 'V25.days-held-from-a-yearly-yield', seed);
      const [put, start, paid, now] = [...q.prompt.text.matchAll(/₹ [\d,]+(?:\.\d+)?/g)].map((m) => num(m[0])) as [number, number, number, number];
      const rate = Number(/([\d.]+)% a year/.exec(q.prompt.text)![1]) * (q.prompt.text.includes('a loss of') ? -1 : 1);
      const days = (payout: number) => (((put / start) * now + payout - put) / put) * 36_500 / rate;
      for (const [slip, payout] of [['Counted the payout twice.', 2 * paid], ['Left the payout out.', 0]] as const) {
        const e = q.errors.find((x) => x.mistake === slip);
        if (e === undefined) continue;
        met.add(slip);
        const shown = num(q.options.find((o) => o.id === e.value)!.text.replace(/ days?/, ''));
        expect(Math.abs(shown - days(payout))).toBeLessThanOrEqual(1);
      }
    }
    expect(met.size).toBe(2);
  });

  it('rupee weighted return: a withdrawal is not called a second payment', () => {
    let out = 0;
    for (let seed = 1; seed <= 120; seed++) {
      const q = build<McqQuestion>(t25, 'V25.rupee-weighted-return-of-two-years', seed);
      if (!q.prompt.text.includes('was taken out')) continue;
      out++;
      expect(JSON.stringify([q.errors, q.explanation])).not.toMatch(/second payment|paid in/);
    }
    expect(out).toBeGreaterThan(5);
  });

  it('dividends enter the NAV on the ex-dividend day, not when they are announced', () => {
    const words = JSON.stringify(p25);
    expect(words).toContain('ex-dividend');
    expect(words).not.toMatch(/dividends? declared|declared and due/);
  });
});
