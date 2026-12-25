import { expect, it } from 'vitest';
import { deskSheet } from '@/desk/desk';
import { units } from '@/desk/P09/S14';
import { deskSuite } from './desk.suite';
import { theorySuite } from './S01.kit';

deskSuite(units, { theory: units.map((u) => u.id) });
theorySuite(units, { scenes: 6, ends: 3 });

it('a sheet that gives figures does not say that none are needed', () => {
  let met = 0;
  for (const u of units) for (let seed = 1; seed <= 100; seed++) {
    const s = deskSheet(u, seed);
    if (!/has a standard of \d/.test(s.prompt.text)) continue;
    met++;
    expect(s.conventions.join(' ')).not.toContain('No figures are needed');
  }
  expect(met).toBeGreaterThan(0);
});

it('management control is set apart from strategic planning and from operational control', () => {
  const unit = units.find((u) => u.id === 'S14.d3')!;
  const texts = Array.from({ length: 60 }, (_, i) => deskSheet(unit, i + 1).answer.map((p) => p.text).join('\n'));
  expect(texts.some((t) => ['**Strategic planning.**', '**Management control.**', '**Operational control and task control.**'].every((w) => t.includes(w)))).toBe(true);
});
