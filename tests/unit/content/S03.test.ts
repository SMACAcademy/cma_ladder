import { describe, expect, it } from 'vitest';
import { pack } from '@/content/S/S03.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/S/S03';
import { CHANGE, GOALS, KOTTER_SCENES, PERSONAL, RESIST } from '@/generators/S/S03.change';
import { EQ_SCENES, LEADERS, PEOPLE, TALK } from '@/generators/S/S03.people';
import { answerOf, build, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';
import { bankSuite } from './S01.kit';

/** The models written out once more, by their first letters. */
const ORDERS: Record<string, string> = {
  'Lewin’s model': 'unfreeze change refreeze',
  ADKAR: 'awareness desire knowledge ability reinforcement',
  'Kotter’s eight steps': 'create build form enlist enable generate sustain institute',
  'Satir’s model': 'late-status-quo resistance chaos integration new-status-quo',
  'Bridges’ transition model': 'ending neutral-zone new-beginning',
};

describe('S03 organisational genomics, and goals of people and firm: templates', () => {
  templateSuite(templates, { atLeast: 21, concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8'], figures: {} });
  intermediateChecks(templates, pack);
  bankSuite(templates, { facts: { PEOPLE, LEADERS, CHANGE, GOALS }, scenes: { TALK, EQ_SCENES, RESIST, PERSONAL } });

  it('order of steps: the answer is a stretch of the model, and every model comes up', () => {
    const seen = new Set<string>();
    for (let seed = 1; seed <= 200; seed++) {
      const q = build<McqQuestion>(templates, 'S03.steps-in-the-right-order', seed);
      const name = /\*\*(.+?)\*\*/.exec(q.prompt.text)![1]!;
      seen.add(name);
      expect(ORDERS[name]!.replaceAll(' ', ', ').replaceAll('-', ' ')).toContain(answerOf(q));
    }
    expect([...seen].sort()).toEqual(Object.keys(ORDERS).sort());
  });

  it('Kotter: each of the eight steps is the answer of two scenes', () => {
    const counts = new Map<string, number>();
    for (const s of KOTTER_SCENES) counts.set(s.correct, (counts.get(s.correct) ?? 0) + 1);
    expect([...counts.values()]).toEqual([2, 2, 2, 2, 2, 2, 2, 2]);
    for (const s of KOTTER_SCENES) expect(new Set([s.correct, ...s.wrong.map((w) => w.value)]).size).toBe(4);
  });
});
