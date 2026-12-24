import { expect, it } from 'vitest';
import { deskSheet } from '@/desk/desk';
import { units } from '@/desk/P09/S12';
import { deskSuite } from './desk.suite';
import { theorySuite } from './S01.kit';

deskSuite(units, { theory: units.map((u) => u.id) });
theorySuite(units, { scenes: 6, ends: 3 });

it('the tests of a structure are asked for by the names a paper may use', () => {
  const asks = units.flatMap((u) => Array.from({ length: 60 }, (_, i) => deskSheet(u, i + 1).prompt.text)).filter((t) => /tests/.test(t.split('\n\n')[1] ?? ''));
  expect(asks.length).toBeGreaterThan(0);
  for (const t of asks) expect(t).toMatch(/Goold and (Andrew )?Campbell/);
});
