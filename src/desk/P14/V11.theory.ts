/** V11.d4: a report full of faults. Four of them must be found and put right, then one of three shorter questions. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { step, unitsFor } from './kit';

interface Fault { line: string; name: string; right: string; mark: string }
const FAULTS: readonly Fault[] = [
  { line: 'The price has a margin of 4%. This means that the project fails with a chance of 4%.', name: 'A margin is no chance', right: 'It says how far the price may fall before the NPV is nil. How likely such a fall is must be judged separately.', mark: 'margin read as a chance' },
  { line: 'Power has a margin of 55% and is therefore our greatest risk. The price, with 4%, is quite safe.', name: 'The ranking is upside down', right: 'A small margin means danger. A fall of 4% in the price ends the NPV, while power could become dearer by more than half.', mark: 'large margin taken for a large danger' },
  { line: 'Units sold were tested against sales receipts, just like the price.', name: 'Wrong sum behind the units', right: 'With fewer units, variable costs fall as well. The NPV must be set against contribution. The margin of the units is larger than reported.', mark: 'units set against receipts, not contribution' },
  { line: 'The NPV is after tax. We divided it by receipts before tax.', name: 'Tax on one side only', right: 'Both sides must be after tax. The state bears a part of lost receipts, so the true margin is larger than reported.', mark: 'NPV after tax set against sums before tax' },
  { line: 'Since the price may fall by 4% and the units by 10%, both may do so at the same time.', name: 'Two single tests read as one', right: 'Each margin was found with everything else as planned. After the first change nothing is left for the second one. Both together need a scenario.', mark: 'margins of two factors used together' },
  { line: 'In our best case, price, units and quality are all at their highest, and costs at their lowest.', name: 'A best case that tells no story', right: 'A higher price usually costs some buyers, and higher quality costs money. The figures of a case must fit together.', mark: 'best case with figures that do not fit together' },
  { line: 'The base case shows a gain, so the project gains on average.', name: 'Base case taken for the average', right: 'The average weighs all cases with their chances. A deep loss in the worst case can pull it below nil.', mark: 'base case taken for the average' },
  { line: 'Nothing worse than our worst case can happen.', name: 'Too much trust in the worst case', right: 'It is only the worst that the planners thought of. Other events can be worse, and what lies between the cases is not shown either.', mark: 'worst case taken for the limit of what can happen' },
  { line: 'To be careful, we raised the discount rate in the worst case as well.', name: 'Risk counted twice', right: 'The bad figures already show the risk. A higher rate on top of them makes the case look worse than its story.', mark: 'higher rate on top of bad figures' },
];
const FIRMS: readonly { firm: string; plan: string; link: string; act: string }[] = [
  { firm: 'Nihara Pools', plan: 'an indoor swimming bath', link: 'a cold winter lowers the number of visitors and raises the cost of heating', act: 'sell season tickets for several years at a fixed price' },
  { firm: 'Sukhasan Buses', plan: 'a night bus service', link: 'dearer fuel raises costs, and it also drives car owners onto the buses', act: 'agree a fare that follows the price of fuel' },
  { firm: 'Bhumija Labs', plan: 'a laboratory for soil tests', link: 'a poor harvest lowers the number of tests and the price that farmers can pay', act: 'sign a contract with a state office for tests at a fixed price' },
  { firm: 'Ujjwala Opticals', plan: 'a workshop for spectacle lenses', link: 'a weaker rupee makes glass from abroad dearer, but also keeps foreign lenses out', act: 'sign contracts with opticians for lenses at a fixed price' },
];

interface Part { ask: string; title: string; points: string[]; guide: string[] }
const SECOND: Record<'link' | 'use' | 'more', (x: (typeof FIRMS)[number]) => Part> = {
  link: (x) => ({
    ask: `(b) It is also known that ${x.link}. Why is a test of single factors not enough here, and what should be done instead? Give three points. (3 marks)`,
    title: '(b) Factors that hang together',
    points: [
      `**The factors are linked.** Here ${x.link}. A test of one factor leaves the other where it was, which will not happen.`,
      '**Work out a scenario.** Describe the event, change every factor that it touches, and find the NPV of the whole case.',
      '**Keep the single tests as well.** They show which estimate matters most and where more research pays. The two methods answer different questions.',
    ],
    guide: [`Link named from the case: ${x.link}`, 'A scenario that changes all linked factors together', 'Single tests still show which estimate matters most'],
  }),
  use: (x) => ({
    ask: '(b) The price has the smallest margin. What can the firm do with this result before it spends the money? Give three points. (3 marks)',
    title: '(b) Using the result',
    points: [
      '**Check the estimate.** Research is worth most where a small error turns the decision. Here this is the price.',
      '**Ask what may really happen.** Set the margin beside the change that is thought possible. Only a change beyond the margin ends the project.',
      `**Make the weak spot firmer.** A contract, a partner or a cover can limit the change. ${x.firm} could, for example, ${x.act}. If nothing helps, the board should weigh the plan with its open risk.`,
    ],
    guide: ['Better research on the price', 'Margin compared with the change that is thought possible', `A step that limits the risk, such as to ${x.act}`],
  }),
  more: () => ({
    ask: '(b) The board asks for the chance of a loss. Why can neither method give it, and what would? Give three points. (3 marks)',
    title: '(b) The chance of a loss',
    points: [
      '**A sensitivity test knows no chances.** It finds the distance to an NPV of nil, one factor at a time.',
      '**Three cases are three points.** Even with chances on them, all other results are left out. The share of losses among three cases says little.',
      '**A simulation can give it.** Each uncertain factor gets a range with chances. A computer draws them again and again and counts how often the NPV is below nil. The answer is as good as the chances put in.',
    ],
    guide: ['Sensitivity gives distances, not chances', 'Three cases leave out all other results', 'Simulation with a range and chances for each factor'],
  }),
};

function build(rng: Rng): DeskSheet {
  const x = rng.pick(FIRMS);
  const second = SECOND[rng.pick(['link', 'use', 'more'] as const)](x);
  const faults = rng.shuffle(FAULTS).slice(0, 4);
  return {
    prompt: {
      text: `${x.firm} plans ${x.plan}. A report on the risks of the plan contains these sentences:\n${faults.map((f) => `- “${f.line}”`).join('\n')}\n\n(a) Each sentence contains a fault. Name it and put it right. (4 marks)\n${second.ask}`,
    },
    conventions: ['Answer in full sentences. No figures need to be worked out.'],
    checkpoints: [],
    answer: [
      { text: ['**(a) Four faults**', ...faults.map((f, i) => `${i + 1}. **${f.name}.** ${f.right}`)].join('\n') },
      { text: [`**${second.title}**`, ...second.points.map((p, i) => `${i + 1}. ${p}`)].join('\n') },
    ],
    guide: [...faults.map((f) => step(1, `Part (a): ${f.mark}, with the correction`)), ...second.guide.map((t) => step(1, `Part (b): ${t.charAt(0).toLowerCase()}${t.slice(1)}`))],
    watch: [
      'Say what is right as well as what is wrong. A named fault alone earns only a part of the marks.',
      'Ask of each sentence: which sum moves with the factor, and is it a distance or a chance?',
      'Use the facts of the case in part (b) where they help.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const found = FAULTS.filter((f) => s.prompt.text.includes(`“${f.line}”`));
  const points = s.answer.flatMap((p) => p.text.split('\n')).filter((l) => /^\d\. /.test(l));
  return found.length === 4 && s.checkpoints.length === 0 && points.length === 7 && new Set(points).size === 7 && s.guide.length === 7 && s.guide.every((g) => g.marks === 1) && found.every((f) => points.some((p) => p.includes(f.right))) && FIRMS.some((x) => s.prompt.text.startsWith(x.firm));
}

export const theoryUnit = unitsFor('V11')(4, 'Case: a report full of faults', 'Finding and correcting four faults in a report on sensitivity and scenarios, then linked factors, use of the result, or the chance of a loss', { build, verify });
