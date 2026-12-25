import { describe, expect, it } from 'vitest';
import { deskSheet } from '@/desk/desk';
import { units } from '@/desk/P16/K21';
import { deskSuite } from './desk.suite';
import { sweep } from './C22.kit';

deskSuite(units, { noAccounts: units.map((u) => u.id), theory: ['K21.d4'] });
const unit = (n: number) => units[n - 1]!;

describe('K21 written units', () => {
  it('belong to Paper 16, one of them a whole question', () => {
    expect(units.map((u) => u.marks)).toEqual([14, 7, 7, 7]);
    for (const u of units) expect(u.paperId).toBe('P16');
  });

  it('the offer in small lots pays in some cases and not in others', () => {
    const ends = new Set<string>();
    sweep(unit(1), (s) => ends.add(/a gain of|a loss of/.exec(s.answer.map((p) => p.text).join(' '))![0]));
    expect(ends.size).toBe(2);
  });

  it('the larger lots do not always save the second team, and each of the three answers turns up', () => {
    const seen = new Map<string, number>();
    sweep(unit(1), (s) => { const k = /1\. (Agree on lots of 100|Take the order in lots of 50|Refuse the order in both forms)/.exec(s.answer.map((p) => p.text).join('\n'))![1]!; seen.set(k, (seen.get(k) ?? 0) + 1); });
    expect(seen.size).toBe(3);
  });

  it('the proposal that pays is sometimes the first and sometimes the second', () => {
    const ends = new Set<string>();
    sweep(unit(2), (s) => ends.add(s.checkpoints.find((c) => c.id === 'gross')!.label));
    expect(ends.size).toBeGreaterThan(4);
  });

  it('each way of making room is the cheapest in some cases, and the chain is not always welcome', () => {
    const [ways, ends] = [new Set<string>(), new Set<string>()];
    sweep(unit(3), (s) => {
      const text = s.answer.map((p) => p.text).join(' ');
      ways.add(/cheapest way is \*\*([^*]+)\*\*/.exec(text)![1]!);
      ends.add(/\*\*Take the chain|\*\*Do not take/.exec(text)![0]);
    });
    expect([ways.size, ends.size]).toEqual([3, 2]);
  });

  it('every story and every second part of the case turns up', () => {
    const seen = new Set<string>();
    sweep(unit(4), (s) => { seen.add(s.prompt.text.split(' ').slice(0, 2).join(' ')); seen.add(s.answer[1]!.text.split('\n')[0]!); });
    expect(seen.size).toBe(7 + 3);
    expect(deskSheet(unit(4), 1).checkpoints).toEqual([]);
  });
});
