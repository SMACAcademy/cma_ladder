import { expect, it } from 'vitest';
import { deskSheet } from '@/desk/desk';
import { units } from '@/desk/P09/S17';
import { deskSuite } from './desk.suite';
import { theorySuite } from './S01.kit';

deskSuite(units, { theory: units.map((u) => u.id) });
theorySuite(units, { scenes: 6, ends: 3 });

it('amounts with paise show two digits, and strangers are not sent text messages', () => {
  for (const u of units) for (let seed = 1; seed <= 200; seed++) {
    const s = deskSheet(u, seed);
    const all = s.prompt.text + s.answer.map((p) => p.text).join('\n');
    expect(all).not.toMatch(/₹ [\d,]+\.\d(?!\d)(?! lakh)/);
    expect(s.prompt.text).not.toContain('Text messages: cost');
  }
});
