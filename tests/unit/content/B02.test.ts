import { describe, expect, it } from 'vitest';
import { pack } from '@/content/B/B02.pack';
import { templates } from '@/generators/B/B02';
import { BARRIER_EX, CHAIN_SCENES, CODE_EX, CODE_SCENES, FLOW_SCENES } from '@/generators/B/B02.bank';
import { answerOf, build, find, templateChecks } from './B01.kit';

templateChecks('B02', templates, pack);

/** Words that settle the code of a scene or an example, written apart from the bank. */
const CODE_WORDS: Record<string, RegExp> = {
  Kinesics: /nods|folds|shrug|smile|thumb/i,
  Haptics: /pat on|handshake|hand laid/i,
  Proxemics: /metres|circle|arm’s length|closer/i,
  Chronemics: /early|waiting|hour late|on the dot/i,
  Paralanguage: /low, flat voice|volume|pitch|whisper/i,
  Artifacts: /suit|badge/i,
};
const codeOf = (text: string) => Object.entries(CODE_WORDS).filter(([, r]) => r.test(text)).map(([c]) => c);

describe('B02 answers worked again from the printed question', () => {
  it('nonverbal-code: the key words of the scene point to the keyed code alone', () => {
    expect(CODE_SCENES.length).toBe(12);
    for (let seed = 1; seed <= 150; seed++) {
      const q = build(find(templates, 'B02.nonverbal-code'), seed);
      expect(codeOf(q.prompt.text), q.prompt.text).toEqual([answerOf(q)]);
    }
  });

  it('nonverbal-example: only the answer fits the code asked for', () => {
    for (const [, list] of Object.entries(CODE_EX)) for (const x of list) expect(codeOf(x), x).toHaveLength(1);
    for (let seed = 1; seed <= 150; seed++) {
      const q = build(find(templates, 'B02.nonverbal-example'), seed);
      const asked = Object.keys(CODE_WORDS).find((c) => q.prompt.text.toLowerCase().includes(c.toLowerCase()));
      expect(q.options.filter((o) => codeOf(o.text)[0] === asked).map((o) => o.id)).toEqual([q.answer]);
    }
  });

  it('nonverbal-match: each letter is paired with the row of its code', () => {
    for (let seed = 1; seed <= 100; seed++) {
      const q = build(find(templates, 'B02.nonverbal-match'), seed);
      const rows = q.prompt.tables?.[0]?.rows ?? [];
      const pairs = rows.map((r) => `${r[0]?.charAt(0)}-${rows.findIndex((x) => codeOf(x[1] ?? '')[0] === r[0]?.slice(3)) + 1}`);
      expect(answerOf(q), `seed ${seed}`).toBe(pairs.join(', '));
    }
  });

  it('flow scenes: equal rank means horizontal, and only diagonal scenes cross departments and levels', () => {
    for (const [text, is] of FLOW_SCENES) {
      const equal = /equal rank|same rank|equal in rank/.test(text);
      expect(is === 'side', text).toBe(equal);
    }
    expect(FLOW_SCENES.filter((s) => s[1] === 'diag').every((s) => /finance manager|sales officer|quality manager/.test(s[0]))).toBe(true);
  });

  it('chains and barriers have three or more scenes or examples each', () => {
    for (const c of ['single', 'gossip', 'prob', 'cluster']) expect(CHAIN_SCENES.filter((s) => s[1] === c).length, c).toBe(3);
    for (const c of ['phys', 'sem', 'psy', 'org']) expect(BARRIER_EX[c]?.length, c).toBeGreaterThanOrEqual(3);
  });
});
