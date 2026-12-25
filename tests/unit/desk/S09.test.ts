import { describe, expect, it } from 'vitest';
import { units } from '@/desk/P09/S09';
import { deskSuite } from './desk.suite';
import { sweep, values } from './C22.kit';
import { theorySuite } from './S01.kit';

deskSuite(units, { theory: ['S09.d2', 'S09.d3'], noAccounts: units.map((u) => u.id) });
theorySuite(units.slice(1), { scenes: 5, ends: 3 });

const n = (s: string) => Number(s.replace(/[*,%₹\s]/g, '').replace(/^\((.*)\)$/, '-$1'));

describe('S09.d1 worked from the printed figures', () => {
  it('places each unit by share and growth, and the cash table adds up', () => sweep(units[0]!, (s) => {
    const [markets, cash] = s.prompt.tables!;
    const c = values(s);
    const met = new Set<string>();
    markets!.rows.forEach((r, i) => {
      const [name, last, now, own, rival] = [r[0]!, ...r.slice(1).map(n)] as [string, number, number, number, number];
      const [share, growth] = [own / rival, (now / last - 1) * 100];
      expect(own + rival).toBeLessThan(now);
      const cell = growth > 10 ? (share > 1 ? 'star' : 'question mark') : share > 1 ? 'cash cow' : 'dog';
      met.add(cell);
      expect(s.answer[1]!.text).toContain(`${i + 1}. **${name}: ${cell}**`);
      const shown = s.answer[0]!.tables![0]!.rows[i]!;
      expect(n(shown[1]!.split('= ')[1]!)).toBeCloseTo(share, 9);
      expect(n(shown[2]!.split('= ')[1]!)).toBeCloseTo(growth, 6);
    });
    expect(met.size).toBe(4);
    const rows = s.answer[2]!.tables![0]!.rows;
    for (const r of rows) expect(n(r[1]!) - n(r[2]!)).toBe(n(r[3]!));
    const lacks = cash!.rows.reduce((a, r) => a + n(r[2]!) - n(r[1]!), 0);
    expect(c.raise).toBe(lacks);
    expect(c.after).toBeLessThan(c.raise!);
  }));
});
