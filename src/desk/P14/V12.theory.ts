/** V12.d4: a board reads a report on 10,000 runs. What the figures say, and three weak points of the model with their cure. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { dec } from './V12.kit';
import { step, unitsFor } from './kit';

interface Weakness { note: string; name: string; cure: string; mark: string }
const WEAK: readonly Weakness[] = [
  { note: 'Sales and price were drawn from two separate tables, although the price falls whenever sales are poor.', name: 'A link is missing', cure: 'Poor sales and a low price come together, so deep losses are too rare in the model. The price should be drawn from a table that depends on the sales.', mark: 'missing link between sales and price' },
  { note: 'The runs were discounted at a rate with a full reward for risk, and the board is asked to judge the spread as well.', name: 'Risk is counted twice', cure: 'The rate has already charged for the risk. If the board weighs the spread, the runs should be discounted at the risk-free rate.', mark: 'risk both in the rate and in the spread' },
  { note: 'In every run the project goes on to the end of its planned life, even after years of losses.', name: 'The firm never reacts', cure: 'In truth it would sell or close early. Such a rule should be part of each run. The deep losses then become smaller.', mark: 'no way to stop early in the model' },
  { note: 'All chances were set by the sales manager alone, who wants the plan to go ahead.', name: 'One hopeful source for all chances', cure: 'The result is no better than these inputs. Records and a second opinion should be used, and the runs repeated with less hopeful chances.', mark: 'chances from one interested person' },
  { note: 'Runs with an NPV below −₹ 1 crore were taken out as “not realistic”.', name: 'Bad results were removed', cure: 'This makes the average too high and hides the danger that the board must see. All runs have to stay in. If a result is impossible, the model must be mended.', mark: 'runs with deep losses taken out' },
  { note: 'The planners know that a rival may open nearby, but this is not in the model.', name: 'A known danger was left out', cure: 'What is not in the model never comes up, however many runs are made. The rival should be added as an event with a chance.', mark: 'rival left out of the model' },
  { note: 'The outlay differs from run to run, but depreciation for tax is that of the planned outlay in all runs.', name: 'A figure does not follow the draw', cure: 'Depreciation has to be worked out from the outlay of each run. Otherwise the tax is wrong in every run with another outlay.', mark: 'depreciation not tied to the outlay drawn' },
];
const FIRMS = [
  { firm: 'Rajatha Circus', plan: 'a tent with 2,000 seats' },
  { firm: 'Chitrangada Studios', plan: 'a sound stage for films' },
  { firm: 'Ekalavya Sports', plan: 'an indoor range for archery' },
  { firm: 'Vihangam Kites', plan: 'a works for kites and gliders' },
] as const;

const money = (x: number) => `₹ ${x} lakh`;
const oneIn = (pct: number) => `one run in ${Math.round(100 / pct)}`;

function build(rng: Rng): DeskSheet | null {
  const x = rng.pick(FIRMS);
  const [mean, relative, share, loss] = [rng.step(20, 80, 5), rng.pick([0.6, 0.8, 1.2, 1.4]), rng.pick([10, 20, 25]), rng.step(10, 60, 5)];
  const sd = Math.round(mean * relative);
  if (sd !== mean * relative) return null;
  // Runs with and without a loss lie apart by at least this much of the variance, so the four figures must fit together.
  const between = ((share / (100 - share)) * (mean + loss) ** 2) / sd ** 2;
  if (between > 0.8 || between < 0.25) return null;
  const bears = rng.bool();
  const reserve = bears ? loss * 3 : Math.round(loss * 0.6);
  const weak = rng.shuffle(WEAK).slice(0, 3);
  const verdict = bears
    ? `The firm can bear ${money(reserve)}, so a usual loss would not end it.`
    : `The firm can bear only ${money(reserve)}, so already a usual loss would be too much for it.`;
  return {
    prompt: {
      text: `${x.firm} plans ${x.plan}. The board receives the results of a simulation with 10,000 runs. The firm can bear a loss of present value of up to ${money(reserve)}.\n\nThe notes to the report say:\n${weak.map((w) => `- ${w.note}`).join('\n')}\n\n(a) Explain to the board what each of the four figures in the table says about the plan. (4 marks)\n(b) Name the weak point behind each of the three notes, and say how to cure it. (3 marks)`,
      tables: [{ caption: 'Results of the runs', head: ['Figure', 'Result'], rows: [['Average NPV', money(mean)], ['Standard deviation of the NPV', money(sd)], ['Runs with an NPV below nil', `${share}%`], ['Average loss in these runs', money(loss)]] }],
    },
    conventions: ['Answer in full sentences. Use the figures of the case.'],
    checkpoints: [],
    answer: [
      { text: [
        '**(a) What the figures say**',
        `1. **Average NPV of ${money(mean)}.** If the plan could be carried out very often, it would bring this sum on average. It is carried out only once, so this is no forecast.`,
        `2. **Standard deviation of ${money(sd)}.** The runs typically lie about this far from the average, above or below. For each rupee of the average there is a risk of ₹ ${dec(sd / mean, 2)}. This is ${relative > 1 ? 'a wide' : 'a fairly wide'} spread.`,
        `3. **Loss in ${share}% of the runs.** In about ${oneIn(share)} the plan would destroy value. The figure is a chance only if the inputs of the model are right.`,
        `4. **Average loss of ${money(loss)}.** So much is lost when things go wrong. ${verdict} Some runs lose more than this average, so the board should ask for the deepest losses too.`,
      ].join('\n') },
      { text: ['**(b) Weak points and cures**', ...weak.map((w, i) => `${i + 1}. **${w.name}.** ${w.cure}`)].join('\n') },
    ],
    guide: [
      step(1, 'Part (a): average explained, and that it is no forecast for a single plan'),
      step(1, 'Part (a): spread explained, best with the risk for each rupee'),
      step(1, 'Part (a): share of losses explained as a chance that rests on the inputs'),
      step(1, `Part (a): average loss compared with the ${money(reserve)} that the firm can bear`),
      ...weak.map((w) => step(1, `Part (b): ${w.mark}, with a cure`)),
    ],
    watch: [
      'Do not only repeat the figures. Say what each one means for the firm.',
      'A cure must fit the fault. “More runs” cures none of these weak points.',
      'The method gives no rule for yes or no. Leave the decision with the board.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const found = WEAK.filter((w) => s.prompt.text.includes(`- ${w.note}`));
  const [mean, sd, share, loss] = (s.prompt.tables?.[0]?.rows ?? []).map((r) => Number(/[\d.]+/.exec(r[1] ?? '')?.[0]));
  const reserve = Number(/up to ₹ (\d+) lakh/.exec(s.prompt.text)?.[1]);
  const text = s.answer.map((p) => p.text).join('\n');
  const points = text.split('\n').filter((l) => /^\d\. /.test(l));
  return found.length === 3 && s.checkpoints.length === 0 && points.length === 7 && new Set(points).size === 7 && s.guide.length === 7 && s.guide.every((g) => g.marks === 1) &&
    found.every((w) => points.some((p) => p.includes(w.cure))) && text.includes(`a risk of ₹ ${dec((sd ?? NaN) / (mean ?? NaN), 2)}.`) && text.includes(`one run in ${Math.round(100 / (share ?? NaN))}`) &&
    text.includes(reserve >= (loss ?? NaN) ? 'would not end it' : 'too much for it') && FIRMS.some((x) => s.prompt.text.startsWith(x.firm));
}

export const theoryUnit = unitsFor('V12')(4, 'Case: a board reads 10,000 runs', 'What average, spread, share of losses and average loss say, and three weak points of the model with their cure', { build, verify });
