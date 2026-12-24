import { describe, expect, it } from 'vitest';
import { units } from '@/desk/P11/F04';
import { housesUnit } from '@/desk/P11/F04.houses';
import { workUnit } from '@/desk/P11/F04.work';
import { deskSuite } from './desk.suite';
import { sweep } from './C22.kit';

describe('F04 written questions', () => {
  deskSuite(units, { theory: units.map((u) => u.id), noAccounts: units.map((u) => u.id) });

  it.each([housesUnit, workUnit])('$id: both first parts and all three second parts come up', (unit) => {
    const seen = [new Set<string>(), new Set<string>()];
    sweep(unit, (s) => {
      seen[0]!.add(s.answer[0]!.text.split('\n')[0]!);
      seen[1]!.add(s.answer[1]!.text.split('\n')[0]!);
    });
    expect(seen.map((x) => x.size)).toEqual([2, 3]);
  });

  it('F04.d2 names the right regulator for each of the three houses of the group', () => {
    let seen = 0;
    sweep(workUnit, (s) => {
      const group = /One group owns (.+?)\. Explain/.exec(s.prompt.text)?.[1];
      if (group === undefined) return;
      seen += 1;
      const said = s.answer[1]!.text.split('\n').find((l) => l.includes('Who they are'))!;
      const right: [string, string][] = [['a bank', 'Reserve Bank'], ['a finance company', 'Reserve Bank'], ['an insurer', 'IRDAI'], ['a mutual fund', 'SEBI'], ['a stockbroker', 'SEBI'], ['a manager of pension money', 'PFRDA']];
      const owned = right.filter(([house]) => group.includes(house));
      expect(owned).toHaveLength(3);
      for (const [house, regulator] of owned) expect(said).toMatch(new RegExp(`The ${house.replace(/^an? /, '')} is [^.]*${regulator}`));
      expect(said.match(/The [a-z ]+ is /g)).toHaveLength(3);
    });
    expect(seen).toBeGreaterThan(20);
  });
});
