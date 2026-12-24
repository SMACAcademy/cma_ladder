/** The theory questions of A65 to A68: four points on the main rules of the topic, then three on one of several shorter questions. */
import type { DeskSheet, DeskUnit } from '../types';
import { pickCompany } from './company.kit';
import { step, unitsFor } from './kit';

export interface Part {
  /** The question without its letter and marks. */
  ask: string;
  title: string;
  /** '**Heading.** One to three sentences.' */
  points: readonly string[];
  /** One line for each point. */
  guide: readonly string[];
}

const WORK = ['makes school bags', 'runs tea gardens', 'makes water pumps', 'builds small houses', 'makes glass bottles'] as const;
const list = (letter: string, p: Part) => ({ text: [`**(${letter}) ${p.title}**`, ...p.points.map((x, i) => `${i + 1}. ${x}`)].join('\n') });

export function theoryOf(
  topicId: string,
  n: number,
  title: string,
  asks: string,
  q: { why: string; main: Part; seconds: readonly Part[]; watch: string[] },
): DeskUnit {
  const lead = `(a) ${q.main.ask} (4 marks)`;
  return unitsFor(topicId)(n, title, asks, {
    build(rng): DeskSheet {
      const b = rng.pick(q.seconds);
      return {
        prompt: { text: `${pickCompany(rng)} ${rng.pick(WORK)}. ${q.why}\n\n${lead}\n(b) ${b.ask} (3 marks)` },
        conventions: ['Take the law as in force in December 2026.', 'Give each point one to three sentences.'],
        checkpoints: [],
        answer: [list('a', q.main), list('b', b)],
        guide: [...q.main.guide.map((g) => step(1, `Part (a): ${g}`)), ...b.guide.map((g) => step(1, `Part (b): ${g}`))],
        watch: q.watch,
      };
    },
    verify(s) {
      const points = s.answer.flatMap((p) => p.text.split('\n')).filter((l) => /^\d\. /.test(l));
      return s.prompt.text.includes(lead) && s.checkpoints.length === 0 && new Set(points).size === 7 && s.guide.length === 7 && s.guide.every((g) => g.marks === 1);
    },
  });
}
