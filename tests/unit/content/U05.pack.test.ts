import { describe, expect, it } from 'vitest';
import { EXAMPLE, pack } from '@/content/U/U05.pack';
import { templates } from '@/generators/U/U05';
import { EXEMPT, LIMITS, grounds } from '@/generators/U/U05.law';
import { theoryPack } from './U01.suite';

describe('U05 topic pack', () => {
  theoryPack(pack, templates);

  it('the worked example follows the rule', () => {
    expect(Object.entries(EXAMPLE).map(([k, f]) => [k, grounds(f)])).toEqual([['P', []], ['Q', ['deposits']], ['R', ['borrowings']], ['S', ['listed']]]);
  });

  it('holds the limits in force in December 2026', () => {
    // Typed again from rule 13 of the Companies (Accounts) Rules, 2014 and from G.S.R. 583(E) of 13 June 2017.
    expect(LIMITS).toEqual({ capital: 50, turnover: 200, borrowings: 100, deposits: 25 });
    expect(EXEMPT).toEqual({ turnover: 50, borrowings: 25 });
  });
});
