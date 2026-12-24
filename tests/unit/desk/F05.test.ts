import { describe, expect, it } from 'vitest';
import { units } from '@/desk/P11/F05';
import { fundsUnit } from '@/desk/P11/F05.funds';
import { sebiUnit } from '@/desk/P11/F05.sebi';
import { deskSuite } from './desk.suite';
import { sweep } from './C22.kit';

describe('F05 written questions', () => {
  deskSuite(units, { theory: units.map((u) => u.id), noAccounts: units.map((u) => u.id) });

  it.each([fundsUnit, sebiUnit])('$id: both first parts and all three second parts come up', (unit) => {
    const seen = [new Set<string>(), new Set<string>()];
    sweep(unit, (s) => {
      seen[0]!.add(s.answer[0]!.text.split('\n')[0]!);
      seen[1]!.add(s.answer[1]!.text.split('\n')[0]!);
    });
    expect(seen.map((x) => x.size)).toEqual([2, 3]);
  });
});
