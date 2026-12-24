/** V03.d4: a case of words. Four decisions on lives and exits; for each the fair comparison, the figure to leave out, and what to ask. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { step, unitsFor } from './kit';

const GROUPS = ['Shreyas group', 'Annapurna group', 'Himadri group', 'Kaustubh group', 'Dhanvi group', 'Pragati group'] as const;

interface Case {
  /** What is to be decided. */
  tell: string;
  way: string;
  out: string;
  ask: string;
  /** For the guide. */
  look: string;
  drop: string;
}
const CASES: Case[] = [
  { tell: 'The hospital needs one oxygen plant for ever. Make P lasts five years, make Q nine. The head of purchasing compares the two prices and adds that ₹ 6 lakh have been spent on tests of both makes.', way: 'Compare the equivalent annual costs. Like follows like without end, so the cost for each year is what counts.', out: 'The ₹ 6 lakh for tests. They are spent, whichever make is chosen.', ask: 'Will the next plant cost the same and do the same work? If a better kind is in sight, the shorter life gains.', look: 'equivalent annual costs, as the need has no end', drop: 'cost of the tests' },
  { tell: 'The road firm needs a roller for a highway that will be finished in three years. One roller lasts three years, the other eight. The site manager wants the second one, as it costs less for each year of its life.', way: 'Compare the cost over the three years of the work, with the sale price of the second roller at their end.', out: 'The low cost for each of eight years. Five of these years serve nobody.', ask: 'What will a three-year-old roller bring, and is another road in sight?', look: 'cost over the three years of the work, with a sale at the end', drop: 'yearly cost over eight years' },
  { tell: 'The cinema loses customers every year. It cost ₹ 3 crore, and ₹ 1.2 crore of this is still in the books. A property firm offers ₹ 1.5 crore for the building. The director wants to wait until the cost is earned back.', way: 'Compare the offer, after tax and all payments for closing, with the worth of the later flows, and with a sale in one or two years.', out: 'The cost of ₹ 3 crore. The book value matters only for the tax on the sale.', ask: 'How long will the offer stand, and what must be paid to staff?', look: 'offer after tax against the worth of later flows, with later sales tested too', drop: 'first cost of the cinema' },
  { tell: 'The bus company runs an old bus. Next year it needs a gearbox, and then it would run cheaply for two more years. The next year alone costs more than a new bus does in a year. The workshop has just painted the old bus for ₹ 80,000.', way: 'Set out whole plans over the same years: replace now, after one, two or three years. The gearbox serves all of them, so the test of one year is not enough.', out: 'The ₹ 80,000 for paint. The paint is on the bus, whether it stays or goes.', ask: 'How sure are the two cheap years after the repair?', look: 'whole plans over the same years, and not the next year alone', drop: 'cost of the paint' },
  { tell: 'The farm can cut its trees after eight or twelve years and will plant again each time. Twelve years give the higher net present value for one planting. The manager adds that the land was a gift and so costs nothing.', way: 'Compare the values for each year. A later cut holds up every later planting.', out: 'The fact that the land was a gift. What it could earn with the next trees counts, and not what was paid for it.', ask: 'Will wood prices and the soil stay as they are over several plantings?', look: 'values for each year, as an early cut lets the next trees start sooner', drop: 'low price once paid for the land' },
  { tell: 'The printing works replaces its press every six years. Presses become 9% dearer each year, while other costs rise little. The accountant compares equivalent annual costs at today’s price.', way: 'Set out the chain purchase by purchase, each with the price of its own year. An equal yearly cost assumes an unchanged price.', out: 'The comparison at today’s price. It makes short lives look cheaper than they are.', ask: 'Will the price really go on rising so fast for many years?', look: 'the chain, purchase by purchase, with rising prices', drop: 'yearly cost at an unchanged price' },
  { tell: 'The group wants to try a coffee bar. Over its five years the net present value is slightly negative. The landlord would take the rooms back after any year without a fee. The planner has been paid ₹ 2 lakh for the study.', way: 'Work out the net present value for a stay of one, two, three, four and five years, and for good and bad trade. The right to leave has a value of its own.', out: 'The ₹ 2 lakh for the study. It is paid in any case.', ask: 'What would the machines bring if the bar closed early?', look: 'a value for each length of stay, with the right to leave', drop: 'fee for the study' },
];

function build(rng: Rng): DeskSheet {
  const g = rng.pick(GROUPS);
  const four = rng.shuffle([...CASES]).slice(0, 4);
  const letter = (i: number) => 'abcd'.charAt(i);
  return {
    prompt: {
      text: `The ${g} has to decide on four matters in its next meeting.\n${four.map((x, i) => `(${letter(i)}) ${x.tell}`).join('\n')}\n\nFor each matter, say how the choices should be compared and why, which point of the report should be left out of the sums, and which question should still be asked. Give reasons in two or three sentences.\n\nThen name one principle that holds for all four.`,
    },
    conventions: ['No figures have to be worked out.'],
    checkpoints: [],
    answer: [
      ...four.map((x, i) => ({ text: `**(${letter(i)})**\n- **Comparison:** ${x.way}\n- **Leave out:** ${x.out}\n- **Still to ask:** ${x.ask}` })),
      { text: '**One principle for all four**\nCompare whole plans over the same span of time, from today on, and count only cash that differs between them. What has been spent is the same in every plan. What an asset could bring today is a cost of keeping it.' },
    ],
    guide: [
      ...four.flatMap((x, i) => [step(1, `Matter (${letter(i)}): ${x.look}`), step(0.5, `Matter (${letter(i)}): ${x.drop} left out, and one good question`)]),
      step(1, 'Principle: whole plans over the same time, with future cash that differs'),
    ],
    watch: [
      'Say first how the plans should be compared. The reason lies in what happens after the first machine or the first exit.',
      'Money already spent and book values are the usual traps in such reports.',
      'A good question names a fact that could turn the decision.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const used = CASES.filter((c) => s.prompt.text.includes(c.tell));
  return used.length === 4 && s.checkpoints.length === 0 && s.answer.length === 5 && s.guide.length === 9
    && used.every((c) => s.answer.some((a) => a.text.includes(c.way) && a.text.includes(c.out) && a.text.includes(c.ask)) && s.guide.some((x) => x.text.endsWith(c.look)) && s.guide.some((x) => x.text.includes(c.drop)));
}

export const casesUnit = unitsFor('V03')(4, 'Four decisions before the board', 'The fair comparison for four cases, the point to leave out, the question still to ask, and one common principle', { build, verify });
