import { describe, expect, it } from 'vitest';
import type { deskSheet } from '@/desk/desk';
import { units } from '@/desk/P16/K02';
import { deskSuite } from './desk.suite';
import { sweep, values } from './C22.kit';

deskSuite(units, { theory: ['K02.d3'], noAccounts: units.map((u) => u.id) });
const unit = (n: number) => units[n - 1]!;
type Sheet = ReturnType<typeof deskSheet>;
const num = (x: string | undefined) => Number((x ?? '').replace(/[^\d.]/g, ''));
const all = (s: Sheet) => s.answer.map((p) => p.text).join('\n');
const g = (s: Sheet, re: RegExp) => num(re.exec(s.prompt.text)?.[1]);

describe('K02 written units', () => {
  it('belong to Paper 16, one of them a whole question', () => {
    expect(units.map((u) => u.marks)).toEqual([14, 7, 7]);
    for (const u of units) expect(u.paperId).toBe('P16');
  });

  it('four proposals: the two rejected ones lose money, and the good ones are worth less together than one by one', () => {
    const pairs = new Set<string>();
    sweep(unit(1), (s) => {
      const v = values(s);
      const [u, c, q0, k, q1] = [g(s, /makes ([\d,]+) /), g(s, /contribution of ₹ ([\d,]+)/), g(s, /takes ([\d.]+) /), g(s, /at ₹ ([\d,]+) a (?:sq ft|m|kg)/), g(s, /needs ([\d.]+) /)];
      const sold = u - (u * g(s, /to sell (\d+)% fewer/)) / 100;
      const returned = ((g(s, /from \d% to (\d)%/) - g(s, /rise from (\d)%/)) / 100) * sold * g(s, /sold, at ₹ ([\d,]+) for/);
      expect(v.p1).toBeCloseTo(u * c - sold * (c + g(s, /It saves ₹ ([\d,]+) a/)) + returned, 2);
      const [d, j] = [g(s, /gets (\d)% off/) / 100, g(s, /come to (\d)% of/) / 100];
      const tools = g(s, /Tools for ₹ ([\d,]+)/) / g(s, /serve for (\d) years/);
      // The whole cost of the material, before and after both changes.
      const [old, now] = [u * q0 * k, u * q1 * k * (1 - d) * (1 + j) + tools];
      expect(v.both).toBeCloseTo(old - now, 2);
      expect(v.both!).toBeLessThan(v.p2! + v.p4!);
      expect(all(s)).toContain(`This is ₹ ${(v.p2! + v.p4! - v.both!).toLocaleString('en-IN')} less than the sum`);
      // The good ones may stand at any place of the list, and the reply names them.
      const good = [g(s, /\*\*(\d)\. A new way/), g(s, /\*\*(\d)\. Cash to/)].sort().join(' and ');
      expect(all(s)).toContain(`**Carry out proposals ${good} only.**`);
      expect(all(s)).toContain(`**(c) Proposals ${good} together**`);
      pairs.add(good);
      // The five sums in the reply make up all that the head cannot count on.
      const reply = all(s).split('go in this way:')[1]!.split('\n\n')[0]!;
      const sums = [...reply.matchAll(/₹ ([\d,.]+\d)/g)].map((m) => num(m[1]));
      expect(sums).toHaveLength(5);
      expect(sums.reduce((a, b) => a + b, 0)).toBeCloseTo(v.gap!, 1);
    });
    expect(pairs.size).toBe(6);
  });

  it('did it work? The head is told that luck helped, or that the programme did not fail', () => {
    const seen = new Set<string>();
    sweep(unit(2), (s) => {
      const v = values(s);
      const t = s.prompt.tables![0]!.rows.map((r) => r.slice(1).map((x) => num(x)) as [number, number]);
      const [u, q, k, h, w, f] = t as [[number, number], [number, number], [number, number], [number, number], [number, number], [number, number]];
      const later = g(s, /repairs for ₹ ([\d,]+) were/);
      expect(v.expected).toBeCloseTo(q[0] * k[1] + h[0] * w[1] + (f[1] + later) / u[1], 3);
      expect(v.total).toBeCloseTo(u[1] * ((q[0] - q[1]) * k[1] + (h[0] - h[1]) * w[1]), 2);
      const failed = s.prompt.text.includes('has failed');
      expect(v.now! > v.before!).toBe(failed);
      expect(all(s).includes('has not failed')).toBe(failed);
      if (!failed) expect(v.before! - v.now!).toBeGreaterThan(v.lasting!);
      seen.add(`${failed} ${h[1] > h[0]}`);
    });
    expect(seen.size).toBe(4);
  });

  it('five points: one of each kind, in three cases', () => {
    const starts = new Set<string>();
    sweep(unit(3), (s) => {
      expect([...all(s).matchAll(/\([iv]+\) \*\*(Cost control|Cost reduction|Neither: [^*]+)\.\*\*/g)]).toHaveLength(5);
      starts.add(s.prompt.text.slice(0, 20));
    });
    expect(starts.size).toBe(3);
  });
});
