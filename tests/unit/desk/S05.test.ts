import { describe, expect, it } from 'vitest';
import { deskSheet } from '@/desk/desk';
import { units } from '@/desk/P09/S05';
import type { DeskUnit } from '@/desk/types';
import { deskSuite } from './desk.suite';
import { theorySuite } from './S01.kit';

const [shared, change, capital, theory] = units as [DeskUnit, DeskUnit, DeskUnit, DeskUnit];

deskSuite(units, { theory: [theory.id], noAccounts: [shared.id, change.id, capital.id] });
theorySuite([theory], { scenes: 6, ends: 4 });

describe('S05 written questions with figures', () => {
  it('vary from seed to seed, and the head of a centre is sometimes right and sometimes not', () => {
    for (const u of [shared, change, capital]) {
      const texts = new Set(Array.from({ length: 100 }, (_, i) => JSON.stringify(deskSheet(u, i + 1).prompt)));
      expect(texts.size, u.id).toBeGreaterThanOrEqual(95);
    }
    const right = Array.from({ length: 300 }, (_, i) => deskSheet(change, i + 1).answer[2]!.text.includes('the head is right')).filter(Boolean).length;
    expect(right).toBeGreaterThan(45);
    expect(right).toBeLessThan(255);
  });
});
