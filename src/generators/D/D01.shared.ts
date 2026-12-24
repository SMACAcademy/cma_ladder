/** Shared by the data topics (D01 to D09): the builders of the costing topics, formats for shares and scores, and questions on the order of steps. */
import { toDecimals } from '@/engine/math/round';
import { rich } from '@/content/rich';
import type { McqQuestion } from '@/content/types';
import type { Template } from '../api';
import type { Rng } from '../rng';
import { textMcq, type McqBody, type OptionFormat } from '../shared/objective';
import { answerText, err, meta, withRetries, type Head } from '../C/costing.shared';

export {
  COUNT, PERCENT, RUPEES, amounts, answerText, cell, classifyTemplate, computedTextTemplate, count, err, fact, factTemplate, figureTemplate, grab, item, matchTemplate, percents, pickFirm,
  pickTemplate, rupees, sceneTemplate, statementsTemplate, sum, tfTemplate, val, withRetries,
  type Fact, type FigureParts, type Item, type Scene,
} from '../C/costing.shared';
export { twoMarks } from '../C/C10.shared';

const format = (dp: number, unit: string, note: string): OptionFormat => ({ dp, text: (n) => `${toDecimals(n, dp)}${unit}`, roundingNote: note });
export const PERCENT_0 = format(0, '%', 'Rates in the options are rounded to the nearest whole per cent.');
export const PERCENT_1 = format(1, '%', 'Rates in the options are rounded to one decimal place.');
export const PLAIN_1 = format(1, '', 'Figures in the options are rounded to one decimal place.');
export const PLAIN_2 = format(2, '', 'Figures in the options are rounded to two decimal places.');
export const PLAIN_3 = format(3, '', 'Figures in the options are rounded to three decimal places.');

/** Clears the noise that decimals leave behind. */
export const tidy = (x: number, dp = 8): number => Number(toDecimals(x, dp));
/** True when `x` has at most `dp` decimals. */
export const exact = (x: number, dp = 0): boolean => Math.abs(x * 10 ** dp - Math.round(x * 10 ** dp)) < 1e-7;

// ---------------------------------------------------------------- the order of steps

/** A piece of work whose steps have one sensible order, since each needs the one before. */
export interface Chain {
  /** 'A bank wants to know which loans may go bad.' */
  scene: string;
  /** Four or five steps in their right order. */
  steps: readonly string[];
  why: string;
}

const LETTERS = ['P', 'Q', 'R', 'S'] as const;
export const ORDER_NOTE = 'Each step needs the result of the one before it. Go by the sense, not by any list.';

/** Four steps of a chain in mixed order: which order makes sense? Wrong options exchange two steps. */
export function orderTemplate(h: Head & { chains: readonly Chain[]; hints: string[] }): Template<McqQuestion> {
  const ask = 'In which order should the steps be done?';
  const print = (scene: string, shown: readonly string[]) => `${scene}\n\n${shown.map((s, i) => `${LETTERS[i as 0]}. ${s}`).join('\n')}\n\n${ask}`;
  const say = (order: readonly number[], shown: readonly string[], steps: readonly string[]) => order.map((i) => LETTERS[shown.indexOf(steps[i] as string) as 0]).join(', ');
  return {
    ...meta(h, 'mcq', 1),
    generate: withRetries((rng: Rng): McqBody | null => {
      const c = rng.pick(h.chains);
      const drop = c.steps.length > 4 ? rng.int(0, c.steps.length - 1) : -1;
      const steps = c.steps.filter((_, i) => i !== drop);
      const shown = rng.shuffle(steps);
      const right = [0, 1, 2, 3];
      const swapped = (a: number, b: number, key?: true) => {
        const o = right.map((i) => (i === a ? b : i === b ? a : i));
        return err(say(o, shown, steps), `Exchanged two steps: “${steps[a]}” and “${steps[b]}”.`, `“${steps[a]}” has to come first. ${c.why}`, key);
      };
      const near = rng.pick([0, 1, 2]);
      const rest = rng.shuffle([[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]].filter(([a, b]) => !(a === near && b === near + 1))) as [number, number][];
      return textMcq(rng, {
        prompt: rich(print(c.scene, shown)),
        conventions: [ORDER_NOTE],
        hints: h.hints,
        working: steps.map((s, i) => ({ title: `Step ${i + 1}: ${LETTERS[shown.indexOf(s) as 0]}`, text: s })),
        explanation: c.why,
        correct: say(right, shown, steps),
        errors: [swapped(near, near + 1, true), swapped(...(rest[0] as [number, number])), swapped(...(rest[1] as [number, number]))],
      });
    }),
    verify(q) {
      const shown = [...q.prompt.text.matchAll(/^[PQRS]\. (.+)$/gm)].map((m) => m[1] as string);
      const c = h.chains.find((x) => q.prompt.text.startsWith(`${x.scene}\n`));
      if (c === undefined || shown.length !== 4 || shown.some((s) => !c.steps.includes(s))) return false;
      const want = shown.map((s, i) => [c.steps.indexOf(s), LETTERS[i as 0]] as const).sort((a, b) => a[0] - b[0]).map((x) => x[1]).join(', ');
      return answerText(q) === want && q.options.length === 4 && q.errors.length === 3 && q.errors.filter((e) => e.key === true).length === 1;
    },
  };
}
