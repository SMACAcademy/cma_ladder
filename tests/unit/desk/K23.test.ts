import { describe, expect, it } from 'vitest';
import { units } from '@/desk/P16/K23';
import { deskSuite } from './desk.suite';
import { sweep } from './C22.kit';

deskSuite(units, { noAccounts: units.map((u) => u.id), theory: ['K23.d4'] });
const unit = (n: number) => units[n - 1]!;
const ends = (k: number, re: RegExp) => {
  const seen = new Set<string>();
  sweep(unit(k), (s) => seen.add((re.exec(s.answer.map((p) => p.text).join('\n')) ?? ['none'])[0]));
  return [...seen].sort();
};

describe('K23 written units', () => {
  it('belong to Paper 16, one of them a whole question', () => {
    expect(units.map((u) => u.marks)).toEqual([14, 7, 7, 7]);
    for (const u of units) expect(u.paperId).toBe('P16');
  });

  it('sometimes one group should change, sometimes both', () => {
    expect(ends(1, /The finance head (tested the plan as a whole|was right)/)).toHaveLength(2);
  });

  it('each way of buying wins in some cases', () => {
    expect(ends(2, /Best are \*\*[^*]+\*\*/)).toHaveLength(3);
  });

  it('stock for two months is cheaper than overtime in some seasons and dearer in others', () => {
    expect(ends(3, /Made two months early it costs ₹ \d+, which is (more|still less)/).map((x) => x.split(' is ')[1]).filter((x, i, a) => a.indexOf(x) === i)).toHaveLength(2);
  });

  it('the two causes of the surcharge are set against it in rupees', () => {
    sweep(unit(2), (s) => expect(s.answer.map((p) => p.text).join('\n')).not.toMatch(/which is worth more|falls by more than/));
  });

  it('either of the two simple plans may be the better one', () => {
    const seen = new Set<boolean>();
    sweep(unit(3), (s) => { const v = Object.fromEntries(s.checkpoints.map((c) => [c.id, c.value])); seen.add(v.levelCost! < v.orderCost!); expect(v.least!).toBeLessThan(Math.min(v.levelCost!, v.orderCost!)); });
    expect(seen.size).toBe(2);
  });

  it('every story and every second part of the case turns up', () => {
    const seen = new Set<string>();
    sweep(unit(4), (s) => { seen.add(s.prompt.text.split(' ').slice(0, 2).join(' ')); seen.add(s.answer[1]!.text.split('\n')[0]!); });
    expect(seen.size).toBe(6 + 3);
  });
});
