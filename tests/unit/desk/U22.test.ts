import { describe, expect, it } from 'vitest';
import { units } from '@/desk/P10/U22';
import { answerTextOf, sweep, theoryDesk } from './U01.kit';

const rs = (t: string) => [...t.matchAll(/₹ ([\d,]*\d)/g)].map((m) => Number(m[1]!.replace(/,/g, '')));
const line = (text: string, head: string) => text.split('\n').find((l) => l.includes(`**${head}**`))!;

describe('U22 desk units', () => {
  theoryDesk(units);

  it('the auditor follows the Act', () => {
    const seen = new Set<boolean>();
    sweep(units[0]!, (s) => {
      const old = s.prompt.text.includes('1912');
      expect(answerTextOf(s).includes('Registrar audits')).toBe(old);
      expect(answerTextOf(s).includes('within six months')).toBe(!old);
      seen.add(old);
    });
    expect(seen.size).toBe(2);
  });

  it('deposits: outsiders are a question of the bye-laws under the Act of 1912, and a breach in a multi-State society', () => {
    const seen = new Set<string>();
    sweep(units[0]!, (s) => {
      const multi = s.prompt.text.includes('Act, 2002');
      if (/deposits from outsiders were above the limit/.test(s.prompt.text)) { expect(multi).toBe(false); seen.add('1912'); }
      if (/took deposits of ₹ 90 lakh/.test(s.prompt.text)) { expect(multi).toBe(true); expect(answerTextOf(s)).toContain('only from its voting members'); seen.add('2002'); }
    });
    expect(seen.size).toBe(2);
  });

  it('what is set aside and what is left make up the corrected profit', () => {
    sweep(units[1]!, (s) => {
      const text = answerTextOf(s);
      const [net, aside, left] = ['Corrected net profit', 'Set aside', 'Left'].map((h) => rs(line(text, h)).at(-1)!) as [number, number, number];
      expect(aside + left).toBe(net);
      expect(net).toBeLessThan(rs(s.prompt.text)[0]!);
      // Without this fact a society in profit would owe 1% more (section 63A).
      expect(s.conventions.join(' ')).toMatch(/loss two years ago.*rehabilitation fund/);
    });
  });

  it('the kinds of public audit fit the words of the facts', () => {
    const want: [RegExp, string][] = [[/councillor/, 'Propriety'], [/without the tender/, 'Regularity'], [/no water/, 'effectiveness'], [/stand idle/, 'efficiency'], [/yearly accounts/, 'Financial'], [/twice the price/, 'economy']];
    const seen = new Set<string>();
    sweep(units[2]!, (s) => {
      const facts = [...s.prompt.text.matchAll(/^\((i|ii|iii)\) (.+)$/gm)];
      expect(facts).toHaveLength(3);
      for (const [, no, fact] of facts) {
        const [, kind] = want.find(([re]) => re.test(fact!))!;
        expect(answerTextOf(s).split('\n').find((l) => l.includes(`**(${no})`))).toContain(kind);
        seen.add(kind);
      }
    });
    expect(seen.size).toBe(6);
  });
});
