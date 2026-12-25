/** Shared by the written theory questions of the strategy topics (S01 onwards): one firm, a part of four points and one of several parts of three. */
import type { DeskSheet, DeskUnit } from '../types';
import { unitsFor } from './kit';
import { NO_FIGURES, guidePart, listPart, sevenPoints, type Part } from './T16.kit';

export type { Part } from './T16.kit';

/** For a sheet that asks for an objective or a target of the learner's own. */
export const OWN_FIGURES = 'Give each point two or three sentences. There is nothing to calculate. Where an aim or a target needs a figure, assume a sensible one.';

export interface SceneUnit<S> {
  title: string;
  asks: string;
  scenes: readonly S[];
  /** The opening of the question. It must differ from scene to scene. */
  opening: (s: S) => string;
  first: (s: S) => Part;
  seconds: readonly ((s: S) => Part)[];
  /** What the answer must take from the scene. */
  own: (s: S) => readonly string[];
  watch: string[];
  convention?: string;
}

export const sceneUnit = <S>(topicId: string, n: number, u: SceneUnit<S>): DeskUnit =>
  unitsFor(topicId)(n, u.title, u.asks, {
    build(rng): DeskSheet {
      const s = rng.pick(u.scenes);
      const [a, b] = [u.first(s), rng.pick(u.seconds)(s)];
      return {
        prompt: { text: `${u.opening(s)}\n\n${a.ask}\n${b.ask}` },
        conventions: [u.convention ?? NO_FIGURES],
        checkpoints: [],
        answer: [listPart(a), listPart(b)],
        guide: [...guidePart(a, 'a'), ...guidePart(b, 'b')],
        watch: u.watch,
      };
    },
    verify(sheet) {
      const s = u.scenes.find((x) => sheet.prompt.text.startsWith(`${u.opening(x)}\n`));
      if (s === undefined || !sevenPoints(sheet)) return false;
      const answer = sheet.answer.map((p) => p.text).join('\n');
      return u.own(s).every((t) => answer.includes(t)) && u.seconds.filter((f) => sheet.prompt.text.endsWith(`\n${f(s).ask}`)).length === 1;
    },
  });
