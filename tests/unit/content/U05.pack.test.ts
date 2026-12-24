import { describe, expect, it } from 'vitest';
import { EXAMPLE, SMALL, pack } from '@/content/U/U05.pack';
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
    // A small company is exempt in any case; its limits were raised on 1 December 2025.
    expect(SMALL).toEqual({ capital: 10, turnover: 100 });
    expect(JSON.stringify(pack.lesson)).toContain('up to ₹ 10 crore and a turnover of up to ₹ 100 crore');
  });
});
