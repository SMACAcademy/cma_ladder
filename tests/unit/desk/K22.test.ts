import { describe, expect, it } from 'vitest';
import { units } from '@/desk/P16/K22';
import { deskSuite } from './desk.suite';
import { sweep } from './C22.kit';

deskSuite(units, { noAccounts: units.map((u) => u.id), theory: ['K22.d4'] });
const unit = (n: number) => units[n - 1]!;
const ends = (k: number, re: RegExp) => {
  const seen = new Set<string>();
  sweep(unit(k), (s) => seen.add((re.exec(s.answer.map((p) => p.text).join('\n')) ?? ['none'])[0]));
  return [...seen].sort();
};

describe('K22 written units', () => {
  it('belong to Paper 16, one of them a whole question', () => {
    expect(units.map((u) => u.marks)).toEqual([14, 7, 7, 7]);
    for (const u of units) expect(u.paperId).toBe('P16');
  });

  it('the clamps alone win in some cases, and both ideas together in others', () => {
    expect(ends(1, /Choose \*\*[^*]+\*\*/)).toEqual(['Choose **smaller lots with the quick clamps**', 'Choose **the quick clamps**']);
  });

  it('calls for both, a farewell to both, a mixture, and no change at all each win in some cases', () => {
    const names = /1\. \*\*(Serve both by phone|Give up both|Keep both|Give up (?!both)\w)/;
    expect(new Set(ends(2, names).map((x) => x.replace(/up (?!both)\w$/, 'up one'))).size).toBe(4);
  });

  it('the purchase office has earned a bonus in some cases only', () => {
    expect(ends(3, /Purchase office: (no bonus|a bonus is right)/)).toHaveLength(2);
  });

  it('every story and every second part of the case turns up', () => {
    const seen = new Set<string>();
    sweep(unit(4), (s) => { seen.add(s.prompt.text.split(' ').slice(0, 2).join(' ')); seen.add(s.answer[1]!.text.split('\n')[0]!); });
    expect(seen.size).toBe(6 + 3);
  });
});
