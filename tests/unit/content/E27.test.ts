import { describe, expect, it } from 'vitest';
import { pack } from '@/content/E/E27.pack';
import { templates } from '@/generators/E/E27';
import { ALL_FACTORS, EFFECT_SCENES, LIMIT_SCENES, MACRO_ITEMS, OUTSIDE_ITEMS } from '@/generators/E/E27.words';
import { answerText, builderFor, topicSuite } from './E24.suite';

describe('E27 PESTEL analysis', () => {
  topicSuite(pack, templates, true);
});

describe('E27 answers looked up again from the printed question', () => {
  const build = builderFor(templates);
  const NAMES = { P: 'Political', E: 'Economic', S: 'Societal', T: 'Technological', N: 'Environmental', L: 'Legal' } as const;

  it('each event is keyed to its own factor in all three kinds of question', () => {
    for (let seed = 1; seed <= 300; seed++) {
      for (const tag of ['political-legal', 'economic-societal', 'technological-environmental']) {
        const one = build(`E27.${tag}`, seed);
        const scene = ALL_FACTORS.find((s) => one.prompt.text.includes(s.text));
        expect(answerText(one), one.prompt.text).toBe(NAMES[scene?.is ?? 'P']);

        const many = build(`E27.find-${tag}`, seed);
        const wanted = /\*\*(\w+)\*\*/.exec(many.prompt.text)?.[1];
        const fits = many.options.filter((o) => NAMES[ALL_FACTORS.find((s) => s.text === o.text)?.is ?? 'P'].toLowerCase() === wanted);
        expect(fits.map((o) => o.text), many.prompt.text).toEqual([answerText(many)]);

        const pair = build(`E27.pair-${tag}`, seed);
        const inOrder = ALL_FACTORS.filter((s) => pair.prompt.text.includes(s.text)).sort((a, b) => pair.prompt.text.indexOf(a.text) - pair.prompt.text.indexOf(b.text));
        expect(answerText(pair)).toBe(`(i) ${NAMES[inOrder[0]?.is ?? 'P']}; (ii) ${NAMES[inOrder[1]?.is ?? 'P']}`);
      }
    }
  });

  it('the banks are balanced', () => {
    for (const f of ['P', 'E', 'S', 'T', 'N', 'L'] as const) expect(ALL_FACTORS.filter((s) => s.is === f).length, f).toBeGreaterThanOrEqual(5);
    for (const f of ['OO', 'TT', 'OT', 'TO'] as const) expect(EFFECT_SCENES.filter((s) => s.is === f), f).toHaveLength(3);
    for (const f of ['old', 'overlap', 'rank', 'micro', 'opinion', 'inside', 'action'] as const) expect(LIMIT_SCENES.filter((s) => s.is === f), f).toHaveLength(2);
    for (const items of [MACRO_ITEMS, OUTSIDE_ITEMS]) expect(items.filter((s) => s.in)).toHaveLength(5);
  });
});
