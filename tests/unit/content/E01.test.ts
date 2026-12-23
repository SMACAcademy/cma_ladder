import { describe, expect, it } from 'vitest';
import { pack } from '@/content/E/E01.pack';
import { templates } from '@/generators/E/E01';
import { GRID_ITEMS, MICRO_MACRO_ITEMS, POSITIVE_NORMATIVE_ITEMS } from '@/generators/E/E01.meaning';
import { DEFINITION_SCENES, METHOD_SCENES, PART_SCENES, WANT_ITEMS } from '@/generators/E/E01.words';
import { answerText, builderFor, topicSuite } from './E24.suite';

describe('E01 nature and scope of economics', () => {
  topicSuite(pack, templates, true);
});

describe('E01 word banks are keyed as planned', () => {
  const build = builderFor(templates);

  it('a micro question has one micro option, and a positive question one positive option', () => {
    for (let seed = 1; seed <= 200; seed++) {
      const m = build('E01.micro-or-macro', seed);
      const side = /studied in (\w+)\?/.exec(m.prompt.text)?.[1]?.toLowerCase();
      const of = (t: string) => MICRO_MACRO_ITEMS.find((i) => i.text === t)?.side.toLowerCase();
      expect(m.options.filter((o) => of(o.text) === side).map((o) => o.id)).toEqual([m.answer]);
      const p = build('E01.positive-or-normative', seed);
      const asked = /is a (positive|normative) statement/.exec(p.prompt.text)?.[1];
      expect(POSITIVE_NORMATIVE_ITEMS.find((i) => i.text === answerText(p))?.side.toLowerCase()).toBe(asked);
    }
  });

  it('statements that say ought, should or fair are normative', () => {
    for (const s of [...POSITIVE_NORMATIVE_ITEMS.map((i) => ({ text: i.text, side: i.side })), ...GRID_ITEMS.map((i) => ({ text: i.text, side: i.a }))]) {
      if (/\b(ought|should|unfair)\b/.test(s.text)) expect(s.side, s.text).toBe('Normative');
    }
  });

  it('definitions, parts and methods follow their marker words', () => {
    for (const s of DEFINITION_SCENES) {
      if (/alternative uses/.test(s.text) && !/future|time/.test(s.text)) expect(s.is, s.text).toBe('scarcity');
      if (/well-being|welfare/.test(s.text)) expect(s.is, s.text).toBe('welfare');
    }
    for (const s of PART_SCENES) if (/\b(rent|wage|interest|profit)s?\b/i.test(s.text)) expect(s.is, s.text).toBe('distribution');
    expect(METHOD_SCENES.filter((s) => s.is === 'deductive').length).toBeGreaterThanOrEqual(4);
    expect(METHOD_SCENES.filter((s) => s.is === 'inductive').length).toBeGreaterThanOrEqual(4);
    expect(WANT_ITEMS.filter((i) => i.in).length).toBeGreaterThanOrEqual(4);
  });
});
