/** Shared by the written questions of V13 to V16: factors to four places, a table by years, and a case of remarks to be judged. */
import { onEdge } from '@/generators/V/V13.shared';
import type { Rng } from '@/generators/rng';
import type { DeskSheet, DeskUnit } from '../types';
import { step, unitsFor } from './kit';

export { annuity4, f4, factors4, pickTerms } from '@/generators/V/V13.shared';
export * from './V01.kit';
export { agrees, inr, num, step, unitsFor } from './kit';
export { onEdge };

export interface Remark {
  say: string;
  /** 'Right', 'Wrong' or 'Partly right'. */
  verdict: string;
  reason: string;
  example: string;
  /** What the guide looks for. */
  look: string;
  show: string;
}
interface Case {
  topic: string;
  n: number;
  title: string;
  asks: string;
  /** Opening of the question for each setting; ends with the remarks. */
  openings: readonly string[];
  remarks: readonly Remark[];
  /** The last task (1 mark), its answer, and what the guide looks for. */
  last: { task: string; head: string; text: string; look: string };
}

/** Four remarks out of a longer list, each worth 1½ marks, and a closing task worth 1. */
export function remarksUnit({ topic, n, title, asks, openings, remarks, last }: Case): DeskUnit {
  const build = (rng: Rng): DeskSheet => {
    const opening = rng.pick(openings);
    const four = rng.shuffle([...remarks]).slice(0, 4);
    const letter = (i: number) => 'abcd'.charAt(i);
    return {
      prompt: { text: `${opening} Four remarks are made:\n${four.map((r, i) => `(${letter(i)}) “${r.say}”`).join('\n')}\n\nFor each remark, say whether it is right, give the reason, and add a small example or case (1½ marks each). ${last.task} (1 mark).` },
      conventions: ['Two or three sentences for each remark are enough.'],
      checkpoints: [],
      answer: [...four.map((r, i) => ({ text: `**(${letter(i)}) ${r.verdict}.** ${r.reason}\n**Example:** ${r.example}` })), { text: `**${last.head}**\n${last.text}` }],
      guide: [
        ...four.flatMap((r, i) => [step(1, `Remark (${letter(i)}), ${r.verdict.toLowerCase()}: ${r.look}`), step(0.5, `Remark (${letter(i)}): an example with ${r.show}`)]),
        step(1, last.look),
      ],
      watch: ['Say first whether the remark is right. A good reason without a verdict earns only a part of the marks.', 'An example of one or two lines is enough.', 'A remark can be right in one case and wrong in another. Then name the case.'],
    };
  };
  const verify = (s: DeskSheet): boolean => {
    const used = remarks.filter((r) => s.prompt.text.includes(r.say));
    return used.length === 4 && s.checkpoints.length === 0 && s.answer.length === 5 && s.guide.length === 9
      && used.every((r) => s.answer.some((a) => a.text.includes(r.reason) && a.text.includes(r.example) && a.text.includes(`${r.verdict}.**`)) && s.guide.some((g) => g.text.endsWith(r.look)));
  };
  return unitsFor(topic)(n, title, asks, { build, verify });
}
