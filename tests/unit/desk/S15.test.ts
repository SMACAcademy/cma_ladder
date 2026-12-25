import { expect, it } from 'vitest';
import { deskSheet } from '@/desk/desk';
import { units } from '@/desk/P09/S15';
import { deskSuite } from './desk.suite';
import { theorySuite } from './S01.kit';

deskSuite(units, { theory: units.map((u) => u.id) });
theorySuite(units, { scenes: 6, ends: 3 });

it('strategy and transformation are kept apart, and the steps of the journey are asked for', () => {
  const unit = units.find((u) => u.id === 'S15.d3')!;
  const asks = Array.from({ length: 60 }, (_, i) => deskSheet(unit, i + 1).prompt.text).join('\n');
  for (const words of ['Distinguish digital strategy and digital transformation', 'three areas', 'four Ds', 'four steps']) expect(asks).toContain(words);
});
