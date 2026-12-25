import { expect, it } from 'vitest';
import { deskSheet } from '@/desk/desk';
import { units } from '@/desk/P09/S16';
import { deskSuite } from './desk.suite';
import { theorySuite } from './S01.kit';

deskSuite(units, { theory: units.map((u) => u.id) });
theorySuite(units, { scenes: 6, ends: 3 });

it('the three cloud services and the three parts of a blockchain are asked for', () => {
  const unit = units.find((u) => u.id === 'S16.d3')!;
  const all = Array.from({ length: 60 }, (_, i) => deskSheet(unit, i + 1).answer.map((p) => p.text).join('\n')).join('\n');
  for (const words of ['Infrastructure as a service', 'Platform as a service', 'Software as a service', 'Distributed ledger', 'Immutable records', 'Smart contracts']) expect(all).toContain(words);
});
