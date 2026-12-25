import { describe, expect, it } from 'vitest';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/V/V35';
import { build } from './C01.suite';

const rate = (s: string) => Number(s.replace('−', '-').replace('%', ''));

describe('V35: words that depend on the figures', () => {
  it('time weighted lead: right for money paid in and taken out, and the words fit', () => {
    const met = new Set<string>();
    for (let seed = 1; seed <= 150; seed++) {
      const q = build<McqQuestion>(templates, 'V35.lead-of-the-manager-when-money-moves', seed);
      const [a, m, f, e] = [...q.prompt.text.matchAll(/₹ ([\d.]+\d)/g)].map((x) => Number(x[1])) as [number, number, number, number];
      const out = q.prompt.text.includes('took out');
      const end = Number(/and ([\d.]+) on the three days/.exec(q.prompt.text)![1]);
      const lead = ((m / a) * (e / (out ? m - f : m + f)) - 1) * 100 - (end - 100);
      expect(Math.abs(rate(q.options.find((o) => o.id === q.answer)!.text) - lead)).toBeLessThanOrEqual(0.0051);
      const rest = JSON.stringify([q.errors, q.explanation, q.hints]);
      expect(/paid in|New money|day on which the money came/.test(rest)).toBe(!out);
      expect(q.working.map((w) => w.text).join(' ')).not.toMatch(/− \(\d/);
      met.add(`${out}`);
    }
    expect(met.size).toBe(2);
  });

  it('Fama’s split: the closing words follow the signs of alpha and net gain', () => {
    const met = new Set<string>();
    for (let seed = 1; seed <= 200; seed++) {
      const q = build<McqQuestion>(templates, 'V35.net-gain-from-the-choice-of-shares', seed);
      const alpha = rate(/Alpha is (−?[\d.]+%)/.exec(q.explanation)![1]!);
      const net = rate(q.options.find((o) => o.id === q.answer)!.text);
      const kind = net > 0 ? 'something is left' : alpha > 0 ? 'looks like skill' : 'did not even earn the pay for its market risk';
      if (Math.abs(alpha) > 0.01) expect(q.explanation).toContain(kind);
      met.add(kind);
    }
    expect(met.size).toBe(3);
  });
});
