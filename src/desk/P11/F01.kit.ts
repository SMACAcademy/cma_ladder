/** Builder for the theory questions of F01 and F04 to F08: a firm with a story, a part in four points and a part in three. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet, DeskUnit } from '../types';
import { step, unitsFor } from './kit';

export interface Part {
  /** The question, without its letter and marks. */
  ask: string;
  title: string;
  /** One mark each. A point begins with its key word in bold. */
  points: readonly string[];
  /** One line for each point. */
  guide: readonly string[];
}
interface Story { firm: string; tells: string }
interface Theory<S extends Story> {
  stories: readonly S[];
  /** Parts of four points; one is asked. */
  first: (x: S) => readonly Part[];
  /** Parts of three points; one is asked. */
  second: (x: S) => readonly Part[];
  watch: readonly string[];
  conventions?: readonly string[];
}

const marked = (p: Part, letter: string): string => `(${letter}) ${p.ask} (${p.points.length} marks)`;
const answered = (p: Part, letter: string): { text: string } => ({ text: [`**(${letter}) ${p.title}**`, ...p.points.map((x, i) => `${i + 1}. ${x}`)].join('\n') });

export function theoryUnit<S extends Story>(topic: Parameters<typeof unitsFor>[0], no: number, title: string, summary: string, t: Theory<S>): DeskUnit {
  const find = (parts: readonly Part[], text: string) => parts.find((p) => text.includes(p.ask));
  return unitsFor(topic)(no, title, summary, {
    build(rng: Rng): DeskSheet {
      const x = rng.pick(t.stories);
      const [a, b] = [rng.pick(t.first(x)), rng.pick(t.second(x))];
      return {
        prompt: { text: `${x.tells}\n\n${marked(a, 'a')}\n${marked(b, 'b')}` },
        conventions: [...(t.conventions ?? []), 'Write in points. A reason or an example belongs to each point.'],
        checkpoints: [],
        answer: [answered(a, 'a'), answered(b, 'b')],
        guide: [...a.guide, ...b.guide].map((g) => step(1, g)),
        watch: [...t.watch],
      };
    },
    verify(s: DeskSheet): boolean {
      const x = t.stories.find((v) => s.prompt.text.startsWith(`${v.tells}\n`));
      if (x === undefined) return false;
      const [a, b] = [find(t.first(x), s.prompt.text), find(t.second(x), s.prompt.text)];
      const points = s.answer.flatMap((p) => p.text.split('\n')).filter((l) => /^\d\. \*\*/.test(l));
      return a?.points.length === 4 && b?.points.length === 3 && s.checkpoints.length === 0 && points.length === 7 && new Set(points).size === 7 && s.guide.length === 7;
    },
  });
}
