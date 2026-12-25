import { expect, it } from 'vitest';
import { deskSheet } from '@/desk/desk';
import { units } from '@/desk/P09/S11';
import { deskSuite } from './desk.suite';
import { theorySuite } from './S01.kit';

deskSuite(units, { theory: units.map((u) => u.id) });
theorySuite(units, { scenes: 6, ends: 3 });

it('one of the units deals with production: what it settles, the life cycle, improvement and modules', () => {
  const unit = units.find((u) => u.id === 'S11.d3')!;
  const s = deskSheet(unit, 1);
  for (const word of ['Life cycle', 'Continuous improvement', 'Deming', 'Modules']) expect(s.answer[0]!.text).toContain(word);
});
