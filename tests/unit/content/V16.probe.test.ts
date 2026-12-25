/** Examiner's probe for V16: losses and payments run in small steps, the RBI's shares and months as printed on its site, and what counts as risk kept. */
import { describe, expect, it } from 'vitest';
import { pack } from '@/content/V/V16.pack';
import type { McqQuestion } from '@/content/types';
import { holdingMonths, retentionPct } from '@/engine/investment/securitisation';
import { templates } from '@/generators/V/V16';
import { units } from '@/desk/P14/V16';
import { sweep, values } from '../desk/C22.kit';
import { answerOf, build, cap, n } from './C01.suite';

const SEEDS = Array.from({ length: 300 }, (_, i) => i + 2001);
const over = (id: string) => SEEDS.map((s) => build<McqQuestion>(templates, id, s));
const row = (q: McqQuestion, start: string) => Number(q.prompt.tables![0]!.rows.find((r) => r[0]!.startsWith(start))![1]);
const crore = (q: McqQuestion) => [...q.prompt.text.matchAll(/₹ (\d+(?:\.\d+)?) crore/g)].map((m) => Number(m[1]));
/** Pours a sum into layers, a thousandth at a time. */
function pour(sum: number, sizes: readonly number[]): number[] {
  const got = sizes.map(() => 0);
  const drop = sum / 1000;
  for (let i = 0, left = drop; i < sizes.length && left > 1e-12; i++) {
    let poured = 0;
    const before = got.slice(0, i).reduce((a, b) => a + b, 0);
    while (before + poured + 1e-9 < sum && poured + 1e-9 < sizes[i]!) poured += Math.min(drop, sizes[i]! - poured, sum - before - poured);
    got[i] = poured;
    left = sum - before - poured;
  }
  return got;
}

