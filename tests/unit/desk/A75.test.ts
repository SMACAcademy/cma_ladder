import { describe, expect, it } from 'vitest';
import { deskSheet } from '@/desk/desk';
import { units } from '@/desk/P10/A75';
import { deskSuite } from './desk.suite';

describe('the written questions of A75', () => {
  it('are numbered in order', () => expect(units.map((u) => u.id)).toEqual(['A75.d1', 'A75.d2', 'A75.d3', 'A75.d4']));
  it('the first says where the right-of-use asset goes, as Ind AS 116 leaves a choice', () => expect(deskSheet(units[0] as (typeof units)[number], 3).conventions.join(' ')).toContain('line of its own'));
  deskSuite(units, { theory: ['A75.d4'], noAccounts: ['A75.d1', 'A75.d2', 'A75.d3'] });
});
