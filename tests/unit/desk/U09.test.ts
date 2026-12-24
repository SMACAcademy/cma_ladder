import { describe, expect, it } from 'vitest';
import { units } from '@/desk/P10/U09';
import { sweep, theoryDesk } from './U01.kit';

const dates = (s: string) => [...s.matchAll(/\d+ [A-Z][a-z]+ \d{4}/g)].map((m) => Date.parse(`${m[0]} UTC`));

describe('the written questions of U09', () => {
  theoryDesk(units);

  it('each of the sixteen cases is decided by its own words', () => {
    const seen = new Set<string>();
    sweep(units[0]!, (s) => {
      [...s.prompt.text.matchAll(/^\((?:i|ii|iii|iv)\) (.*)$/gm)].forEach((m, i) => {
        const c = m[1]!;
        const good = /20 July|fixed the fee|nobody asked them to ratify|broke up|died in May/.test(c);
        expect(s.answer[0]!.text.split('\n')[i + 1], c).toMatch(good ? /, (valid|fee is valid|office goes on|old auditor continues|no meeting needed)\*\*/ : /, (not |claim fails|notice too late)/);
        seen.add(c);
      });
    });
    expect(seen.size).toBe(16);
  });

  it('dates of a removal: 30 days from the resolution, 60 from the approval', () => sweep(units[1]!, (s) => {
    const [resolved, got] = dates(s.prompt.text);
    const [, apply, , meet] = dates(s.answer[1]!.text);
    expect((apply! - resolved!) / 86_400_000).toBe(30);
    expect((meet! - got!) / 86_400_000).toBe(60);
  }));

  it('rotation: the limits are applied afresh to each row', () => {
    const seen = new Set<string>();
    sweep(units[2]!, (s) => {
      const out = s.answer[0]!.tables![0]!.rows;
      s.prompt.tables![0]!.rows.forEach(([, kind, capital, loans], i) => {
        const yes = kind === 'Listed' || (kind === 'Unlisted public' && Number(capital) >= 10) || (kind === 'Private' && Number(capital) >= 50) || (kind !== 'Small private' && Number(loans) >= 50);
        expect(out[i]![1], `${kind} ${capital} ${loans}`).toBe(yes ? 'Yes' : 'No');
        seen.add(`${kind}${yes}`);
      });
    });
    expect(seen.size).toBe(6);
  });
});
