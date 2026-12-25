import { describe, expect, it } from 'vitest';
import { deskSheet } from '@/desk/desk';
import { units as s01 } from '@/desk/P09/S01';
import { units } from '@/desk/P09/S02';
import { units as s03 } from '@/desk/P09/S03';
import { units as s04 } from '@/desk/P09/S04';
import { theoryUnit } from '@/desk/P09/S05.theory';
import { deskSuite } from './desk.suite';
import { theorySuite } from './S01.kit';

deskSuite(units, { theory: units.map((u) => u.id) });
theorySuite(units.slice(0, 2), { scenes: 6, ends: 3 });
theorySuite(units.slice(2), { scenes: 6, ends: 4 });

describe('the note above a theory question', () => {
  it.each([...s01, ...units, ...s03, ...s04, theoryUnit].map((u) => [u.id, u] as const))('%s: does not rule out figures that the question asks for', (_, u) => {
    for (let seed = 1; seed <= 100; seed++) {
      const s = deskSheet(u, seed);
      const asks = /assume (sensible )?figures|\bword one\b.*(goal|objective)|improve it|full line|one measure|goals and objectives|fix the metrics|four steps in building/i.test(s.prompt.text.split('\n\n')[1]!);
      if (asks) expect(s.conventions.join(' '), s.prompt.text).not.toContain('No figures are needed');
    }
  });
});

it('S02.d3: the answer on goals and objectives names both usages', () => {
  const sheets = Array.from({ length: 60 }, (_, i) => deskSheet(units[2]!, i + 1)).filter((s) => s.prompt.text.includes('Goals and objectives are the same'));
  expect(sheets.length).toBeGreaterThan(0);
  for (const s of sheets) expect(s.answer[1]!.text).toMatch(/goal is broad[\s\S]*goals close-ended[\s\S]*objectives open-ended/);
});