describe('V16, examined again', () => {
  it('losses and payments poured into the classes drop by drop', () => {
    const seen = new Set<string>();
    for (const q of over('V16.loss-of-one-class')) {
      const lost = pour(crore(q)[0]!, [row(q, 'Class C'), row(q, 'Class B'), row(q, 'Class A')]);
      const who = /does class (\w) bear/.exec(q.prompt.text)![1]!;
      seen.add(who);
      expect(n(answerOf(q)), q.id).toBeCloseTo(lost['CBA'.indexOf(who)]!, 2);
    }
    expect([...seen].sort()).toEqual(['A', 'B']);
    for (const q of over('V16.still-owed-after-a-payment-in-order')) {
      const paid = pour(crore(q)[0]! + crore(q)[1]!, [row(q, 'Class A'), row(q, 'Class B'), row(q, 'Class C')]);
      expect(n(answerOf(q)), q.id).toBeCloseTo(row(q, 'Class B') - paid[1]!, 2);
    }
    for (const q of over('V16.what-a-class-gets-back')) {
      const back = cap(q, /recovers (\d+)%/);
      const lost = pour((crore(q)[0]! * (100 - back)) / 100, ['Excess', 'Cash', 'Class C', 'Class B', 'Class A'].map((s) => row(q, s)));
      expect(lost[4], q.id).toBeCloseTo(0, 9);
      expect(Math.abs(n(answerOf(q)) - (row(q, 'Class B') - lost[3]!)), q.id).toBeLessThan(0.0051);
    }
  });

  it('the share to be kept and the months of holding follow the directions at each border', () => {
    expect([12, 24, 25, 60].map((m) => retentionPct(m, false))).toEqual([5, 5, 10, 10]);
    expect([24, 240].map((m) => retentionPct(m, true))).toEqual([5, 5]);
    expect([12, 24, 25, 240].map((m) => holdingMonths(m))).toEqual([3, 3, 6, 6]);
    const seen = new Set<string>();
    for (const q of over('V16.part-that-the-lender-keeps')) {
      const [book, price] = crore(q) as [number, number];
      const months = cap(q, /given for (\d+) months/);
      const kind = q.prompt.text.includes('home loans') ? 'home' : months <= 24 ? 'short' : 'long';
      seen.add(kind);
      expect(price).not.toBe(book);
      expect(q.prompt.text).toContain('monthly instalments');
      expect(n(answerOf(q)), q.id).toBeCloseTo(book * (kind === 'long' ? 0.1 : 0.05), 2);
    }
    expect([...seen].sort()).toEqual(['home', 'long', 'short']);
  });

  it('the lesson says what does not count as risk kept, and its deal can meet the rule by more than one road', () => {
    const md = pack.lesson.map((b) => ('md' in b ? b.md : '')).join('\n');
    expect(md).toContain('Excess spread, extra loans in the pool and a guarantee of a third party do not count.');
    const check = pack.lesson.flatMap((b) => (b.type === 'check' ? [b.question] : []))[1]!;
    expect(check.explanation).toContain('Class C of ₹ 16 crore alone is not enough');
  });

  it('the whole question keeps the spread and the guarantee apart from the risk kept, and stays within the limits', () => {
    const enough = new Set<boolean>();
    sweep(units[0]!, (s) => {
      const c = values(s);
      const size = (i: number) => n(s.prompt.tables![0]!.rows[i]![1]);
      const [spread, own, cover, b, a] = [0, 1, 2, 3, 4].map(size) as [number, number, number, number, number];
      const pool = a + b + own;
      expect(own / pool).toBeGreaterThanOrEqual(0.05);
      expect((own + Math.max(0, c.least! - own)) / pool).toBeLessThanOrEqual(0.2);
      expect(c.gap!).toBe(Math.abs(own - c.least!));
      expect(c.gap!).not.toBe(Math.abs(own + spread - c.least!));
      expect(c.gap!).not.toBe(Math.abs(own + cover - c.least!));
      expect(c.gap!).not.toBe(Math.abs(own + cover + spread - c.least!));
      expect(s.answer[3]!.text).not.toContain('equal slice');
      expect(s.watch.join(' ')).toContain('Nor does the excess spread.');
      enough.add(own > c.least!);
    });
    expect(enough.size).toBe(2);
  });

  it('a fall in rates: interest only always loses, principal only gains, and the pool gains less than a bond', () => {
    sweep(units[1]!, (s) => {
      const c = values(s);
      const ask = (x: RegExp) => n(x.exec(s.prompt.text)![1]);
      const [pool, old, now] = [ask(/home loans of ₹ ([\d,]+)/), ask(/loans bear (\d+)%/) / 100, ask(/rates fall to (\d+)%/) / 100];
      const hold = n(/at \d+%: \*\*₹ ([\d,]+)/.exec(s.answer[3]!.text)![1]);
      expect(c.io1!).toBeLessThan(c.io0!);
      expect(c.po1!).toBeGreaterThan(c.po0!);
      expect(c.both!).toBeGreaterThan(pool);
      expect(c.both!).toBeLessThan(hold);
      // The lower rate alone would give back less than half of what early repayment takes from IO.
      const plain = [1, 2, 3].reduce((t, y) => t + (((4 - y) / 3) * pool * old) / (1 + now) ** y, 0);
      expect((plain - c.io0!) / (plain - c.io1!)).toBeLessThan(0.5);
    });
  });

  it('classes of notes are no riddle: a pool of company debt is told by its assets alone, and unused interest is no reserve', () => {
    const papers = new Map(over('V16.which-paper-is-it').map((q) => [q.prompt.text, answerOf(q)]));
    expect(papers.size).toBe(13);
    for (const [text, kind] of papers) if (/Collateralised/.test(kind)) expect(text).not.toMatch(/class/);
    const guards = new Map(over('V16.which-protection').map((q) => [q.prompt.text, answerOf(q)]));
    expect(guards.size).toBe(12);
    for (const [text, kind] of guards) if (/^Excess/.test(kind)) expect(text).not.toMatch(/held back|set aside/);
    expect(new Set(over('V16.may-the-bank-do-this').map(answerOf)).size).toBe(7);
  });
});
