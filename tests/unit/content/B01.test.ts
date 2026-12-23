import { describe, expect, it } from 'vitest';
import { pack } from '@/content/B/B01.pack';
import { templates } from '@/generators/B/B01';
import { CS_SCENES, ELEMENT_SCENES, FEEDBACK_SCENES } from '@/generators/B/B01.bank';
import { answerOf, build, find, templateChecks } from './B01.kit';

templateChecks('B01', templates, pack);

const PROCESS_ORDER = [/forms an idea/, /is encoded/, /sent through a channel/, /gets the message/, /is decoded/, /Feedback goes/];
const place = (s: string) => PROCESS_ORDER.findIndex((r) => r.test(s));

describe('B01 answers worked again from the printed question', () => {
  it('process-order follows the order of the process', () => {
    for (let seed = 1; seed <= 150; seed++) {
      const q = build(find(templates, 'B01.process-order'), seed);
      const rows = [...(q.prompt.tables?.[0]?.rows ?? [])].sort((a, b) => place(a[1] ?? '') - place(b[1] ?? ''));
      expect(answerOf(q), `seed ${seed}`).toBe(rows.map((r) => r[0]).join(', '));
    }
  });

  it('next-step names the neighbour asked for', () => {
    for (let seed = 1; seed <= 150; seed++) {
      const q = build(find(templates, 'B01.next-step'), seed);
      const m = /immediately (after|before) “(.+)”/.exec(q.prompt.text);
      expect(place(answerOf(q)), `seed ${seed}`).toBe(place(m?.[2] ?? '') + (m?.[1] === 'after' ? 1 : -1));
    }
  });

  it('feedback scenes: words about the future mean feedforward, words of correction mean negative', () => {
    for (const [text, is] of FEEDBACK_SCENES) {
      const future = /\b(next|coming|tomorrow|From next)\b/.test(text);
      const correcting = /left out|interrupted|late|do not|avoid|stop/.test(text);
      expect(is, text).toBe(`${correcting ? 'n' : 'p'}f${future ? 'f' : ''}`);
    }
  });

  it('every element and every C with a scene is asked', () => {
    expect(new Set(ELEMENT_SCENES.map((s) => s[1])).size).toBe(8);
    expect(new Set(CS_SCENES.map((s) => s[1])).size).toBe(8);
  });
});
