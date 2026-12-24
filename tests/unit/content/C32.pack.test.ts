import { describe, expect, it } from 'vitest';
import { AVERAGE, AVERAGE_LINE, CROSSING, DRIFT, EVEN, FIXED, OWN_EVEN, PATH, POINTS, PROFIT, REGAIN, pack } from '@/content/C/C32.pack';
import { templates } from '@/generators/C/C32';
import { packSuite } from './C01.suite';

describe('C32 topic pack', () => {
  packSuite(pack, templates, 15);

  it('the worked example agrees with a hand working', () => {
    // Batch: 300 + 300 + 300 = 900 on 10 toys. Fixed: 90 + 120 + 150 + 360 = 720 thousand.
    expect([AVERAGE, FIXED, EVEN, PROFIT]).toEqual([90, 720_000, 8000, 180_000]);
    expect(OWN_EVEN).toEqual([1500, 1200, 1000]);
    // 75% x 60 + 15% x 100 + 10% x 150 = 45 + 15 + 15.
    expect(DRIFT).toEqual({ average: 75, even: 9600, profit: 30_000 });
    expect([POINTS, REGAIN]).toEqual([[8000, 13_000], 17_000]);
    // Overtime earns 30 a toy, a second line 90 less 4,50,000: equal at 7,500 more toys.
    expect(7500 * 30).toBe(7500 * 90 - 450_000);
    expect(JSON.stringify(pack.lesson)).toContain('up to 19,500 toys in all');
  });

  it('the path of the P/V chart and both crossing points hold', () => {
    expect(PATH).toEqual([{ sales: 0, profit: -720_000 }, { sales: 750_000, profit: -420_000 }, { sales: 1_750_000, profit: -120_000 }, { sales: 2_950_000, profit: 180_000 }]);
    expect(CROSSING).toBeCloseTo(1_750_000 + 120_000 / 0.25, 6);
    expect(AVERAGE_LINE).toBeCloseTo(2_360_000, 6);
  });

  it('two firms, and the what-if table', () => {
    const p = (s: number) => s * 0.25 - 300_000;
    const q = (s: number) => s * 0.5 - 800_000;
    expect([p(2e6), q(2e6), p(2.2e6), q(2.2e6), p(1.8e6), q(1.8e6)]).toEqual([200_000, 200_000, 250_000, 300_000, 150_000, 100_000]);
    const text = JSON.stringify(pack.lesson);
    for (const x of ['6.1%', '8.78%', '20%', '25%']) expect(text).toContain(`"${x}"`);
  });
});

describe('C32 lesson charts', () => {
  const block = pack.lesson.find((b) => b.type === 'diagram');
  const svg = block?.type === 'diagram' ? block.svg : '';
  const heavy = [...svg.matchAll(/<line x1="([\d.]+)" y1="([\d.]+)" x2="([\d.]+)" y2="([\d.]+)" stroke="currentColor" stroke-width="2.5"/g)].map((m) => m.slice(1, 5).map(Number) as [number, number, number, number]);
  const dots = [...svg.matchAll(/<circle cx="([\d.]+)" cy="([\d.]+)"/g)].map((m) => m.slice(1, 3).map(Number) as [number, number]);
  const yAt = ([x1, y1, x2, y2]: [number, number, number, number], x: number) => y1 + ((y2 - y1) * (x - x1)) / (x2 - x1);

  it('marks the two break-even points where contribution meets each fixed cost', () => {
    expect([heavy.length, dots.length]).toEqual([6, 3]);
    const [contribution, one, two] = heavy as [[number, number, number, number], [number, number, number, number], [number, number, number, number]];
    for (const [dot, fixed, units] of [[dots[0], one, 8000], [dots[1], two, 13_000]] as const) {
      expect((dot![0] - contribution[0]) / (contribution[2] - contribution[0])).toBeCloseTo(units / 20_000, 2);
      expect(yAt(contribution, dot![0])).toBeCloseTo(dot![1], 0);
      expect(fixed[1]).toBeCloseTo(dot![1], 0);
    }
  });

  it('draws three joined stretches, each flatter than the last', () => {
    const path = heavy.slice(3) as [number, number, number, number][];
    const slope = path.map(([x1, y1, x2, y2]) => (y1 - y2) / (x2 - x1));
    expect(slope[0]!).toBeGreaterThan(slope[1]!);
    expect(slope[1]!).toBeGreaterThan(slope[2]!);
    expect(path[0]!.slice(2)).toEqual(path[1]!.slice(0, 2));
    expect(yAt(path[2]!, dots[2]![0])).toBeCloseTo(dots[2]![1], 0);
  });

  it('uses the colour of the text and has a description', () => {
    expect(svg).not.toMatch(/href|<script|<image|NaN|undefined/);
    expect(block?.type === 'diagram' ? block.alt : '').toContain('13,000');
  });
});
