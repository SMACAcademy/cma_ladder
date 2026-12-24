/** Shared by the written questions of A73 to A77: theory questions made of two parts, each worth 3½ marks. */
import type { RichText } from '@/content/types';
import type { Rng } from '@/generators/rng';
import type { DeskSheet, DeskUnit } from '../types';
import { step, unitsFor } from './kit';

export interface Part {
  /** The part of the question, without its letter: 'What is an exceptional item? Give two examples.' */
  ask: string;
  answer: RichText;
  /** What earns the marks: three points of 1 mark and one of ½, in the order of the answer. */
  points: readonly [string, string, string, string];
  watch: string;
}

/** A theory unit that draws two different parts of a bank. */
export function twoParts(topicId: string, n: number, title: string, asks: string, bank: readonly Part[], intro = ''): DeskUnit {
  const text = (parts: readonly Part[]) => `${intro}${parts.map((p, i) => `(${'ab'[i]}) ${p.ask} (3½ marks)`).join('\n\n')}`;
  return unitsFor(topicId)(n, title, asks, {
    build(rng: Rng): DeskSheet {
      const parts = rng.shuffle(bank).slice(0, 2);
      return {
        prompt: { text: text(parts) },
        conventions: ['Answer in short points. Any other sound point or example earns the mark as well.'],
        checkpoints: [],
        answer: parts.map((p, i) => ({ ...p.answer, text: `**(${'ab'[i]})** ${p.answer.text}` })),
        guide: parts.flatMap((p, i) => p.points.map((x, k) => step(k === 3 ? 0.5 : 1, `(${'ab'[i]}) ${x}`))),
        watch: parts.map((p) => p.watch),
      };
    },
    verify(s) {
      const found = bank.filter((p) => s.prompt.text.includes(p.ask));
      return found.length === 2 && s.guide.reduce((a, g) => a + g.marks, 0) === 7 && s.guide.every((g) => found.some((p) => p.points.some((x) => g.text.endsWith(x)))) && s.answer.length === 2;
    },
  });
}
