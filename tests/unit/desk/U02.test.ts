import { describe, expect, it } from 'vitest';
import { units } from '@/desk/P10/U02';
import { answerTextOf, sweep, theoryDesk } from './U01.kit';

describe('the written questions of U02', () => {
  theoryDesk(units);

  it('one remark is right, the others are answered from the Act', () => {
    const seen = new Set<boolean>();
    sweep(units[0]!, (s) => {
      const right = /wrote the reason in the file/.test(s.prompt.text);
      const text = answerTextOf(s);
      expect(text).toContain(right ? 'SA 230 asks for a record' : 'ection 143(');
      seen.add(right);
    });
    expect(seen.size).toBe(2);
  });

  it('five events get five standards', () => sweep(units[1]!, (s) => {
    const rows = s.answer[0]!.tables![0]!.rows;
    expect(new Set(rows.map((r) => r[0])).size).toBe(5);
    const at = (re: RegExp) => [...s.prompt.text.matchAll(/^\((?:i|ii|iii|iv|v)\) (.+)$/gm)].findIndex((m) => re.test(m[1] as string));
    for (const [re, no] of [[/burned down/, 'SA 560'], [/payroll company/, 'SA 402'], [/renew a loan/, 'SA 570'], [/another firm\.$/, 'SA 510']] as const) {
      const i = at(re);
      if (i >= 0) expect(rows[i]![0]).toBe(no);
    }
  }));
});
