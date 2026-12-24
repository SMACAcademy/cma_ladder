import { describe, expect, it } from 'vitest';
import { units } from '@/desk/P10/A74';
import { deskSuite } from './desk.suite';

describe('the written questions of A74', () => {
  it('are numbered in order', () => expect(units.map((u) => u.id)).toEqual(['A74.d1', 'A74.d2', 'A74.d3', 'A74.d4']));
  deskSuite(units, { theory: ['A74.d4'], noAccounts: ['A74.d1', 'A74.d2', 'A74.d3'] });
});
