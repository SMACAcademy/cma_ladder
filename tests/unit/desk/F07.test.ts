import { describe, expect, it } from 'vitest';
import { units } from '@/desk/P11/F07';
import { guardsUnit } from '@/desk/P11/F07.guards';
import { gradesUnit } from '@/desk/P11/F07.grades';
import { deskSuite } from './desk.suite';
import { sweep } from './C22.kit';

describe('F07 written questions', () => {
  deskSuite(units, { theory: units.map((u) => u.id), noAccounts: units.map((u) => u.id) });

  it.each([guardsUnit, gradesUnit])('$id: both first parts and all three second parts come up', (unit) => {
    const seen = [new Set<string>(), new Set<string>()];
    sweep(unit, (s) => {
      seen[0]!.add(s.answer[0]!.text.split('\n')[0]!);
      seen[1]!.add(s.answer[1]!.text.split('\n')[0]!);
    });
    expect(seen.map((x) => x.size)).toEqual([2, 3]);
  });
});
