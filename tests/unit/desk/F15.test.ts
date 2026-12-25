import { describe, expect, it } from 'vitest';
import { units } from '@/desk/P11/F15';
import type { DeskSheet } from '@/desk/types';
import { sweep } from './C22.kit';
import { deskSuite } from './desk.suite';

deskSuite(units, { theory: ['F15.d1', 'F15.d2'], noAccounts: units.map((u) => u.id) });
const all = (s: DeskSheet) => s.answer.map((a) => a.text).join('\n');

describe('the advice fits the case', () => {
  it('a firm without sales is sent to an angel and not to a bank; shares by website are refused', () => {
    const stages = new Set<boolean>();
    sweep(units[0]!, (s) => {
      const early = /hardly any sales/.test(s.prompt.text);
      stages.add(early);
      expect(/Bank loan: not suitable yet/.test(all(s))).toBe(early);
      expect(/Venture capital fund: too early/.test(all(s))).toBe(early);
      expect(all(s)).toMatch(/not allowed in India/);
    });
    expect(stages.size).toBe(2);
  });

  it('forfaiting is advised only where there is an export claim over years', () => {
    const kinds = new Set<boolean>();
    sweep(units[1]!, (s) => {
      const abroad = /export order, payable over four years/.test(s.prompt.text);
      kinds.add(abroad);
      expect(/forfaiting for the export notes/.test(all(s))).toBe(abroad);
      expect(all(s)).toMatch(/An operating lease suits/);
    });
    expect(kinds.size).toBe(2);
  });
});
